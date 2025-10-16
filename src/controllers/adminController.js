import User from '../models/User.js';
import ArtisanProfile from '../models/ArtisanProfile.js';
import Job from '../models/Job.js';
import Review from '../models/Review.js';

export async function getStats(_req, res) {
	const [users, artisans, jobs, reviews] = await Promise.all([
		User.countDocuments({}),
		ArtisanProfile.countDocuments({}),
		Job.countDocuments({}),
		Review.countDocuments({})
	]);
	return res.json({ users, artisans, jobs, reviews });
}

export async function listUsers(_req, res) {
	const users = await User.find({}).sort({ createdAt: -1 }).select('-passwordHash').lean();
	return res.json(users);
}
