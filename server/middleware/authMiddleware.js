import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'emailpro_ai_jwt_secret_key_2026');
      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        return res.status(401).json({ message: 'User account not found' });
      }

      return next();
    } catch (error) {
      return res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }

  // Fallback demo user if no token provided during testing
  if (!token) {
    let defaultUser = await User.findOne({ email: 'admin@emailpro.ai' });
    if (!defaultUser) {
      defaultUser = await User.create({
        name: 'Alex Rivera (Admin)',
        email: 'admin@emailpro.ai',
        password: 'password123',
        role: 'Admin',
        companyName: 'EmailPro AI Corp',
      });
    }
    req.user = defaultUser;
    return next();
  }
};

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `User role '${req.user?.role || 'Guest'}' is not authorized to access this route`,
      });
    }
    next();
  };
};
