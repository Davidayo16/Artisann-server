import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { createBooking, listMyBookings, updateBookingStatus, releaseEscrow } from '../controllers/bookingController.js';

const router = Router();

router.post('/', requireAuth(['user', 'admin']), createBooking);
router.get('/me', requireAuth(['user','artisan','admin']), listMyBookings);
router.patch('/:id/status', requireAuth(['user','artisan','admin']), updateBookingStatus);
router.post('/:id/release', requireAuth(['user','admin']), releaseEscrow);

export default router;
