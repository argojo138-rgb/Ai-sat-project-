const express = require('express');
const router = express.Router();
const {
  getSatelliteImages,
  uploadSatelliteImage,
  analyzeSatellitePayload,
} = require('../controllers/satelliteController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { upload } = require('../middleware/uploadMiddleware');

router.get('/', getSatelliteImages);
router.get('/records', getSatelliteImages);
router.post(
  '/upload',
  protect,
  authorize('admin', 'disaster_officer', 'dispatcher'),
  upload.single('image'),
  uploadSatelliteImage
);
router.post(
  '/analyze',
  protect,
  authorize('admin', 'disaster_officer', 'dispatcher'),
  upload.single('image'),
  analyzeSatellitePayload
);

module.exports = router;
