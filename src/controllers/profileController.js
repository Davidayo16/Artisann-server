import ArtisanProfile from '../models/ArtisanProfile.js';

export async function getMyProfile(req, res) {
	const userId = req.user.id;
	const profile = await ArtisanProfile.findOne({ user: userId });
	return res.json(profile || null);
}

export async function upsertMyProfile(req, res) {
	const userId = req.user.id;
	const { trade, description, location, rate } = req.body;
	let photoUrl;
	if (req.file) {
		photoUrl = `/uploads/${req.file.filename}`;
	}
	const update = { trade, description, location };
	if (photoUrl) update.photoUrl = photoUrl;
	if (rate != null) update.rate = Number(rate);
	const profile = await ArtisanProfile.findOneAndUpdate(
		{ user: userId },
		{ $set: { user: userId, ...update } },
		{ new: true, upsert: true }
	);
	return res.json(profile);
}

export async function addPortfolioItem(req, res) {
	const userId = req.user.id;
	if (!req.file) return res.status(400).json({ message: 'Image required' });
	const imageUrl = `/uploads/${req.file.filename}`;
	const { title, description } = req.body;
	const profile = await ArtisanProfile.findOneAndUpdate(
		{ user: userId },
		{ $push: { portfolio: { imageUrl, title, description } } },
		{ new: true }
	);
	return res.json(profile);
}

export async function removePortfolioItem(req, res) {
	const userId = req.user.id;
	const { index } = req.params;
	const idx = Number(index);
	if (Number.isNaN(idx)) return res.status(400).json({ message: 'Invalid index' });
	const profile = await ArtisanProfile.findOne({ user: userId });
	if (!profile) return res.status(404).json({ message: 'Profile not found' });
	if (idx < 0 || idx >= profile.portfolio.length) return res.status(400).json({ message: 'Invalid index' });
	profile.portfolio.splice(idx, 1);
	await profile.save();
	return res.json(profile);
}

export async function getProfileByUser(req, res) {
	const { userId } = req.params;
	const profile = await ArtisanProfile.findOne({ user: userId });
	if (!profile) return res.status(404).json({ message: 'Profile not found' });
	return res.json(profile);
}
