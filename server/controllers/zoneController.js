const Zone = require('../models/Zone');
const { recordAudit } = require('../utils/auditLogger');

const computeCenter = (polygon = []) => {
  if (!polygon.length) return { lat: 19.076, lng: 72.8777 };
  const lat = polygon.reduce((s, p) => s + p[0], 0) / polygon.length;
  const lng = polygon.reduce((s, p) => s + p[1], 0) / polygon.length;
  return { lat: Number(lat.toFixed(5)), lng: Number(lng.toFixed(5)) };
};

const getZones = async (req, res, next) => {
  try {
    const { type } = req.query;
    const query = type ? { type } : {};
    const zones = await Zone.find(query).sort({ riskScore: -1 });
    res.json({ success: true, count: zones.length, data: zones });
  } catch (err) {
    next(err);
  }
};

const createZone = async (req, res, next) => {
  try {
    const body = { ...req.body };
    if (!body.center && body.polygon?.length) {
      body.center = computeCenter(body.polygon);
    }
    const zone = await Zone.create(body);
    await recordAudit({
      req,
      action: 'CREATE',
      resourceType: 'Zone',
      resourceId: zone._id,
      details: `Created zone ${zone.name} (${zone.type})`,
    });

    const io = req.app.get('io');
    if (io) io.emit('risk:update', [zone]);

    res.status(201).json({ success: true, data: zone });
  } catch (err) {
    next(err);
  }
};

const updateZone = async (req, res, next) => {
  try {
    const body = { ...req.body };
    if (body.polygon?.length && !body.center) {
      body.center = computeCenter(body.polygon);
    }
    const zone = await Zone.findByIdAndUpdate(req.params.id, body, {
      new: true,
      runValidators: true,
    });
    if (!zone) {
      return res.status(404).json({ success: false, message: 'Zone not found' });
    }

    await recordAudit({
      req,
      action: 'UPDATE',
      resourceType: 'Zone',
      resourceId: zone._id,
      details: `Updated zone ${zone.name} (risk ${zone.riskScore})`,
    });

    const io = req.app.get('io');
    if (io) io.emit('risk:update', [zone]);

    res.json({ success: true, data: zone });
  } catch (err) {
    next(err);
  }
};

const deleteZone = async (req, res, next) => {
  try {
    const zone = await Zone.findByIdAndDelete(req.params.id);
    if (!zone) {
      return res.status(404).json({ success: false, message: 'Zone not found' });
    }
    await recordAudit({
      req,
      action: 'DELETE',
      resourceType: 'Zone',
      resourceId: req.params.id,
      details: `Deleted zone ${zone.name}`,
    });
    res.json({ success: true, message: 'Zone deleted' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getZones, createZone, updateZone, deleteZone };
