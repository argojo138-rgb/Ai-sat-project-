const express = require('express');
const router = express.Router();
const { getRoads, createRoad, updateRoad, deleteRoad } = require('../controllers/roadController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', getRoads);
router.post('/', protect, authorize('admin'), createRoad);
router.put('/:id', protect, authorize('admin'), updateRoad);
router.delete('/:id', protect, authorize('admin'), deleteRoad);

module.exports = router;
