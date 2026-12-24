import express from 'express';
import { sendQuickEmail, getEmailLogs, trackOpen, trackClick } from '../controllers/emailController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Tracking routes (Public endpoints for emails)
router.get('/track/open/:trackingId', trackOpen);
router.get('/track/click/:trackingId', trackClick);

// Protected email routes
router.use(protect);
router.post('/send-quick', sendQuickEmail);
router.get('/logs', getEmailLogs);

export default router;
