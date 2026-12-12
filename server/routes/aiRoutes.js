const express = require('express');
const router = express.Router();
const {
  getRiskScore,
  getNearest,
  getPredictions,
  getSafeLocations,
} = require('../controllers/aiController');

router.get('/risk-score', getRiskScore);
router.get('/nearest', getNearest);
router.get('/predict', getPredictions);
router.get('/safe-locations', getSafeLocations);

module.exports = router;
