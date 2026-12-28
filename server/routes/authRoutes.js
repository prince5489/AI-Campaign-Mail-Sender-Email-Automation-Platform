import { rateLimit } from 'express-rate-limit';
import express from 'express';
import {
  registerUser,
  loginUser,
  googleLogin,
  forgotPassword,
  resetPassword,
  getUserProfile,
  updateUserProfile,
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/config', (req, res) => res.json({ googleClientId: process.env.GOOGLE_CLIENT_ID || '' }));
const throttle = limit => rateLimit({ limit, windowMs: 15 * 60000, standardHeaders: true, legacyHeaders: false,
  message: { message: 'Too many requests. Please try again later.' } });
router.use(['/register','/login','/google','/reset-password'], throttle(40));
router.post('/google/link', protect, googleLogin);
router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/google', googleLogin);
router.post('/forgot-password', throttle(5), forgotPassword);
router.post('/reset-password', resetPassword);

router.route('/profile').get(protect, getUserProfile).put(protect, updateUserProfile);

export default router;
