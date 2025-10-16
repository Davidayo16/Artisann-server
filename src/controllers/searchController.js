import ArtisanProfile from '../models/ArtisanProfile.js';

export async function searchArtisans(req, res) {
	const { trade, location, q, page = 1, limit = 10, sort = 'rating' } = req.query;
	const filters = {};
	if (trade) filters.trade = new RegExp(`^${escapeRegExp(trade)}`, 'i');
	if (location) filters.location = new RegExp(escapeRegExp(location), 'i');
	if (q) {
		filters.$or = [
			{ description: new RegExp(escapeRegExp(q), 'i') },
			{ trade: new RegExp(escapeRegExp(q), 'i') },
			{ location: new RegExp(escapeRegExp(q), 'i') }
		];
	}

	const pageNum = Math.max(1, Number(page));
	const pageSize = Math.min(50, Math.max(1, Number(limit)));
	const sortSpec = sort === 'rating' ? { avgRating: -1, reviewsCount: -1 } : { createdAt: -1 };

	const [items, total] = await Promise.all([
		ArtisanProfile.find(filters).sort(sortSpec).skip((pageNum - 1) * pageSize).limit(pageSize).lean(),
		ArtisanProfile.countDocuments(filters)
	]);

	return res.json({
		items,
		page: pageNum,
		limit: pageSize,
		total,
		totalPages: Math.ceil(total / pageSize)
	});
}

export async function listTrades(_req, res) {
	const trades = await ArtisanProfile.distinct('trade');
	return res.json(trades.filter(Boolean).sort());
}

function escapeRegExp(str) {
	return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
