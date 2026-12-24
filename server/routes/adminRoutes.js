import express from 'express';
import {
  getAllUsersAdmin,
  updateUserRoleAdmin,
  deleteUserAdmin,
  getSystemLogsAdmin,
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.use(authorize('Admin')); // Role-Based Access Control: Admin only!

router.get('/users', getAllUsersAdmin);
router.put('/users/:id', updateUserRoleAdmin);
router.delete('/users/:id', deleteUserAdmin);
router.get('/logs', getSystemLogsAdmin);

export default router;
