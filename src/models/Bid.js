import mongoose from 'mongoose';

const bidSchema = new mongoose.Schema(
	{
		job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true, index: true },
		artisan: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
		amount: { type: Number, required: true },
		message: { type: String },
		status: { type: String, enum: ['pending', 'accepted', 'rejected'], default: 'pending' }
	},
	{ timestamps: true }
);

export default mongoose.model('Bid', bidSchema);
