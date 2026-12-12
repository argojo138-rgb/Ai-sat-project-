const Incident = require('../models/Incident');
const Ambulance = require('../models/Ambulance');
const Hospital = require('../models/Hospital');
const AmbulanceAssignment = require('../models/AmbulanceAssignment');
const Alert = require('../models/Alert');
const { findNearestAmbulances, findNearestHospitals } = require('../services/nearestService');
const { recordAudit } = require('../utils/auditLogger');

const getIncidents = async (req, res, next) => {
  try {
    const { category, status } = req.query;
    const query = {};
    if (category) query.category = category;
    if (status) query.status = status;

    const incidents = await Incident.find(query)
      .populate('assignedAmbulance', 'name regNo type agency status location')
      .populate('assignedHospital', 'name address contact traumaLevel erStatus location')
      .sort({ createdAt: -1 })
      .limit(100);
    res.json({ success: true, count: incidents.length, data: incidents });
  } catch (err) {
    next(err);
  }
};

const getIncidentByTrackingCode = async (req, res, next) => {
  try {
    const code = (req.params.trackingCode || '').trim().toUpperCase();
    const incident = await Incident.findOne({ trackingCode: code })
      .populate('assignedAmbulance', 'name regNo type agency status location heading fuel')
      .populate('assignedHospital', 'name address traumaLevel erStatus location');

    if (!incident) {
      return res.status(404).json({ success: false, message: 'Tracking code not found' });
    }

    res.json({
      success: true,
      data: {
        _id: incident._id,
        trackingCode: incident.trackingCode,
        qrToken: incident.qrToken,
        category: incident.category,
        type: incident.type,
        severity: incident.severity,
        status: incident.status,
        location: incident.location,
        injuries: incident.injuries,
        entrapment: incident.entrapment,
        fuelLeak: incident.fuelLeak,
        vehiclesInvolved: incident.vehiclesInvolved,
        description: incident.description,
        assignedAmbulance: incident.assignedAmbulance,
        assignedHospital: incident.assignedHospital,
        timeline: incident.timeline,
        createdAt: incident.createdAt,
        updatedAt: incident.updatedAt,
      },
    });
  } catch (err) {
    next(err);
  }
};

const createIncident = async (req, res, next) => {
  try {
    const {
      type = 'general',
      category,
      location,
      injuries = 1,
      description = '',
      reporterContact = '',
      entrapment = false,
      fuelLeak = false,
      vehiclesInvolved = [],
      collisionSeverity = 0,
      mediaUrl = '',
      severity,
    } = req.body;

    if (!location?.lat || !location?.lng) {
      return res.status(400).json({ success: false, message: 'Incident location lat/lng required' });
    }

    const [topAmbulances, topHospitals] = await Promise.all([
      findNearestAmbulances(location.lat, location.lng, type, 3),
      findNearestHospitals(location.lat, location.lng, type, 3),
    ]);

    const resolvedSeverity =
      severity ||
      (injuries > 3 || entrapment || fuelLeak || ['cardiac', 'trauma', 'sos'].includes(type.toLowerCase())
        ? 'critical'
        : 'high');

    const initialStatus = topAmbulances[0] ? 'Dispatched' : 'Pending';
    const timeline = [
      {
        status: 'Pending',
        note: 'Distress telemetry logged into RESCUE360 Command Bus',
        timestamp: new Date(),
      },
    ];
    if (topAmbulances[0]) {
      await Ambulance.findByIdAndUpdate(topAmbulances[0]._id, { status: 'Dispatched' });
      timeline.push({
        status: 'Dispatched',
        note: `Auto-dispatched ${topAmbulances[0].name} (${topAmbulances[0].regNo}) • ETA ${topAmbulances[0].etaMinutes} min`,
        timestamp: new Date(),
      });
    }

    const incident = await Incident.create({
      type,
      category,
      severity: resolvedSeverity,
      location,
      injuries,
      description,
      reporterContact,
      entrapment,
      fuelLeak,
      vehiclesInvolved,
      collisionSeverity,
      mediaUrl,
      reportedBy: req.user?._id || null,
      assignedAmbulance: topAmbulances[0]?._id || null,
      assignedHospital: topHospitals[0]?._id || null,
      status: initialStatus,
      timeline,
    });

    const populated = await Incident.findById(incident._id)
      .populate('assignedAmbulance', 'name regNo type agency status location')
      .populate('assignedHospital', 'name address traumaLevel erStatus location');

    const io = req.app.get('io');
    if (io) {
      io.emit('incident:created', populated);
    }

    if (type.toLowerCase() === 'sos' || category === 'Accident' || resolvedSeverity === 'critical') {
      const alertTitle =
        category === 'Accident'
          ? 'Critical Road Accident Alert'
          : 'Citizen SOS Emergency Beacon';
      const sosAlert = await Alert.create({
        title: alertTitle,
        message: `Immediate distress signal [${incident.trackingCode}] at (${Number(location.lat).toFixed(4)}, ${Number(location.lng).toFixed(4)}). ${description || 'Dispatch requested.'}`,
        type: category === 'Accident' ? 'disaster' : 'sos',
        severity: 'critical',
        zoneName: location.address || 'Live GPS Coordinate',
        coordinates: { lat: location.lat, lng: location.lng },
      });
      if (io) {
        io.emit('alert:new', sosAlert);
        io.emit('alert:broadcast', sosAlert);
      }
    }

    res.status(201).json({
      success: true,
      data: populated,
      recommendations: {
        ambulances: topAmbulances,
        hospitals: topHospitals,
      },
    });
  } catch (err) {
    next(err);
  }
};

