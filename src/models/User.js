import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
	{
		email: { type: String, unique: true, required: true, lowercase: true, index: true },
		passwordHash: { type: String, required: true },
		fullName: { type: String, required: true },
		phone: { type: String },
		role: { type: String, enum: ['user', 'artisan', 'admin'], default: 'user' },
		isVerified: { type: Boolean, default: false },
		resetToken: { type: String },
		resetTokenExpiresAt: { type: Date }
	},
	{ timestamps: true }
);

export default mongoose.model('User', userSchema);
