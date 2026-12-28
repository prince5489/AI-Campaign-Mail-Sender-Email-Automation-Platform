import EmailTemplate from '../models/EmailTemplate.js';

export const getTemplates = async (req, res, next) => {
  try {
    const templates = await EmailTemplate.find({ userId: req.user._id }).sort({ updatedAt: -1 });
    res.json(templates);
  } catch (error) {
    next(error);
  }
};

export const getTemplateById = async (req, res, next) => {
  try {
    const template = await EmailTemplate.findOne({ _id: req.params.id, userId: req.user._id });
    if (!template) return res.status(404).json({ message: 'Template not found' });
    res.json(template);
  } catch (error) {
    next(error);
  }
};

export const createTemplate = async (req, res, next) => {
  try {
    const { title, subject, body, category } = req.body;
    if (!title || !subject || !body) {
      return res.status(400).json({ message: 'Title, subject, and body are required' });
    }

    const template = await EmailTemplate.create({
      userId: req.user._id,
      title,
      subject,
      body,
      category: category || 'Cold Outreach',
    });

    res.status(201).json(template);
  } catch (error) {
    next(error);
  }
};

export const updateTemplate = async (req, res, next) => {
  try {
    const template = await EmailTemplate.findOne({ _id: req.params.id, userId: req.user._id });
    if (!template) return res.status(404).json({ message: 'Template not found' });

    for (const key of ['title','subject','body','category']) {
      if (Object.hasOwn(req.body,key)) template.set(key,req.body[key]);
    }
    const updated = await template.save();
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

export const deleteTemplate = async (req, res, next) => {
  try {
    const template = await EmailTemplate.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!template) return res.status(404).json({ message: 'Template not found' });
    res.json({ message: 'Template deleted successfully', id: req.params.id });
  } catch (error) {
    next(error);
  }
};

export const previewTemplate = async (req, res, next) => {
  try {
    const { subject, body, sampleLead } = req.body;

    const lead = sampleLead || {
      contactName: 'Alex Rivera',
      companyName: 'TechScale Inc',
      website: 'https://techscale.io',
    };

    const renderText = (str) => {
      if (!str) return '';
      return str
        .replace(/\{\{name\}\}/gi, lead.contactName)
        .replace(/\{\{company\}\}/gi, lead.companyName)
        .replace(/\{\{website\}\}/gi, lead.website);
    };

    res.json({
      renderedSubject: renderText(subject),
      renderedBody: renderText(body),
    });
  } catch (error) {
    next(error);
  }
};
