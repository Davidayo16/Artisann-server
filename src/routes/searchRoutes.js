import { Router } from 'express';
import { searchArtisans, listTrades } from '../controllers/searchController.js';

const router = Router();

router.get('/artisans', searchArtisans);
router.get('/trades', listTrades);

export default router;
