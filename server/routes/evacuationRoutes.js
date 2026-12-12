const express = require('express');
const router = express.Router();
const { getRoute } = require('../controllers/evacuationController');

router.get('/route', getRoute);

module.exports = router;
