const User = require('../models/User');
const { recordAudit } = require('../utils/auditLogger');

const getUsers = async (_req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ success: true, count: users.length, data: users });
  } catch (err) {
    next(err);
  }
};

const toggleBanUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (String(user._id) === String(req.user._id)) {
      return res.status(400).json({ success: false, message: 'Cannot ban your own admin account' });
    }
    user.banned = !user.banned;
    await user.save();

    await recordAudit({
      req,
      action: user.banned ? 'BAN_USER' : 'UNBAN_USER',
      resourceType: 'User',
      resourceId: user._id,
      details: `${user.banned ? 'Banned' : 'Unbanned'} user ${user.email}`,
    });

    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

const updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!['admin', 'public'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid role' });
    }
    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    await recordAudit({
      req,
      action: 'ROLE_CHANGE',
      resourceType: 'User',
      resourceId: user._id,
      details: `Changed ${user.email} role to ${role}`,
    });

    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

module.exports = { getUsers, toggleBanUser, updateUserRole };
