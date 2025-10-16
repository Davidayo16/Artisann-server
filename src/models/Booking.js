import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
	{
		user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
		artisan: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
		job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job' },
		serviceTitle: { type: String, required: true },
		note: { type: String },
		date: { type: Date, required: true },
		status: { type: String, enum: ['pending', 'confirmed', 'completed', 'cancelled'], default: 'pending' },
		address: { type: String },
		amount: { type: Number },
		paymentReference: { type: String },
		paymentStatus: { type: String, enum: ['none', 'initiated', 'success', 'failed'], default: 'none' },
		released: { type: Boolean, default: false }
	},
	{ timestamps: true }
);

export default mongoose.model('Booking', bookingSchema);
