const express = require('express');
const router = express.Router();
const {
  getAccidents,
  runCvDetection,
  getAccidentHotspots,
} = require('../controllers/accidentController');
const { optionalAuth } = require('../middleware/authMiddleware');

router.get('/', optionalAuth, getAccidents);
router.post('/detect', optionalAuth, runCvDetection);
router.get('/hotspots', getAccidentHotspots);

module.exports = router;
