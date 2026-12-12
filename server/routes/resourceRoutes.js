const express = require('express');
const router = express.Router();
const { getShelters, createShelter, updateShelter } = require('../controllers/resourceController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/shelters', getShelters);
router.post('/shelters', protect, authorize('admin', 'disaster_officer'), createShelter);
router.patch('/shelters/:id', protect, authorize('admin', 'disaster_officer', 'dispatcher'), updateShelter);

module.exports = router;
