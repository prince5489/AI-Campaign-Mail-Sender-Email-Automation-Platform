import express from 'express';
import dotenv from 'dotenv'; // Load server environment configurations
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDB } from './config/db.js';
import { errorHandler } from './middleware/errorHandler.js';
import Lead from './models/Lead.js';
import Template from './models/Template.js';
import { randomBytes } from 'node:crypto';
import User from './models/User.js';
import { startScheduledEmailRunner } from './services/mailerService.js';

// Route Imports
import authRoutes from './routes/authRoutes.js';
import leadRoutes from './routes/leadRoutes.js';
import contactRoutes from './routes/contactRoutes.js';
import campaignRoutes from './routes/campaignRoutes.js';
import templateRoutes from './routes/templateRoutes.js';
import emailRoutes from './routes/emailRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import reportRoutes from './routes/reportRoutes.js';
import automationRoutes from './routes/automationRoutes.js';
import followUpRoutes from './routes/followUpRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import settingsRoutes from './routes/settingsRoutes.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Body Parser & Security Middleware
if (process.env.RENDER) app.set('trust proxy', 1);
if (process.env.NODE_ENV !== 'production') {
  app.use(cors());
  process.env.JWT_SECRET ||= randomBytes(32).toString('hex');
}
app.use('/api/auth', express.json({ limit: '12kb' }));
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));


const production = process.env.NODE_ENV === 'production';
const { MONGODB_URI, JWT_SECRET, OWNER_EMAIL, INITIAL_PASSWORD } = process.env;
if (production && (!MONGODB_URI || !OWNER_EMAIL || !(JWT_SECRET?.length >= 32))) {
  throw new Error('Missing production database, owner email or JWT secret');
}
await connectDB();
if (production) await User.init();
if (production) {
  const email = OWNER_EMAIL.trim().toLowerCase();
  if (!(await User.exists({ email }))) {
    if (!(INITIAL_PASSWORD?.length >= 16)) throw new Error('Set a strong initial owner password');
    await User.create({ name: 'Owner', email, password: INITIAL_PASSWORD, role: 'Admin' });
  }
  // Assign legacy records from the original single-owner deployment once.
  const owner = await User.findOne({ email });
  await Promise.all([Lead, Template].map(Model =>
    Model.updateMany({ userId: null }, { $set: { userId: owner._id } })));
}
if (process.env.ENABLE_SCHEDULED_EMAILS === 'true') startScheduledEmailRunner();

// Mount API Routes
app.use('/api/auth', authRoutes);
app.use('/api/leads', leadRoutes);
app.use('/api/contacts', contactRoutes);
app.use('/api/lead-discovery', leadRoutes);
app.use('/api/campaigns', campaignRoutes);
app.use('/api/templates', templateRoutes);
app.use('/api/emails', emailRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/automation', automationRoutes);
app.use('/api/followups', followUpRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/settings', settingsRoutes);

// Healthcheck Endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    timestamp: new Date().toISOString(),
    service: 'EmailPro AI Cold Email Automation API',
    version: '2.5.0',
  });
});

if (production) {
  const dist = path.resolve(__dirname, '../client/dist');
  app.use('/api', (req, res) => res.sendStatus(404));
  app.use(express.static(dist));
  app.get('*', (req, res) => res.sendFile(path.join(dist, 'index.html')));
}

// Centralized Error Handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`🚀 EmailPro AI Server running in ${process.env.NODE_ENV || 'development'} mode on port ${server.address().port}`);
});
