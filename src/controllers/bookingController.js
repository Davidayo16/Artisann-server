import Booking from '../models/Booking.js';

export async function createBooking(req, res) {
	const user = req.user.id;
	const { artisan, job, serviceTitle, note, date, address, amount } = req.body;
	if (!artisan) return res.status(400).json({ message: 'artisan is required' });
	if (!serviceTitle) return res.status(400).json({ message: 'serviceTitle is required' });
	if (!date) return res.status(400).json({ message: 'date is required (ISO string or yyyy-mm-ddThh:mm)' });

	let when;
	try {
		when = new Date(date);
		if (isNaN(when.getTime())) throw new Error('Invalid date');
	} catch {
		return res.status(400).json({ message: 'Invalid date format' });
	}

	const booking = await Booking.create({ user, artisan, job, serviceTitle, note, date: when, address, amount });
	return res.status(201).json(booking);
}

export async function listMyBookings(req, res) {
	const user = req.user.id;
	const role = req.user.role;
	const filter = role === 'artisan' ? { artisan: user } : { user };
	const items = await Booking.find(filter).sort({ createdAt: -1 }).populate('artisan', 'fullName').lean();
	return res.json(items);
}

export async function updateBookingStatus(req, res) {
	const { id } = req.params;
	const { status } = req.body;
	const booking = await Booking.findById(id);
	if (!booking) return res.status(404).json({ message: 'Booking not found' });
	if (String(booking.user) !== req.user.id && String(booking.artisan) !== req.user.id && req.user.role !== 'admin') {
		return res.status(403).json({ message: 'Forbidden' });
	}
	if (status === 'completed' && booking.paymentStatus !== 'success') {
		return res.status(400).json({ message: 'Payment must be successful before marking completed' });
	}
	if (status) booking.status = status;
	await booking.save();
	return res.json(booking);
}

export async function releaseEscrow(req, res) {
	const { id } = req.params
	const booking = await Booking.findById(id)
	if (!booking) return res.status(404).json({ message: 'Booking not found' })
	if (String(booking.user) !== req.user.id && req.user.role !== 'admin') {
		return res.status(403).json({ message: 'Only the client can release funds' })
	}
	if (booking.status !== 'completed') return res.status(400).json({ message: 'Booking must be completed' })
	if (booking.paymentStatus !== 'success') return res.status(400).json({ message: 'Payment not successful' })
	if (booking.released) return res.status(400).json({ message: 'Already released' })
	// In real escrow: transfer to artisan here.
	booking.released = true
	await booking.save()
	return res.json({ ok: true, released: true })
}
