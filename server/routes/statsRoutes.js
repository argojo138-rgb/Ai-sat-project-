const express = require('express');
const router = express.Router();
const { getOverview, getPopulationPoints, getAuditLogs } = require('../controllers/statsController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/overview', getOverview);
router.get('/population', getPopulationPoints);
router.get('/audit-logs', protect, authorize('admin'), getAuditLogs);

module.exports = router;
