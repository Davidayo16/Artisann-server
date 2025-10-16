import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { createJob, listJobs, getJob, updateJobStatus, awardBid } from '../controllers/jobController.js';

const router = Router();

router.post('/', requireAuth(['user', 'admin']), createJob);
router.get('/', listJobs);
router.get('/:id', getJob);
router.patch('/:id/status', requireAuth(['user', 'admin']), updateJobStatus);
router.post('/award', requireAuth(['user', 'admin']), awardBid);

export default router;
