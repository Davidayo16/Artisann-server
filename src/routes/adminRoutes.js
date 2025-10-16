import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { getStats, listUsers } from '../controllers/adminController.js';

const router = Router();

router.get('/stats', requireAuth(['admin']), getStats);
router.get('/users', requireAuth(['admin']), listUsers);

export default router;
