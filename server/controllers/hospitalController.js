const Hospital = require('../models/Hospital');
const { resolveUploadedImageUrl } = require('../middleware/uploadMiddleware');
const { recordAudit } = require('../utils/auditLogger');

const getHospitals = async (req, res, next) => {
  try {
    const { status, specialty, search } = req.query;
    const query = {};
    if (status) query.status = status;
    if (specialty) query.specialties = { $in: [new RegExp(specialty, 'i')] };
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { address: { $regex: search, $options: 'i' } },
      ];
    }
    const hospitals = await Hospital.find(query).sort({ name: 1 });
    res.json({ success: true, count: hospitals.length, data: hospitals });
  } catch (err) {
    next(err);
  }
};

const createHospital = async (req, res, next) => {
  try {
    const body = { ...req.body };
    if (typeof body.location === 'string') body.location = JSON.parse(body.location);
    if (typeof body.beds === 'string') body.beds = JSON.parse(body.beds);
    if (typeof body.bloodBank === 'string') body.bloodBank = JSON.parse(body.bloodBank);
    if (typeof body.specialties === 'string') {
      try {
        body.specialties = JSON.parse(body.specialties);
      } catch {
        body.specialties = body.specialties.split(',').map((s) => s.trim()).filter(Boolean);
      }
    }

    const uploadedUrl = await resolveUploadedImageUrl(req, 'aegis/hospitals');
    if (uploadedUrl) body.photo = uploadedUrl;

    const hospital = await Hospital.create(body);
    await recordAudit({
      req,
      action: 'CREATE',
      resourceType: 'Hospital',
      resourceId: hospital._id,
      details: `Added hospital ${hospital.name}`,
    });

    const io = req.app.get('io');
    if (io) {
      io.emit('hospital:capacity', [hospital]);
      io.emit('hospital:capacity_change', [hospital]);
    }

    res.status(201).json({ success: true, data: hospital });
  } catch (err) {
    next(err);
  }
};

const updateHospital = async (req, res, next) => {
  try {
    const body = { ...req.body };
    if (typeof body.location === 'string') body.location = JSON.parse(body.location);
    if (typeof body.beds === 'string') body.beds = JSON.parse(body.beds);
    if (typeof body.bloodBank === 'string') body.bloodBank = JSON.parse(body.bloodBank);
    if (typeof body.specialties === 'string') {
      try {
        body.specialties = JSON.parse(body.specialties);
      } catch {
        body.specialties = body.specialties.split(',').map((s) => s.trim()).filter(Boolean);
      }
    }

    const uploadedUrl = await resolveUploadedImageUrl(req, 'aegis/hospitals');
    if (uploadedUrl) body.photo = uploadedUrl;

    const hospital = await Hospital.findByIdAndUpdate(req.params.id, body, {
      new: true,
      runValidators: true,
    });
    if (!hospital) {
      return res.status(404).json({ success: false, message: 'Hospital not found' });
    }

    await recordAudit({
      req,
      action: 'UPDATE',
      resourceType: 'Hospital',
      resourceId: hospital._id,
      details: `Updated hospital ${hospital.name}`,
    });

    const io = req.app.get('io');
    if (io) {
      io.emit('hospital:capacity', [hospital]);
      io.emit('hospital:capacity_change', [hospital]);
    }

    res.json({ success: true, data: hospital });
  } catch (err) {
    next(err);
  }
};

const updateHospitalCapacity = async (req, res, next) => {
  try {
    const { available, icu, ventilators, oxygen, erStatus, status } = req.body;
    const hospital = await Hospital.findById(req.params.id);
    if (!hospital) {
      return res.status(404).json({ success: false, message: 'Hospital not found' });
    }

    if (available !== undefined) hospital.beds.available = Number(available);
    if (icu !== undefined) hospital.beds.icu = Number(icu);
    if (ventilators !== undefined) hospital.beds.ventilators = Number(ventilators);
    if (oxygen !== undefined) hospital.oxygen = Number(oxygen);
    if (erStatus) hospital.erStatus = erStatus;
    if (status) hospital.status = status;

    await hospital.save();

    const io = req.app.get('io');
    if (io) {
      io.emit('hospital:capacity', [hospital]);
      io.emit('hospital:capacity_change', [hospital]);
    }

    res.json({ success: true, data: hospital });
  } catch (err) {
    next(err);
  }
};

const getNearbyHospitals = async (req, res, next) => {
  try {
    const { findNearestHospitals } = require('../services/nearestService');
    const lat = Number(req.query.lat || 19.076);
    const lng = Number(req.query.lng || 72.8777);
    const injuryType = req.query.injuryType || 'general';
    const data = await findNearestHospitals(lat, lng, injuryType, 8);
    res.json({ success: true, count: data.length, data });
  } catch (err) {
    next(err);
  }
};

const deleteHospital = async (req, res, next) => {
  try {
    const hospital = await Hospital.findByIdAndDelete(req.params.id);
    if (!hospital) {
      return res.status(404).json({ success: false, message: 'Hospital not found' });
    }

    await recordAudit({
      req,
      action: 'DELETE',
      resourceType: 'Hospital',
      resourceId: req.params.id,
      details: `Deleted hospital ${hospital.name}`,
    });

    res.json({ success: true, message: 'Hospital deleted' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getHospitals,
  getNearbyHospitals,
  createHospital,
  updateHospital,
  updateHospitalCapacity,
  deleteHospital,
};
