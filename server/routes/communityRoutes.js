const express = require('express');
const router = express.Router();
const {
  getMissingPersons,
  reportMissingPerson,
  updateMissingStatus,
  getVolunteers,
  registerVolunteer,
} = require('../controllers/communityController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/missing-persons', getMissingPersons);
router.post('/missing-persons', reportMissingPerson);
router.patch('/missing-persons/:id', protect, authorize('admin'), updateMissingStatus);
router.get('/volunteers', getVolunteers);
router.post('/volunteers', registerVolunteer);

module.exports = router;
