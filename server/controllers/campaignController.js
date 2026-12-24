import Campaign from '../models/Campaign.js';
import Contact from '../models/Contact.js';
import { sendEmail } from '../services/mailerService.js';

// Get All Campaigns
export const getCampaigns = async (req, res) => {
  try {
    const query = req.user?._id ? { userId: req.user._id } : {};
    const campaigns = await Campaign.find(query).sort({ createdAt: -1 });
    res.json(campaigns);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Single Campaign
export const getCampaignById = async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id);
    if (!campaign) {
      return res.status(404).json({ message: 'Campaign not found' });
    }
    res.json(campaign);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create Campaign
export const createCampaign = async (req, res) => {
  try {
    const {
      name,
      subject,
      body,
      audienceFilter,
      schedule,
      dailyLimit,
      sendDelay,
      autoRetry,
      followUpSequence,
      status = 'Draft',
    } = req.body;

    const files = req.files || [];
    const attachments = files.map((file) => ({
      filename: file.originalname,
      path: file.path,
      mimetype: file.mimetype,
      size: file.size,
    }));

    const campaign = await Campaign.create({
      name,
      subject,
      body,
      attachments,
      audienceFilter: typeof audienceFilter === 'string' ? JSON.parse(audienceFilter) : audienceFilter,
      schedule: typeof schedule === 'string' ? JSON.parse(schedule) : schedule,
      dailyLimit: dailyLimit || 200,
      sendDelay: sendDelay || 30,
      autoRetry: autoRetry !== undefined ? autoRetry : true,
      followUpSequence: typeof followUpSequence === 'string' ? JSON.parse(followUpSequence) : followUpSequence || [],
      status,
      userId: req.user?._id,
    });

    // If marked for immediate sending
    if (status === 'Sending') {
      launchCampaignExecution(campaign._id, req.user?._id);
    }

    res.status(201).json(campaign);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update Campaign Status / Details
export const updateCampaign = async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id);
    if (!campaign) {
      return res.status(404).json({ message: 'Campaign not found' });
    }

    Object.assign(campaign, req.body);
    const updated = await campaign.save();

    if (req.body.status === 'Sending') {
      launchCampaignExecution(campaign._id, req.user?._id);
    }

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete Campaign
export const deleteCampaign = async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id);
    if (!campaign) {
      return res.status(404).json({ message: 'Campaign not found' });
    }

    await campaign.deleteOne();
    res.json({ message: 'Campaign deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Helper for campaign execution dispatching to targeted audience
async function launchCampaignExecution(campaignId, userId) {
  try {
    const campaign = await Campaign.findById(campaignId);
    if (!campaign) return;

    const audienceQuery = { status: 'Valid' };
    if (userId) audienceQuery.userId = userId;

    if (campaign.audienceFilter?.category && campaign.audienceFilter.category !== 'All') {
      audienceQuery.category = campaign.audienceFilter.category;
    }

    const contacts = await Contact.find(audienceQuery).limit(campaign.dailyLimit || 100);

    for (const contact of contacts) {
      // Replace template variables
      let personalizedBody = campaign.body
        .replace(/\{name\}/g, contact.name || 'Friend')
        .replace(/\{company\}/g, contact.company || 'your team')
        .replace(/\{website\}/g, contact.website || '')
        .replace(/\{country\}/g, contact.country || '');

      let personalizedSubject = campaign.subject
        .replace(/\{name\}/g, contact.name || 'Friend')
        .replace(/\{company\}/g, contact.company || 'your team');

      await sendEmail({
        to: contact.email,
        subject: personalizedSubject,
        html: personalizedBody.replace(/\n/g, '<br/>'),
        text: personalizedBody,
        attachments: campaign.attachments,
        campaignId: campaign._id,
        contactId: contact._id,
        userId,
      });
    }

    campaign.status = 'Completed';
    await campaign.save();
  } catch (err) {
    console.error('Campaign dispatch error:', err.message);
  }
}
