import { hasCredentials } from '../services/mailerService.js';
import Settings from '../models/Settings.js';

function publicSettings(settings) {
  const data = settings.toObject();
  data.hasGeminiKey = Boolean(data.geminiApiKey || process.env.GEMINI_API_KEY);
  data.hasMailCredentials = hasCredentials(data.smtpSettings);
  delete data.geminiApiKey;
  delete data.googleOAuth;
  if (data.smtpSettings) delete data.smtpSettings.pass;
  return data;
}

export const getSettings = async (req, res) => {
  try {
    const userId = req.user?._id;
    let settings = await Settings.findOne({ userId });

    if (!settings) {
      settings = await Settings.create({
        userId,
        smtpSettings: {
          provider: 'SMTP',
          host: 'smtp.gmail.com',
          port: 587,
          user: '',
          fromName: 'EmailPro AI Team',
        },
        defaultSignature: 'Best regards,\nEmailPro AI Outreach Team',
        defaultSubject: 'Quick question regarding your business growth',
        dailyLimit: 500,
        sendDelay: 30,
        timezone: 'America/New_York',
      });
    }

    res.json(publicSettings(settings));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateSettings = async (req, res) => {
  try {
    const userId = req.user?._id;
    let settings = await Settings.findOne({ userId });

    if (req.body.timezone !== undefined) {
      try { new Intl.DateTimeFormat('en', { timeZone: req.body.timezone }); }
      catch { return res.status(400).json({ message: 'Invalid timezone' }); }
    }
    if ((req.body.dailyLimit !== undefined && (!Number.isInteger(req.body.dailyLimit) || req.body.dailyLimit < 1)) ||
        (req.body.sendDelay !== undefined && (!Number.isInteger(req.body.sendDelay) || req.body.sendDelay < 0))) {
      return res.status(400).json({ message: 'Check daily limit and send delay' });
    }
    settings ??= new Settings({ userId });
    for (const key of ['geminiApiKey', 'defaultSignature', 'defaultSubject', 'dailyLimit', 'sendDelay', 'timezone']) {
      if (req.body[key] !== undefined && (key !== 'geminiApiKey' || req.body[key])) settings.set(key, req.body[key]);
    }
    const incoming = req.body.smtpSettings;
    if (incoming && ['provider','host','port','user'].some(key =>
      incoming[key] !== undefined && incoming[key] !== settings.smtpSettings[key]) &&
      settings.smtpSettings.pass && !incoming.pass?.trim()) {
      return res.status(400).json({message:'Enter the credential for the new mail account or server.'});
    }
    for (const [key, value] of Object.entries(req.body.smtpSettings || {})) {
      if (!['provider','host','port','user','pass','secure','fromName','fromEmail'].includes(key)) continue;
      if (key !== 'pass' || value) settings.set('smtpSettings.' + key, value);
    }

    if (req.user.role !== 'Admin' && settings.smtpSettings?.host &&
        !/^(smtp\.(gmail|office365|outlook|sendgrid|yahoo)\.(com|net)|email-smtp\.[a-z0-9-]+\.amazonaws\.com)$/i.test(settings.smtpSettings.host)) {
      return res.status(400).json({ message: 'Select a supported mail provider.' });
    }
    const updated = await settings.save();
    res.json(publicSettings(updated));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
