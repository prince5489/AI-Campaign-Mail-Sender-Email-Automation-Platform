import Activity from '../models/Activity.js';

export const getRecentActivities = async (req, res, next) => {
  try {
    const { limit = 20 } = req.query;
    const activities = await Activity.find()
      .populate('leadId', 'contactName companyName email status')
      .sort({ timestamp: -1 })
      .limit(parseInt(limit, 10));

    res.json(activities);
  } catch (error) {
    next(error);
  }
};

export const createActivity = async (req, res, next) => {
  try {
    const { leadId, type, description } = req.body;
    if (!leadId || !type || !description) {
      return res.status(400).json({ message: 'leadId, type, and description are required' });
    }

    const activity = await Activity.create({ leadId, type, description });
    res.status(201).json(activity);
  } catch (error) {
    next(error);
  }
};
