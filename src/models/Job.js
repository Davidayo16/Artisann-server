import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema(
	{
		postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
		title: { type: String, required: true },
		description: { type: String, required: true },
		trade: { type: String, required: true, index: true },
		location: { type: String, index: true },
		budgetMin: { type: Number },
		budgetMax: { type: Number },
		status: { type: String, enum: ['open', 'awarded', 'completed', 'cancelled'], default: 'open' },
		awardedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
	},
	{ timestamps: true }
);

export default mongoose.model('Job', jobSchema);
