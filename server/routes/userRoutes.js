const express = require('express');
const router = express.Router();
const { getUsers, toggleBanUser, updateUserRole } = require('../controllers/userController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', protect, authorize('admin'), getUsers);
router.patch('/:id/ban', protect, authorize('admin'), toggleBanUser);
router.patch('/:id/role', protect, authorize('admin'), updateUserRole);

module.exports = router;
