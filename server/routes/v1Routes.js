const express = require('express');
const router = express.Router();

const authRoutes = require('./authRoutes');
const ambulanceRoutes = require('./ambulanceRoutes');
const hospitalRoutes = require('./hospitalRoutes');
const zoneRoutes = require('./zoneRoutes');
const roadRoutes = require('./roadRoutes');
const alertRoutes = require('./alertRoutes');
const satelliteRoutes = require('./satelliteRoutes');
const aiRoutes = require('./aiRoutes');
const evacuationRoutes = require('./evacuationRoutes');
const incidentRoutes = require('./incidentRoutes');
const weatherRoutes = require('./weatherRoutes');
const statsRoutes = require('./statsRoutes');
const userRoutes = require('./userRoutes');
const communityRoutes = require('./communityRoutes');
const accidentRoutes = require('./accidentRoutes');
const resourceRoutes = require('./resourceRoutes');

const { getOverview } = require('../controllers/statsController');
const { getAlerts, broadcastAlert } = require('../controllers/alertController');
const { getPredictions } = require('../controllers/aiController');
const { getRoads, createRoad } = require('../controllers/roadController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Standard resource routers under /api/v1
router.use('/auth', authRoutes);
router.use('/ambulances', ambulanceRoutes);
router.use('/vehicles', ambulanceRoutes);
router.use('/hospitals', hospitalRoutes);
router.use('/zones', zoneRoutes);
router.use('/roads', roadRoutes);
router.use('/alerts', alertRoutes);
router.use('/satellite', satelliteRoutes);
router.use('/ai', aiRoutes);
router.use('/evacuation', evacuationRoutes);
router.use('/incidents', incidentRoutes);
router.use('/weather', weatherRoutes);
router.use('/stats', statsRoutes);
router.use('/users', userRoutes);
router.use('/community', communityRoutes);
router.use('/accidents', accidentRoutes);
router.use('/resources', resourceRoutes);

// RESCUE360 Explicit /api/v1 Contract Aliases
router.get('/dashboard/stats', getOverview);
router.get('/dashboard/alerts', getAlerts);
router.get('/disasters/predict', getPredictions);
router.post('/disasters/alerts', protect, authorize('admin', 'dispatcher', 'disaster_officer'), broadcastAlert);
router.get('/roads/conditions', getRoads);
router.post('/roads/closures', protect, authorize('admin', 'dispatcher', 'disaster_officer'), createRoad);
router.get('/analytics/metrics', getOverview);
router.get('/analytics/exports/pdf', async (_req, res, next) => {
  try {
    const data = await require('../services/predictionService').generatePredictionsAndDecisions();
    res.json({
      success: true,
      reportTitle: 'RESCUE360 Tactical Intelligence & Sitrep Export',
      generatedAt: new Date().toISOString(),
      data,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
