import mongoose from 'mongoose';

const portfolioItemSchema = new mongoose.Schema(
	{
		imageUrl: { type: String, required: true },
		title: { type: String },
		description: { type: String }
	},
	{ _id: false }
);

const artisanProfileSchema = new mongoose.Schema(
	{
		user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
		trade: { type: String, required: true, index: true },
		description: { type: String },
		location: { type: String, index: true },
		photoUrl: { type: String },
		portfolio: { type: [portfolioItemSchema], default: [] },
		avgRating: { type: Number, default: 0 },
		reviewsCount: { type: Number, default: 0 },
		rate: { type: Number }
	},
	{ timestamps: true }
);

export default mongoose.model('ArtisanProfile', artisanProfileSchema);
