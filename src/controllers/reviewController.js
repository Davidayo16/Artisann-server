import mongoose from 'mongoose';
import Review from '../models/Review.js';
import ArtisanProfile from '../models/ArtisanProfile.js';

export async function createReview(req, res) {
	const reviewer = req.user.id;
	const { artisan, job, rating, comment } = req.body;
	if (!artisan || !rating) return res.status(400).json({ message: 'artisan and rating required' });
	const r = Number(rating)
	if (!Number.isFinite(r) || r < 1 || r > 5) return res.status(400).json({ message: 'rating must be 1-5' });
	const review = await Review.create({ artisan, job, reviewer, rating: r, comment });
	await recalcArtisanRating(artisan);
	return res.status(201).json(review);
}

export async function listReviewsForArtisan(req, res) {
	const { artisanId } = req.params;
	const reviews = await Review.find({ artisan: artisanId }).sort({ createdAt: -1 }).lean();
	return res.json(reviews);
}

async function recalcArtisanRating(artisanId) {
	const agg = await Review.aggregate([
		{ $match: { artisan: new mongoose.Types.ObjectId(artisanId) } },
		{ $group: { _id: '$artisan', avgRating: { $avg: '$rating' }, reviewsCount: { $sum: 1 } } }
	]);
	const stats = agg[0] || { avgRating: 0, reviewsCount: 0 };
	await ArtisanProfile.findOneAndUpdate(
		{ user: artisanId },
		{ $set: { avgRating: stats.avgRating || 0, reviewsCount: stats.reviewsCount || 0 } }
	);
}
