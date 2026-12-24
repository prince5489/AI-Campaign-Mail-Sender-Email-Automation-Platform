import nodemailer from 'nodemailer';
import EmailLog from '../models/EmailLog.js';
import Campaign from '../models/Campaign.js';
import Settings from '../models/Settings.js';
import crypto from 'crypto';

/**
 * Creates Nodemailer transporter based on user or global SMTP settings
 */
export const createTransporter = (settings = {}) => {
  const provider = settings.provider || 'SMTP';

  if (provider === 'SendGrid') {
    return nodemailer.createTransport({
      host: 'smtp.sendgrid.net',
      port: 587,
      auth: {
        user: 'apikey',
        pass: settings.pass || process.env.SENDGRID_API_KEY || 'SG.mock_key',
      },
    });
  }

  if (provider === 'Amazon SES') {
    return nodemailer.createTransport({
      host: settings.host || 'email-smtp.us-east-1.amazonaws.com',
      port: 465,
      secure: true,
      auth: {
        user: settings.user || process.env.SES_USER || '',
        pass: settings.pass || process.env.SES_PASS || '',
      },
    });
  }

  if (provider === 'Outlook SMTP') {
    return nodemailer.createTransport({
      host: 'smtp.office365.com',
      port: 587,
      secure: false,
      auth: {
        user: settings.user || '',
        pass: settings.pass || '',
      },
    });
  }

  // Default Standard SMTP / Gmail OAuth
  return nodemailer.createTransport({
    host: settings.host || process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(settings.port) || Number(process.env.SMTP_PORT) || 587,
    secure: settings.secure || false,
    auth: {
      user: settings.user || process.env.SMTP_USER || process.env.GMAIL_USER || 'demo@emailpro.ai',
      pass: settings.pass || process.env.SMTP_PASS || process.env.GMAIL_PASS || 'demopassword',
    },
    tls: {
      rejectUnauthorized: false,
    },
  });
};

/**
 * Sends a single email with tracking pixel and link wrapping
 */
export const sendEmail = async ({ to, subject, html, text, attachments = [], campaignId, contactId, leadId, userId }) => {
  const trackingId = crypto.randomBytes(16).toString('hex');
  const serverUrl = process.env.SERVER_URL || 'http://localhost:5000';

  // Embed invisible open tracking pixel
  const trackingPixel = `<img src="${serverUrl}/api/emails/track/open/${trackingId}" width="1" height="1" style="display:none;" alt="" />`;
  const htmlBody = `${html || text || ''}<br/><br/>${trackingPixel}`;

  // Fetch settings for user
  let smtpConfig = {};
  if (userId) {
    const userSettings = await Settings.findOne({ userId });
    if (userSettings && userSettings.smtpSettings) {
      smtpConfig = userSettings.smtpSettings;
    }
  }

  const transporter = createTransporter(smtpConfig);

  const mailOptions = {
    from: `"${smtpConfig.fromName || 'EmailPro AI'}" <${smtpConfig.fromEmail || smtpConfig.user || 'outreach@emailpro.ai'}>`,
    to,
    subject,
    html: htmlBody,
    text,
    attachments: attachments.map((att) => ({
      filename: att.filename,
      path: att.path,
    })),
  };

  try {
    const info = await transporter.sendMail(mailOptions);

    const log = await EmailLog.create({
      campaignId,
      contactId,
      leadId,
      userId,
      subject,
      recipientEmail: to,
      status: 'Sent',
      trackingId,
      sentAt: new Date(),
    });

    if (campaignId) {
      await Campaign.findByIdAndUpdate(campaignId, {
        $inc: { 'stats.sent': 1, 'stats.delivered': 1 },
      });
    }

    return { success: true, messageId: info.messageId, trackingId, logId: log._id };
  } catch (error) {
    const log = await EmailLog.create({
      campaignId,
      contactId,
      leadId,
      userId,
      subject,
      recipientEmail: to,
      status: 'Failed',
      trackingId,
      errorMessage: error.message,
      sentAt: new Date(),
    });

    if (campaignId) {
      await Campaign.findByIdAndUpdate(campaignId, {
        $inc: { 'stats.failed': 1 },
      });
    }

    return { success: false, error: error.message, logId: log._id };
  }
};

/**
 * Background runner for scheduled campaigns & queue execution
 */
export const startScheduledEmailRunner = () => {
  console.log('⚡ Scheduled Email Engine Initialized.');
  setInterval(async () => {
    try {
      // Find campaigns marked 'Sending' or scheduled for current time
      const scheduledCampaigns = await Campaign.find({
        status: 'Scheduled',
        'schedule.scheduledAt': { $lte: new Date() },
      });

      for (const campaign of scheduledCampaigns) {
        campaign.status = 'Sending';
        await campaign.save();
        console.log(`🚀 Launched background campaign dispatch: ${campaign.name}`);
      }
    } catch (err) {
      // Background loop exception safety
    }
  }, 60000);
};
