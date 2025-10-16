import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { uploadImage } from '../utils/upload.js';
import {
	getMyProfile,
	upsertMyProfile,
	addPortfolioItem,
	removePortfolioItem,
	getProfileByUser
} from '../controllers/profileController.js';

const router = Router();

router.get('/me', requireAuth(['artisan', 'admin', 'user']), getMyProfile);
router.post('/me', requireAuth(['artisan', 'admin']), uploadImage.single('photo'), upsertMyProfile);
router.post('/me/portfolio', requireAuth(['artisan', 'admin']), uploadImage.single('image'), addPortfolioItem);
router.delete('/me/portfolio/:index', requireAuth(['artisan', 'admin']), removePortfolioItem);
router.get('/user/:userId', getProfileByUser);

export default router;
