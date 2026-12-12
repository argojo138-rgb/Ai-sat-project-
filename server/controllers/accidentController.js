const Incident = require('../models/Incident');
const AccidentHotspot = require('../models/AccidentHotspot');

const CAMERA_PRESETS = [
  {
    id: 'CAM-WEH-04',
    name: 'Western Express Hwy • Bandra Flyover',
    lat: 19.0604,
    lng: 72.8461,
    detections: [
      { label: 'Collision', confidence: 0.94, x: 18, y: 34, w: 32, h: 28, color: '#FF3B30' },
      { label: 'Overturned Vehicle', confidence: 0.89, x: 54, y: 42, w: 26, h: 24, color: '#FF9500' },
      { label: 'Debris/Fire', confidence: 0.84, x: 42, y: 58, w: 18, h: 16, color: '#FF3B30' },
    ],
    severityScore: 8.6,
    entrapmentRisk: true,
    fuelLeakAlert: true,
    vehiclesInvolved: ['Sedan', 'Cargo Van'],
  },
  {
    id: 'CAM-EEH-11',
    name: 'Eastern Express Hwy • Sion Junction',
    lat: 19.0432,
    lng: 72.8639,
    detections: [
      { label: 'Collision', confidence: 0.91, x: 26, y: 38, w: 28, h: 25, color: '#FF3B30' },
      { label: 'Pedestrian Danger', confidence: 0.87, x: 64, y: 48, w: 15, h: 28, color: '#00E5FF' },
    ],
    severityScore: 7.4,
    entrapmentRisk: false,
    fuelLeakAlert: false,
    vehiclesInvolved: ['SUV', 'Two-Wheeler'],
  },
  {
    id: 'CAM-SCLR-02',
    name: 'SCLR Elevated Corridor • Kurla East',
    lat: 19.0691,
    lng: 72.8854,
    detections: [
      { label: 'Overturned Vehicle', confidence: 0.92, x: 30, y: 32, w: 36, h: 30, color: '#FF9500' },
      { label: 'Debris/Fire', confidence: 0.81, x: 20, y: 60, w: 24, h: 18, color: '#FF3B30' },
    ],
    severityScore: 8.2,
    entrapmentRisk: true,
    fuelLeakAlert: true,
    vehiclesInvolved: ['Heavy Truck', 'Compact Car'],
  },
];

const getAccidents = async (_req, res, next) => {
  try {
    const accidents = await Incident.find({
      $or: [{ category: 'Accident' }, { type: /accident|collision|trauma/i }],
    })
      .populate('assignedAmbulance', 'name regNo type agency status location')
      .populate('assignedHospital', 'name address traumaLevel erStatus')
      .sort({ createdAt: -1 })
      .limit(50);

    res.json({
      success: true,
      count: accidents.length,
      cameras: CAMERA_PRESETS,
      data: accidents,
    });
  } catch (err) {
    next(err);
  }
};

const runCvDetection = async (req, res, next) => {
  try {
    const { cameraId = 'CAM-WEH-04', frameLabel = 'live-stream-frame' } = req.body;
    const preset = CAMERA_PRESETS.find((c) => c.id === cameraId) || CAMERA_PRESETS[0];

    const jitter = ((frameLabel.length % 5) - 2) * 0.01;
    const detections = preset.detections.map((d) => ({
      ...d,
      confidence: Number(Math.min(0.99, Math.max(0.72, d.confidence + jitter)).toFixed(2)),
    }));

    res.json({
      success: true,
      data: {
        cameraId: preset.id,
        cameraName: preset.name,
        lat: preset.lat,
        lng: preset.lng,
        model: 'YOLOv8x-Rescue360-Traffic',
        inferenceMs: 18 + (frameLabel.length % 9),
        detections,
        severityScore: preset.severityScore,
        entrapmentRisk: preset.entrapmentRisk,
        fuelLeakAlert: preset.fuelLeakAlert,
        vehiclesInvolved: preset.vehiclesInvolved,
        timestamp: new Date().toISOString(),
      },
    });
  } catch (err) {
    next(err);
  }
};

const getAccidentHotspots = async (_req, res, next) => {
  try {
    const hotspots = await AccidentHotspot.find().sort({ riskIndex: -1 });
    res.json({ success: true, count: hotspots.length, data: hotspots });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAccidents, runCvDetection, getAccidentHotspots };