const assignIncident = async (req, res, next) => {
  try {
    const { ambulanceId, hospitalId, status = 'Dispatched' } = req.body;
    const incident = await Incident.findById(req.params.id);
    if (!incident) {
      return res.status(404).json({ success: false, message: 'Incident not found' });
    }

    if (ambulanceId) {
      incident.assignedAmbulance = ambulanceId;
      await Ambulance.findByIdAndUpdate(ambulanceId, {
        status: status === 'Resolved' ? 'Idle' : 'Dispatched',
      });
    } else if (status === 'Resolved' && incident.assignedAmbulance) {
      await Ambulance.findByIdAndUpdate(incident.assignedAmbulance, { status: 'Idle' });
    }

    if (hospitalId) {
      incident.assignedHospital = hospitalId;
    }
    incident.status = status;
    incident.timeline.push({
      status,
      note: `Command updated status to ${status}${ambulanceId ? ' with unit assignment' : ''}`,
      timestamp: new Date(),
    });
    await incident.save();

    if (ambulanceId) {
      await AmbulanceAssignment.create({
        ambulance: ambulanceId,
        incident: incident._id,
        hospital: hospitalId || null,
        status: 'Assigned',
      });
    }

    await recordAudit({
      req,
      action: 'DISPATCH',
      resourceType: 'Incident',
      resourceId: incident._id,
      details: `Updated incident ${incident.trackingCode} -> ${status}`,
    });

    const populated = await Incident.findById(incident._id)
      .populate('assignedAmbulance', 'name regNo type agency status location')
      .populate('assignedHospital', 'name address traumaLevel erStatus location');

    const io = req.app.get('io');
    if (io) {
      io.emit('incident:updated', populated);
      if (ambulanceId) {
        const amb = await Ambulance.findById(ambulanceId);
        if (amb) {
          io.emit('ambulance:update', [amb]);
          io.emit('vehicle:location_update', [amb]);
        }
      }
    }

    res.json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
};

const updateIncidentStatus = async (req, res, next) => {
  try {
    const { status, note } = req.body;
    const incident = await Incident.findById(req.params.id);
    if (!incident) {
      return res.status(404).json({ success: false, message: 'Incident not found' });
    }

    incident.status = status || incident.status;
    incident.timeline.push({
      status: incident.status,
      note: note || `Status transitioned to ${incident.status}`,
      timestamp: new Date(),
    });
    await incident.save();

    if (incident.assignedAmbulance) {
      const nextVehicleStatus =
        incident.status === 'Resolved'
          ? 'Idle'
          : ['On-Scene', 'Transporting', 'Dispatched'].includes(incident.status)
            ? incident.status
            : 'On Mission';
      const amb = await Ambulance.findByIdAndUpdate(
        incident.assignedAmbulance,
        { status: nextVehicleStatus },
        { new: true }
      );
      const io = req.app.get('io');
      if (io && amb) {
        io.emit('ambulance:update', [amb]);
        io.emit('vehicle:location_update', [amb]);
      }
    }

    const populated = await Incident.findById(incident._id)
      .populate('assignedAmbulance', 'name regNo type agency status location')
      .populate('assignedHospital', 'name address traumaLevel erStatus location');

    const io = req.app.get('io');
    if (io) io.emit('incident:updated', populated);

    res.json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getIncidents,
  getIncidentByTrackingCode,
  createIncident,
  assignIncident,
  updateIncidentStatus,
};
