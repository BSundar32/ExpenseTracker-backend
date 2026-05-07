const express = require('express');
const router = express.Router();
const { getMonthlySummary, getLast6MonthsTrend } = require('../controllers/summaryController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.get('/monthly', getMonthlySummary);
router.get('/trend', getLast6MonthsTrend);

module.exports = router;
