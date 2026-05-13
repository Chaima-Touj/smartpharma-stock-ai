const express = require('express');
const router = express.Router();
const { getOverview, getPredictions } = require('../controllers/analyticsController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/overview', getOverview);
router.get('/predictions', getPredictions);

module.exports = router;
