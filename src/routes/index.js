import { Router } from 'express';
import authRouter from './authRoutes.js';
import profileRouter from './profileRoutes.js';
import searchRouter from './searchRoutes.js';
import jobRouter from './jobRoutes.js';
import bidRouter from './bidRoutes.js';
import reviewRouter from './reviewRoutes.js';
import paymentRouter from './paymentRoutes.js';
import adminRouter from './adminRoutes.js';
import bookingRouter from './bookingRoutes.js';

const router = Router();

router.get('/health', (_req, res) => {
	res.json({ ok: true, timestamp: new Date().toISOString() });
});

router.use('/auth', authRouter);
router.use('/profiles', profileRouter);
router.use('/search', searchRouter);
router.use('/jobs', jobRouter);
router.use('/bids', bidRouter);
router.use('/reviews', reviewRouter);
router.use('/payments', paymentRouter);
router.use('/admin', adminRouter);
router.use('/bookings', bookingRouter);

export default router;
