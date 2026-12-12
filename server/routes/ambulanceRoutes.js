const express = require('express');
const router = express.Router();
const {
  getAmbulances,
  createAmbulance,
  updateAmbulance,
  updateVehicleLocation,
  updateVehicleStatus,
  deleteAmbulance,
} = require('../controllers/ambulanceController');
const { protect, optionalAuth, authorize } = require('../middleware/authMiddleware');
const { upload } = require('../middleware/uploadMiddleware');

router.get('/', optionalAuth, getAmbulances);
router.post('/', protect, authorize('admin', 'dispatcher'), upload.single('photo'), createAmbulance);
router.put('/:id', protect, authorize('admin', 'dispatcher'), upload.single('photo'), updateAmbulance);
router.patch('/:id/location', protect, authorize('admin', 'dispatcher', 'responder'), updateVehicleLocation);
router.patch('/:id/status', protect, authorize('admin', 'dispatcher', 'responder'), updateVehicleStatus);
router.delete('/:id', protect, authorize('admin'), deleteAmbulance);

module.exports = router;
