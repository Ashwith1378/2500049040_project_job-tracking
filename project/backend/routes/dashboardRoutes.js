const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getAnalyticsData,
} = require('../controllers/dashboardController');
const { protect } = require('../middleware/authMiddleware');

// All dashboard routes are protected
router.use(protect);

router.get('/stats', getDashboardStats);
router.get('/analytics', getAnalyticsData);

module.exports = router;
