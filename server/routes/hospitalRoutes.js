const express = require('express');
const router = express.Router();
const {
  getHospitals,
  getNearbyHospitals,
  createHospital,
  updateHospital,
  updateHospitalCapacity,
  deleteHospital,
} = require('../controllers/hospitalController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { upload } = require('../middleware/uploadMiddleware');

router.get('/', getHospitals);
router.get('/nearby', getNearbyHospitals);
router.post('/', protect, authorize('admin'), upload.single('photo'), createHospital);
router.put('/:id', protect, authorize('admin', 'dispatcher'), upload.single('photo'), updateHospital);
router.patch('/:id/capacity', protect, authorize('admin', 'dispatcher', 'responder'), updateHospitalCapacity);
router.delete('/:id', protect, authorize('admin'), deleteHospital);

module.exports = router;
