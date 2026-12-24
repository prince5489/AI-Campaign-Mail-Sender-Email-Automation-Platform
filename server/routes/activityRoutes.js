import express from 'express';
import { getRecentActivities, createActivity } from '../controllers/activityController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.get('/', getRecentActivities);
router.post('/', createActivity);

export default router;
