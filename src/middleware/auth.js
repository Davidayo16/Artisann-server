import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export function requireAuth(roles = []) {
	const allowedRoles = Array.isArray(roles) ? roles : [roles];
	return async function (req, res, next) {
		try {
			const authHeader = req.headers.authorization || '';
			const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
			if (!token) return res.status(401).json({ message: 'Unauthorized' });

			const payload = jwt.verify(token, process.env.JWT_SECRET);
			const user = await User.findById(payload.sub).lean();
			if (!user) return res.status(401).json({ message: 'Unauthorized' });
			if (allowedRoles.length && !allowedRoles.includes(user.role)) {
				return res.status(403).json({ message: 'Forbidden' });
			}
			req.user = { id: String(user._id), role: user.role };
			next();
		} catch (err) {
			return res.status(401).json({ message: 'Unauthorized' });
		}
	};
}
