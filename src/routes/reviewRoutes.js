import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { createReview, listReviewsForArtisan } from '../controllers/reviewController.js';

const router = Router();

router.post('/', requireAuth(['user', 'admin']), createReview);
router.get('/artisan/:artisanId', listReviewsForArtisan);

export default router;
