import Settings from '../models/Settings.js';

export const getSettings = async (req, res) => {
  try {
    const userId = req.user?._id;
    let settings = await Settings.findOne({ userId });

    if (!settings) {
      settings = await Settings.create({
        userId,
        geminiApiKey: process.env.GEMINI_API_KEY || '',
        smtpSettings: {
          provider: 'SMTP',
          host: 'smtp.gmail.com',
          port: 587,
          user: 'demo@emailpro.ai',
          fromName: 'EmailPro AI Team',
        },
        defaultSignature: 'Best regards,\nEmailPro AI Outreach Team',
        defaultSubject: 'Quick question regarding your business growth',
        dailyLimit: 500,
        sendDelay: 30,
        timezone: 'America/New_York',
      });
    }

    res.json(settings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateSettings = async (req, res) => {
  try {
    const userId = req.user?._id;
    let settings = await Settings.findOne({ userId });

    if (!settings) {
      settings = new Settings({ userId, ...req.body });
    } else {
      Object.assign(settings, req.body);
    }

    const updated = await settings.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
