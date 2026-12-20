const express = require('express');
const router = express.Router();
const { getWeeklyStats } = require('../controllers/statsController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/weekly', getWeeklyStats);

module.exports = router;
