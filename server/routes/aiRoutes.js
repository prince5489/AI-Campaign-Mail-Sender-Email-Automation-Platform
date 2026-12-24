import express from 'express';
import { generateEmailAI, classifyAI } from '../controllers/aiController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/generate-email', generateEmailAI);
router.post('/classify', classifyAI);

export default router;
