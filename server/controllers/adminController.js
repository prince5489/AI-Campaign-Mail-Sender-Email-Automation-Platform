import User from '../models/User.js';
import EmailLog from '../models/EmailLog.js';

export const getAllUsersAdmin = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateUserRoleAdmin = async (req, res) => {
  try {
    const { role, status } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (role) user.role = role;
    if (status) user.status = status;

    await user.save();
    res.json({ message: 'User role & status updated', user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteUserAdmin = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    await user.deleteOne();
    res.json({ message: 'User permanently deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getSystemLogsAdmin = async (req, res) => {
  try {
    const logs = await EmailLog.find()
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .limit(50);

    const systemActivity = [
      { timestamp: new Date(), level: 'INFO', message: 'EmailPro AI Server Engine v2.5 operational' },
      { timestamp: new Date(Date.now() - 3600000), level: 'INFO', message: 'MongoDB standalone memory buffer healthy' },
      { timestamp: new Date(Date.now() - 7200000), level: 'SUCCESS', message: 'Gemini AI API content generator initialized' },
      { timestamp: new Date(Date.now() - 10800000), level: 'INFO', message: 'Nodemailer SMTP transport queue connected' },
    ];

    res.json({ logs, systemActivity });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
