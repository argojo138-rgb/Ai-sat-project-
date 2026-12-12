const Ambulance = require('../models/Ambulance');
const { resolveUploadedImageUrl } = require('../middleware/uploadMiddleware');
const { recordAudit } = require('../utils/auditLogger');

const getAmbulances = async (req, res, next) => {
  try {
    const { status, type, agency, search } = req.query;
    const query = {};
    if (status) query.status = status;
    if (type) query.type = type;
    if (agency) query.agency = agency;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { regNo: { $regex: search, $options: 'i' } },
        { 'location.area': { $regex: search, $options: 'i' } },
      ];
    }

    const ambulances = await Ambulance.find(query)
      .populate('hospital', 'name address')
      .sort({ updatedAt: -1 });

    const isAuthed = Boolean(req.user);
    const sanitized = ambulances.map((a) => {
      const obj = a.toObject();
      if (!isAuthed) {
        obj.contact = 'Protected (Sign in required)';
      }
      return obj;
    });

    res.json({ success: true, count: sanitized.length, data: sanitized });
  } catch (err) {
    next(err);
  }
};

const createAmbulance = async (req, res, next) => {
  try {
    const body = { ...req.body };
    if (typeof body.location === 'string') body.location = JSON.parse(body.location);
    const uploadedUrl = await resolveUploadedImageUrl(req, 'aegis/ambulances');
    if (uploadedUrl) body.photo = uploadedUrl;

    const ambulance = await Ambulance.create(body);
    await recordAudit({
      req,
      action: 'CREATE',
      resourceType: 'Ambulance',
      resourceId: ambulance._id,
      details: `Added unit ${ambulance.name} (${ambulance.regNo})`,
    });

    const io = req.app.get('io');
    if (io) {
      io.emit('ambulance:update', [ambulance]);
      io.emit('vehicle:location_update', [ambulance]);
    }

    res.status(201).json({ success: true, data: ambulance });
  } catch (err) {
    next(err);
  }
};

const updateAmbulance = async (req, res, next) => {
  try {
    const body = { ...req.body };
    if (typeof body.location === 'string') body.location = JSON.parse(body.location);
    const uploadedUrl = await resolveUploadedImageUrl(req, 'aegis/ambulances');
    if (uploadedUrl) body.photo = uploadedUrl;

    const ambulance = await Ambulance.findByIdAndUpdate(req.params.id, body, {
      new: true,
      runValidators: true,
    });
    if (!ambulance) {
      return res.status(404).json({ success: false, message: 'Vehicle not found' });
    }

    await recordAudit({
      req,
      action: 'UPDATE',
      resourceType: 'Ambulance',
      resourceId: ambulance._id,
      details: `Updated unit ${ambulance.name} (${ambulance.status})`,
    });

    const io = req.app.get('io');
    if (io) {
      io.emit('ambulance:update', [ambulance]);
      io.emit('vehicle:location_update', [ambulance]);
    }

    res.json({ success: true, data: ambulance });
  } catch (err) {
    next(err);
  }
};

const updateVehicleLocation = async (req, res, next) => {
  try {
    const { lat, lng, heading, area } = req.body;
    const ambulance = await Ambulance.findById(req.params.id);
    if (!ambulance) {
      return res.status(404).json({ success: false, message: 'Vehicle not found' });
    }

    if (lat !== undefined) ambulance.location.lat = Number(lat);
    if (lng !== undefined) ambulance.location.lng = Number(lng);
    if (area) ambulance.location.area = area;
    if (heading !== undefined) ambulance.heading = Number(heading);
    await ambulance.save();

    const io = req.app.get('io');
    if (io) {
      io.emit('ambulance:update', [ambulance]);
      io.emit('vehicle:location_update', [ambulance]);
    }

    res.json({ success: true, data: ambulance });
  } catch (err) {
    next(err);
  }
};

const updateVehicleStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const ambulance = await Ambulance.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );
    if (!ambulance) {
      return res.status(404).json({ success: false, message: 'Vehicle not found' });
    }

    const io = req.app.get('io');
    if (io) {
      io.emit('ambulance:update', [ambulance]);
      io.emit('vehicle:location_update', [ambulance]);
    }

    res.json({ success: true, data: ambulance });
  } catch (err) {
    next(err);
  }
};

const deleteAmbulance = async (req, res, next) => {
  try {
    const ambulance = await Ambulance.findByIdAndDelete(req.params.id);
    if (!ambulance) {
      return res.status(404).json({ success: false, message: 'Vehicle not found' });
    }

    await recordAudit({
      req,
      action: 'DELETE',
      resourceType: 'Ambulance',
      resourceId: req.params.id,
      details: `Deleted unit ${ambulance.name}`,
    });

    res.json({ success: true, message: 'Vehicle deleted' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAmbulances,
  createAmbulance,
  updateAmbulance,
  updateVehicleLocation,
  updateVehicleStatus,
  deleteAmbulance,
};
