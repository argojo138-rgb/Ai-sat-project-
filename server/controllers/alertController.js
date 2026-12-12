const Alert = require('../models/Alert');
const { sendBroadcastNotifications } = require('../services/notificationService');
const { recordAudit } = require('../utils/auditLogger');

const getAlerts = async (req, res, next) => {
  try {
    const { severity, type } = req.query;
    const query = { active: true };
    if (severity) query.severity = severity;
    if (type) query.type = type;
    const alerts = await Alert.find(query)
      .populate('zone', 'name type')
      .sort({ createdAt: -1 })
      .limit(100);
    res.json({ success: true, count: alerts.length, data: alerts });
  } catch (err) {
    next(err);
  }
};

const createAlert = async (req, res, next) => {
  try {
    const alert = await Alert.create({
      ...req.body,
      createdBy: req.user?._id || null,
    });

    const io = req.app.get('io');
    if (io) {
      io.emit('alert:new', alert);
      io.emit('alert:broadcast', alert);
    }

    await recordAudit({
      req,
      action: 'CREATE',
      resourceType: 'Alert',
      resourceId: alert._id,
      details: `Created alert: ${alert.title}`,
    });

    res.status(201).json({ success: true, data: alert });
  } catch (err) {
    next(err);
  }
};

const broadcastAlert = async (req, res, next) => {
  try {
    const alert = await Alert.create({
      ...req.body,
      createdBy: req.user?._id || null,
    });

    const io = req.app.get('io');
    if (io) {
      io.emit('alert:new', alert);
      io.emit('alert:broadcast', alert);
    }

    const delivery = await sendBroadcastNotifications(alert);

    await recordAudit({
      req,
      action: 'BROADCAST',
      resourceType: 'Alert',
      resourceId: alert._id,
      details: `Broadcast [${alert.severity}] ${alert.title} (Push: ${delivery.pushSent}, Email: ${delivery.emailsSent})`,
    });

    res.status(201).json({ success: true, data: alert, delivery });
  } catch (err) {
    next(err);
  }
};

const deleteAlert = async (req, res, next) => {
  try {
    const alert = await Alert.findByIdAndDelete(req.params.id);
    if (!alert) {
      return res.status(404).json({ success: false, message: 'Alert not found' });
    }
    await recordAudit({
      req,
      action: 'DELETE',
      resourceType: 'Alert',
      resourceId: req.params.id,
      details: `Deleted alert ${alert.title}`,
    });
    res.json({ success: true, message: 'Alert removed' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAlerts, createAlert, broadcastAlert, deleteAlert };
