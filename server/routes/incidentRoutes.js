const express = require('express');
const router = express.Router();
const {
  getIncidents,
  getIncidentByTrackingCode,
  createIncident,
  assignIncident,
  updateIncidentStatus,
} = require('../controllers/incidentController');
const { protect, optionalAuth, authorize } = require('../middleware/authMiddleware');

router.get('/', protect, authorize('admin', 'dispatcher', 'disaster_officer', 'responder'), getIncidents);
router.get('/track/:trackingCode', getIncidentByTrackingCode);
router.post('/', optionalAuth, createIncident);
router.patch('/:id/assign', protect, authorize('admin', 'dispatcher', 'disaster_officer'), assignIncident);
router.patch('/:id/status', protect, authorize('admin', 'dispatcher', 'disaster_officer', 'responder'), updateIncidentStatus);

module.exports = router;
