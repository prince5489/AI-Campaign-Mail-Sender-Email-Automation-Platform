import mongoose from 'mongoose';

const settingsSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    googleOAuth: {
      clientId: { type: String, default: '' },
      clientSecret: { type: String, default: '' },
      refreshToken: { type: String, default: '' },
      redirectUri: { type: String, default: '' },
    },
    geminiApiKey: {
      type: String,
      default: '',
    },
    smtpSettings: {
      provider: {
        type: String,
        enum: ['Gmail OAuth', 'SMTP', 'Resend', 'SendGrid', 'Amazon SES', 'Outlook SMTP'],
        default: 'SMTP',
      },
      host: { type: String, default: 'smtp.gmail.com' },
      port: { type: Number, default: 587 },
      user: { type: String, default: '' },
      pass: { type: String, default: '' },
      secure: { type: Boolean, default: false },
      fromName: { type: String, default: 'EmailPro AI Team' },
      fromEmail: { type: String, default: '' },
    },
    defaultSignature: {
      type: String,
      default: 'Best regards,\nEmailPro AI Outreach Team',
    },
    defaultSubject: {
      type: String,
      default: 'Quick question regarding your business goals',
    },
    dailyLimit: {
      type: Number,
      default: 500,
    },
    sendDelay: {
      type: Number,
      default: 30, // seconds
    },
    timezone: {
      type: String,
      default: 'America/New_York',
    },
  },
  { timestamps: true }
);

const Settings = mongoose.model('Settings', settingsSchema);
export default Settings;
