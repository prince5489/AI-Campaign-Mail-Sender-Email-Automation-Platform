import Campaign from '../models/Campaign.js';
import Contact from '../models/Contact.js';
import { sendEmail, mailConfigured } from '../services/mailerService.js';

// Get All Campaigns
export const getCampaigns = async (req, res) => {
  try {
    const query = req.user?._id ? { userId: req.user._id } : {};
    const campaigns = await Campaign.find(query).sort({ createdAt: -1 });
    res.json(campaigns);
  } catch (error) {
    const code = error.name === 'VersionError' ? 409 : ['ValidationError','CastError','SyntaxError'].includes(error.name) ? 400 : 500;
    res.status(code).json({ message: error.message });
  }
};

// Get Single Campaign
export const getCampaignById = async (req, res) => {
  try {
    const campaign = await Campaign.findOne({ _id: req.params.id, userId: req.user._id });
    if (!campaign) {
      return res.status(404).json({ message: 'Campaign not found' });
    }
    res.json(campaign);
  } catch (error) {
    const code = error.name === 'VersionError' ? 409 : ['ValidationError','CastError','SyntaxError'].includes(error.name) ? 400 : 500;
    res.status(code).json({ message: error.message });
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

    if (status === 'Sending' && !await mailConfigured(req.user._id)) {
      return res.status(400).json({ message: 'Configure mail delivery in Settings before launching.' });
    }
    const files = req.files || [];
    if (files.reduce((sum,file) => sum + file.size,0) > 12 * 1024 * 1024) {
      return res.status(413).json({ message: 'Attachments exceed 12 MB total' });
    }
    const attachments = files.map((file) => ({
      filename: file.originalname,
      content: file.buffer,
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
      sendDelay: sendDelay ?? 30,
      autoRetry: autoRetry !== undefined ? autoRetry : true,
      followUpSequence: typeof followUpSequence === 'string' ? JSON.parse(followUpSequence) : followUpSequence || [],
      status,
      userId: req.user?._id,
    });

    // If marked for immediate sending
    if (status === 'Sending') {
      launchCampaignExecution(campaign._id, req.user?._id);
    }

    const response = campaign.toObject();
    for (const file of response.attachments) delete file.content;
    res.status(201).json(response);
  } catch (error) {
    const code = error.name === 'VersionError' ? 409 : ['ValidationError','CastError','SyntaxError'].includes(error.name) ? 400 : 500;
    res.status(code).json({ message: error.message });
  }
};

// Update Campaign Status / Details
export const updateCampaign = async (req, res) => {
  try {
    const campaign = await Campaign.findOne({ _id: req.params.id, userId: req.user._id });
    if (!campaign) {
      return res.status(404).json({ message: 'Campaign not found' });
    }

    if (campaign.status !== 'Draft') return res.status(409).json({ message: 'Only drafts can be changed' });
    if (req.body.status === 'Sending' && !await mailConfigured(req.user._id)) {
      return res.status(400).json({ message: 'Configure mail delivery in Settings before launching.' });
    }
    for (const key of ['name','body','subject','audienceFilter','schedule','dailyLimit','sendDelay','status']) {
      if (req.body[key] !== undefined) campaign.set(key, req.body[key]);
    }
    const updated = await campaign.save();

    if (req.body.status === 'Sending') {
      launchCampaignExecution(campaign._id, req.user?._id);
    }

    res.json(updated);
  } catch (error) {
    const code = error.name === 'VersionError' ? 409 : ['ValidationError','CastError','SyntaxError'].includes(error.name) ? 400 : 500;
    res.status(code).json({ message: error.message });
  }
};

// Delete Campaign
export const deleteCampaign = async (req, res) => {
  try {
    const campaign = await Campaign.findOne({ _id: req.params.id, userId: req.user._id });
    if (!campaign) {
      return res.status(404).json({ message: 'Campaign not found' });
    }

    await campaign.deleteOne();
    res.json({ message: 'Campaign deleted successfully' });
  } catch (error) {
    const code = error.name === 'VersionError' ? 409 : ['ValidationError','CastError','SyntaxError'].includes(error.name) ? 400 : 500;
    res.status(code).json({ message: error.message });
  }
};

// Helper for campaign execution dispatching to targeted audience
export async function launchCampaignExecution(campaignId, userId) {
  try {
    const campaign = await Campaign.findById(campaignId).select('+attachments.content');
    if (!campaign) return;

    const audienceQuery = { status: 'Valid' };
    if (userId) audienceQuery.userId = userId;

    if (campaign.audienceFilter?.category && campaign.audienceFilter.category !== 'All') {
      audienceQuery.category = campaign.audienceFilter.category;
    }

    const contacts = await Contact.find(audienceQuery).limit(campaign.dailyLimit || 100);

    let failed = !contacts.length;
    for (const [index,contact] of contacts.entries()) {
      if (index && campaign.sendDelay) await new Promise(resolve => setTimeout(resolve, campaign.sendDelay * 1000));
      if (!await Campaign.exists({ _id: campaignId, status: 'Sending' })) return;
      const fields = { name: contact.name || 'Friend', company: contact.company || 'your team',
        website: contact.website || '', country: contact.country || '' };
      const render = text => text.replace(/\{\{?(name|company|website|country)\}\}?/gi,
        (_, key) => fields[key.toLowerCase()]);
      const personalizedBody = render(campaign.body);
      const personalizedSubject = render(campaign.subject);

      const result = await sendEmail({
        to: contact.email,
        subject: personalizedSubject,
        html: personalizedBody.replace(/\n/g, '<br/>'),
        text: personalizedBody,
        attachments: campaign.attachments,
        campaignId: campaign._id,
        contactId: contact._id,
        userId,
      });
      if (!result.success) failed = true;
      if (result.limited || result.missingSettings) break;
    }

    campaign.status = failed ? 'Paused' : 'Completed';
    await campaign.save();
  } catch (err) {
    await Campaign.updateOne({ _id: campaignId }, { status: 'Paused' }).catch(() => {});
  }
}
