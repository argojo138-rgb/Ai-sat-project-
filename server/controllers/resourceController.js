const ShelterResource = require('../models/ShelterResource');
const { recordAudit } = require('../utils/auditLogger');

const getShelters = async (_req, res, next) => {
  try {
    const shelters = await ShelterResource.find().sort({ name: 1 });
    res.json({ success: true, count: shelters.length, data: shelters });
  } catch (err) {
    next(err);
  }
};

const createShelter = async (req, res, next) => {
  try {
    const shelter = await ShelterResource.create(req.body);
    await recordAudit({
      req,
      action: 'CREATE',
      resourceType: 'ShelterResource',
      resourceId: shelter._id,
      details: `Added shelter ${shelter.name}`,
    });
    res.status(201).json({ success: true, data: shelter });
  } catch (err) {
    next(err);
  }
};

const updateShelter = async (req, res, next) => {
  try {
    const shelter = await ShelterResource.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!shelter) {
      return res.status(404).json({ success: false, message: 'Shelter not found' });
    }
    await recordAudit({
      req,
      action: 'UPDATE',
      resourceType: 'ShelterResource',
      resourceId: shelter._id,
      details: `Updated shelter ${shelter.name} (${shelter.status})`,
    });
    res.json({ success: true, data: shelter });
  } catch (err) {
    next(err);
  }
};

module.exports = { getShelters, createShelter, updateShelter };
