const Road = require('../models/Road');
const { recordAudit } = require('../utils/auditLogger');

const getRoads = async (req, res, next) => {
  try {
    const { condition } = req.query;
    const query = condition ? { condition } : {};
    const roads = await Road.find(query).populate('zone', 'name type').sort({ updatedAt: -1 });
    res.json({ success: true, count: roads.length, data: roads });
  } catch (err) {
    next(err);
  }
};

const createRoad = async (req, res, next) => {
  try {
    const road = await Road.create(req.body);
    await recordAudit({
      req,
      action: 'CREATE',
      resourceType: 'Road',
      resourceId: road._id,
      details: `Added road ${road.name} (${road.condition})`,
    });
    res.status(201).json({ success: true, data: road });
  } catch (err) {
    next(err);
  }
};

const updateRoad = async (req, res, next) => {
  try {
    const road = await Road.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!road) {
      return res.status(404).json({ success: false, message: 'Road not found' });
    }
    await recordAudit({
      req,
      action: 'UPDATE',
      resourceType: 'Road',
      resourceId: road._id,
      details: `Updated road ${road.name} -> ${road.condition}`,
    });
    res.json({ success: true, data: road });
  } catch (err) {
    next(err);
  }
};

const deleteRoad = async (req, res, next) => {
  try {
    const road = await Road.findByIdAndDelete(req.params.id);
    if (!road) {
      return res.status(404).json({ success: false, message: 'Road not found' });
    }
    await recordAudit({
      req,
      action: 'DELETE',
      resourceType: 'Road',
      resourceId: req.params.id,
      details: `Deleted road ${road.name}`,
    });
    res.json({ success: true, message: 'Road deleted' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getRoads, createRoad, updateRoad, deleteRoad };
