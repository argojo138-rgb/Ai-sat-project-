const express = require('express');
const router = express.Router();
const {
  getAlerts,
  createAlert,
  broadcastAlert,
  deleteAlert,
} = require('../controllers/alertController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', getAlerts);
router.post('/', protect, authorize('admin'), createAlert);
router.post('/broadcast', protect, authorize('admin'), broadcastAlert);
router.delete('/:id', protect, authorize('admin'), deleteAlert);

module.exports = router;
