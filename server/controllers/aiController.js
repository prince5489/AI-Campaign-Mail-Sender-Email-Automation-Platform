import { generateAIEmailContent, classifyContactAI } from '../services/aiService.js';
import Settings from '../models/Settings.js';

export const generateEmailAI = async (req, res) => {
  try {
    const { promptType = 'Cold Email', companyName, contactName, industry, productDescription, tone } = req.body;

    let userApiKey = '';
    if (req.user?._id) {
      const settings = await Settings.findOne({ userId: req.user._id });
      if (settings?.geminiApiKey) {
        userApiKey = settings.geminiApiKey;
      }
    }

    const generated = await generateAIEmailContent({
      promptType,
      companyName,
      contactName,
      industry,
      productDescription,
      tone,
      userApiKey,
    });

    res.json({
      success: true,
      data: generated,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const classifyAI = async (req, res) => {
  try {
    const { company, email, website } = req.body;

    let userApiKey = '';
    if (req.user?._id) {
      const settings = await Settings.findOne({ userId: req.user._id });
      if (settings?.geminiApiKey) {
        userApiKey = settings.geminiApiKey;
      }
    }

    const category = await classifyContactAI({
      company,
      email,
      website,
      userApiKey,
    });

    res.json({ success: true, category });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
