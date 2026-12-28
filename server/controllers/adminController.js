import User from '../models/User.js';
import EmailLog from '../models/EmailLog.js';

export const getAllUsersAdmin = async (req, res) => {
  try {
    const users = await User.find().select('-password -resetPasswordToken -resetPasswordExpire').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateUserRoleAdmin = async (req, res) => {
  try {
    const { role, status } = req.body;
    if (req.user.id === req.params.id) return res.status(409).json({ message: 'Cannot change your own admin access' });
    const user = await User.findById(req.params.id).select('-password -resetPasswordToken -resetPasswordExpire');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.email === process.env.OWNER_EMAIL?.trim().toLowerCase()) return res.sendStatus(403);
    if (role && !['User','Admin'].includes(role)) return res.sendStatus(400);
    if (status && !['Active','Suspended'].includes(status)) return res.sendStatus(400);
    if (role) user.role = role;
    if (status && status !== user.status) user.sessionVersion++;
    if (status) user.status = status;

    await user.save();
    res.json({ message: 'User role & status updated', user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteUserAdmin = async (req, res) => {
  try {
    if (req.user.id === req.params.id) return res.status(409).json({ message: 'Cannot change your own admin access' });
    const user = await User.findById(req.params.id).select('-password -resetPasswordToken -resetPasswordExpire');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    if (user.email === process.env.OWNER_EMAIL?.trim().toLowerCase()) return res.sendStatus(403);
    await user.deleteOne();
    res.json({ message: 'User permanently deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getSystemLogsAdmin = async (req, res) => {
  try {
    const logs = await EmailLog.find({ userId: req.user._id })
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .limit(50);

    const systemActivity = logs.map(log => ({
      timestamp: log.sentAt, level: log.status === 'Failed' ? 'ERROR' : 'INFO',
      message: 'Email status: ' + log.status
    }));

    res.json({ logs, systemActivity });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
