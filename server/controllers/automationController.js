import Automation from '../models/Automation.js';

export const getAutomations = async (req, res) => {
  try {
    const userId = req.user?._id;
    let automations = await Automation.find({ userId }).populate('campaignId', 'name');

    if (automations.length === 0) {
      // Seed default automation rules
      const sample = await Automation.create({
        userId,
        name: 'Smart Follow-up & Daily Rate Limiting',
        scheduleCron: '0 9 * * 1-5',
        recurringRule: 'Daily',
        followUpDelayDays: 3,
        autoRetryEnabled: true,
        smartDelayRange: { min: 20, max: 45 },
        isActive: true,
      });
      automations = [sample];
    }

    res.json(automations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createAutomation = async (req, res) => {
  try {
    const automation = await Automation.create({
      ...req.body,
      userId: req.user?._id,
    });
    res.status(201).json(automation);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateAutomation = async (req, res) => {
  try {
    const automation = await Automation.findById(req.params.id);
    if (!automation) {
      return res.status(404).json({ message: 'Automation rule not found' });
    }
    Object.assign(automation, req.body);
    const updated = await automation.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
