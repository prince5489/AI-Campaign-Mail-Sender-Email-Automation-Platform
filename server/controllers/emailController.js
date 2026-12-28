import EmailLog from '../models/EmailLog.js';
import Campaign from '../models/Campaign.js';
import { sendEmail } from '../services/mailerService.js';

// Send Quick Single Email
export const sendQuickEmail = async (req, res) => {
  try {
    const { to, subject, body } = req.body;
    if (typeof to !== 'string' || !/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(to) || !subject?.trim?.() || !body?.trim?.()) {
      return res.status(400).json({ message: 'Recipient email, subject, and body are required' });
    }

    const result = await sendEmail({
      to,
      subject,
      html: body.replace(/\n/g, '<br/>'),
      text: body,
      userId: req.user?._id,
    });

    if (result.limited) return res.status(429).json({ message: result.error });
    if (result.success) {
      res.json({ success: true, message: 'Email dispatched successfully', result });
    } else {
      res.status(result.missingSettings ? 400 : 502).json({ success: false, message: result.missingSettings ? result.error : 'Delivery unconfirmed. Check your mail provider and email logs before retrying.' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Email Logs / Sent History
export const getEmailLogs = async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const query = req.user?._id ? { userId: req.user._id } : {};

    if (req.query.status && req.query.status !== 'All') query.status = req.query.status;
    const total = await EmailLog.countDocuments(query);
    const logs = await EmailLog.find(query)
      .populate('campaignId', 'name')
      .populate('contactId', 'name email company')
      .sort({ sentAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json({ logs, page, pages: Math.ceil(total / limit), total });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Tracking Pixel Endpoint for Email Open
export const trackOpen = async (req, res) => {
  try {
    const { trackingId } = req.params;
    const log = await EmailLog.findOneAndUpdate(
      { trackingId, openedAt: null, status: { $in: ['Sent','Delivered'] } },
      { $set: { status: 'Opened', openedAt: new Date() } });
    if (log) {

      if (log.campaignId) {
        await Campaign.findByIdAndUpdate(log.campaignId, {
          $inc: { 'stats.opened': 1 },
        });
      }
    }

    // Return 1x1 transparent GIF image
    const transparentGif = Buffer.from(
      'R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
      'base64'
    );
    res.writeHead(200, {
      'Content-Type': 'image/gif',
      'Content-Length': transparentGif.length,
      'Cache-Control': 'no-store, no-cache, must-revalidate, private',
    });
    res.end(transparentGif);
  } catch (error) {
    res.status(500).end();
  }
};

// Tracking Click Endpoint for Link Clicks
export const trackClick = async (req, res) => {
  try {
    const { trackingId } = req.params;
    const target = new URL(req.query.url);
    if (!['http:', 'https:'].includes(target.protocol)) return res.sendStatus(400);
    if (!await EmailLog.exists({ trackingId, trackedLinks: target.href })) return res.sendStatus(404);
    const log = await EmailLog.findOneAndUpdate(
      { trackingId, clickedAt: null, status: { $in: ['Sent','Delivered','Opened'] } },
      [{ $set: { status: 'Clicked', clickedAt: '$$NOW', openedAt: { $ifNull: ['$openedAt', '$$NOW'] } } }]);
    if (!log && !await EmailLog.exists({ trackingId, status: 'Clicked' })) return res.sendStatus(404);
    if (log?.campaignId) {
      await Campaign.findByIdAndUpdate(log.campaignId, {
        $inc: { 'stats.clicked': 1, 'stats.opened': log.openedAt ? 0 : 1 }
      });
    }
    res.redirect(target.href);
  } catch {
    res.sendStatus(400);
  }
};
