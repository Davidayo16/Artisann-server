import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { initPayment, verifyPayment } from '../controllers/paymentController.js';

const router = Router();

router.post('/init', requireAuth(['user', 'artisan', 'admin']), initPayment);
router.get('/verify', requireAuth(['user', 'artisan', 'admin']), verifyPayment);

export default router;
