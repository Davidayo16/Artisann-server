import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { createBid, listBidsForJob } from '../controllers/bidController.js';

const router = Router();

router.post('/', requireAuth(['artisan', 'admin']), createBid);
router.get('/job/:jobId', listBidsForJob);

export default router;
