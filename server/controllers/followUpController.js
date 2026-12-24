import FollowUp from '../models/FollowUp.js';

export const getFollowUps = async (req, res, next) => {
  try {
    const { status = 'All' } = req.query;
    const query = {};
    if (status !== 'All') query.status = status;

    const followUps = await FollowUp.find(query)
      .populate('leadId', 'contactName companyName email phone status')
      .sort({ dueDate: 1 });

    res.json(followUps);
  } catch (error) {
    next(error);
  }
};

export const createFollowUp = async (req, res, next) => {
  try {
    const { leadId, dueDate, note, priority } = req.body;
    if (!leadId || !dueDate || !note) {
      return res.status(400).json({ message: 'leadId, dueDate, and note are required' });
    }

    const followUp = await FollowUp.create({
      leadId,
      dueDate: new Date(dueDate),
      note,
      priority: priority || 'Medium',
    });

    res.status(201).json(followUp);
  } catch (error) {
    next(error);
  }
};

export const updateFollowUp = async (req, res, next) => {
  try {
    const followUp = await FollowUp.findById(req.params.id);
    if (!followUp) return res.status(404).json({ message: 'Follow-up task not found' });

    Object.assign(followUp, req.body);
    const updated = await followUp.save();
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

export const deleteFollowUp = async (req, res, next) => {
  try {
    const followUp = await FollowUp.findByIdAndDelete(req.params.id);
    if (!followUp) return res.status(404).json({ message: 'Follow-up task not found' });
    res.json({ message: 'Task deleted', id: req.params.id });
  } catch (error) {
    next(error);
  }
};
