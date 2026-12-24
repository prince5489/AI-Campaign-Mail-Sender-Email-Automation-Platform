import express from 'express';
import { getAutomations, createAutomation, updateAutomation } from '../controllers/automationController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/').get(getAutomations).post(createAutomation);
router.route('/:id').put(updateAutomation);

export default router;
