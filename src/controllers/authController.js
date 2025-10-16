import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import ArtisanProfile from '../models/ArtisanProfile.js';

function signToken(userId, role) {
	return jwt.sign({ sub: userId, role }, process.env.JWT_SECRET, {
		expiresIn: process.env.JWT_EXPIRES_IN || '7d'
	});
}

export async function register(req, res) {
	try {
		const { email, password, fullName, phone, role } = req.body;
		if (!email || !password || !fullName) {
			return res.status(400).json({ message: 'email, password, fullName required' });
		}
		const existing = await User.findOne({ email });
		if (existing) return res.status(409).json({ message: 'Email already in use' });

		const normalizedRole = role === 'artisan' ? 'artisan' : 'user';
		const passwordHash = await bcrypt.hash(password, 10);
		const user = await User.create({ email, passwordHash, fullName, phone, role: normalizedRole });

		// Auto-create artisan profile for artisan accounts
		if (normalizedRole === 'artisan') {
			await ArtisanProfile.create({ user: user._id, trade: 'General', description: '', location: '' });
		}

		const token = signToken(user._id.toString(), user.role);
		return res.status(201).json({
			user: { id: user._id, email: user.email, fullName: user.fullName, role: user.role },
			token
		});
	} catch (err) {
		return res.status(500).json({ message: 'Registration failed' });
	}
}

export async function login(req, res) {
	try {
		const { email, password } = req.body;
		if (!email || !password) return res.status(400).json({ message: 'email and password required' });
		const user = await User.findOne({ email });
		if (!user) return res.status(401).json({ message: 'Invalid credentials' });
		const ok = await bcrypt.compare(password, user.passwordHash);
		if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
		const token = signToken(user._id.toString(), user.role);
		return res.json({
			user: { id: user._id, email: user.email, fullName: user.fullName, role: user.role },
			token
		});
	} catch (err) {
		return res.status(500).json({ message: 'Login failed' });
	}
}
