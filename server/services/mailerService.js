import nodemailer from 'nodemailer';
import User from '../models/User.js';
import EmailLog from '../models/EmailLog.js';
import Campaign from '../models/Campaign.js';
import Settings from '../models/Settings.js';
import crypto from 'crypto';

/**
 * Creates Nodemailer transporter based on user or global SMTP settings
 */
export function hasCredentials(settings = {}) {
  if (['SendGrid','Resend'].includes(settings.provider)) return Boolean((settings.pass) && settings.fromEmail);
  if (settings.provider === 'Amazon SES') return Boolean((settings.user) && (settings.pass));
  return Boolean((settings.user) &&
    (settings.pass));
}

export async function mailConfigured(userId) {
  const settings = await Settings.findOne({ userId });
  return hasCredentials(settings?.smtpSettings);
}

async function sendResend(settings, mail) {
  const response = await fetch('https://api.resend.com/emails', {
    method:'POST', redirect:'error', signal:AbortSignal.timeout(20000),
    headers:{Authorization:'Bearer '+settings.pass.trim(), 'Content-Type':'application/json'},
    body:JSON.stringify({...mail, to:[mail.to], attachments:mail.attachments.map(file=>{
      if (!file.content) throw new Error('Missing attachment content');
      return {filename:file.filename, content:Buffer.from(file.content).toString('base64')};
    })})
  });
  if (!response.ok) throw new Error('Resend rejected request ('+response.status+'). Check API key and verified sender.');
  const {id} = await response.json();
  if (!id) throw new Error('Missing Resend confirmation');
  return {messageId:id};
}

export const createTransporter = (settings = {}) => {
  const provider = settings.provider || 'SMTP';

  if (provider === 'SendGrid') {
    return nodemailer.createTransport({
      host: 'smtp.sendgrid.net',
      port: 587,
      auth: {
        user: 'apikey',
        pass: settings.pass || '',
      },
    });
  }

  if (provider === 'Amazon SES') {
    return nodemailer.createTransport({
      host: settings.host || 'email-smtp.us-east-1.amazonaws.com',
      port: 465,
      secure: true,
      auth: {
        user: settings.user || '',
        pass: settings.pass || '',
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
    secure: Number(settings.port) === 465 || settings.secure || false,
    auth: {
      user: settings.user || '',
      pass: settings.pass || '',
    },
    tls: {
      rejectUnauthorized: true,
    },
  });
};

/**
 * Sends a single email with tracking pixel and link wrapping
 */
export const sendEmail = async ({ to, subject, html, text, attachments = [], campaignId, contactId, leadId, userId }) => {
  const trackingId = crypto.randomBytes(16).toString('hex');
  const serverUrl = process.env.SERVER_URL || process.env.RENDER_EXTERNAL_URL || 'http://localhost:5002';

  // Embed invisible open tracking pixel
  const trackingPixel = `<img src="${serverUrl}/api/emails/track/open/${trackingId}" width="1" height="1" style="display:none;" alt="" />`;
  const trackedLinks = [];
  const escape = value => value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const formatted = (text || '').split(/(https?:\/\/[^\s<>"']+)/gi).map((part, index) => {
    if (index % 2 === 0) return escape(part).replace(/\n/g, '<br/>');
    let url;
    try { url = new URL(part).href; } catch { return escape(part); }
    trackedLinks.push(url);
    const href = serverUrl + '/api/emails/track/click/' + trackingId + '?url=' + encodeURIComponent(url);
    return '<a href="' + href + '">' + escape(part) + '</a>';
  }).join('');
  const htmlBody = (formatted || html || '') + '<br/><br/>' + trackingPixel;

  // Fetch settings for user
  let smtpConfig = {};
  let preferences;
  if (userId) {
    const userSettings = await Settings.findOne({ userId });
    preferences = userSettings;
    if (userSettings && userSettings.smtpSettings) {
      smtpConfig = userSettings.smtpSettings;
    }
  }

  if (!await User.exists({ _id: userId, status: 'Active' })) return { success: false, missingSettings: true };
  if (!hasCredentials(smtpConfig)) {
    return { success: false, missingSettings: true, error: 'Configure your sender and mail credentials in Settings before sending.' };
  }
  if (preferences?.dailyLimit) {
    const day = new Date().toLocaleDateString('en-CA', { timeZone: preferences.timezone });
    const sent = await EmailLog.countDocuments({ userId, status: { $ne: 'Failed' },
      sentAt: { $gte: new Date(Date.now() - 26 * 3600000) },
      $expr: { $eq: [{ $dateToString: { date: '$sentAt', format: '%Y-%m-%d', timezone: preferences.timezone } }, day] } });
    if (sent >= preferences.dailyLimit) return { success: false, limited: true, error: 'Daily email limit reached.' };
  }


  const mailOptions = {
    from: `"${smtpConfig.fromName || 'EmailPro AI'}" <${smtpConfig.fromEmail || smtpConfig.user}>`,
    to,
    subject,
    html: htmlBody,
    text,
    attachments: attachments.map((att) => ({
      filename: att.filename,
      ...(att.content ? { content: att.content, contentType: att.mimetype } : { path: att.path }),
    })),
  };

  try {
    const info = smtpConfig.provider === 'Resend'
      ? await sendResend(smtpConfig, mailOptions)
      : await createTransporter(smtpConfig).sendMail(mailOptions);

    const log = await EmailLog.create({
      campaignId,
      contactId,
      leadId,
      userId,
      subject,
      recipientEmail: to,
      status: 'Sent',
      trackedLinks,
      trackingId,
      sentAt: new Date(),
    });

    if (campaignId) {
      await Campaign.findByIdAndUpdate(campaignId, {
        $inc: { 'stats.sent': 1 },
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
      // Claim each due campaign only once.
      const scheduledCampaigns = await Campaign.find({
        status: 'Scheduled',
        'schedule.scheduledAt': { $lte: new Date() },
      });

      for (const campaign of scheduledCampaigns) {
        if (!await mailConfigured(campaign.userId)) continue;
        const claimed = await Campaign.findOneAndUpdate({ _id: campaign._id, status: 'Scheduled' }, { status: 'Sending' });
        if (claimed) {
          const { launchCampaignExecution } = await import('../controllers/campaignController.js');
          await launchCampaignExecution(claimed._id, claimed.userId);
        }
      }
    } catch (err) {
      // Background loop exception safety
    }
  }, 60000);
};
