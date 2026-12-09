const Application = require('../models/Application');
const Interview = require('../models/Interview');
const Reminder = require('../models/Reminder');
const { successResponse } = require('../utils/responseHandler');

/**
 * @desc    Get dashboard statistics, upcoming items, and recent applications
 * @route   GET /api/dashboard/stats
 * @access  Private
 */
const getDashboardStats = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // 1. Status aggregation counts
    const statusCounts = await Application.aggregate([
      { $match: { userId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    const counts = {
      total: 0,
      saved: 0,
      applied: 0,
      review: 0,
      interview: 0,
      offer: 0,
      rejected: 0,
      withdrawn: 0,
    };

    statusCounts.forEach((item) => {
      const statusKey = (item._id || '').toLowerCase();
      counts.total += item.count;

      if (statusKey === 'saved') counts.saved = item.count;
      else if (statusKey === 'applied') counts.applied = item.count;
      else if (statusKey === 'in review' || statusKey === 'review') counts.review = item.count;
      else if (statusKey === 'interview') counts.interview = item.count;
      else if (statusKey === 'offer') counts.offer = item.count;
      else if (statusKey === 'rejected') counts.rejected = item.count;
      else if (statusKey === 'withdrawn') counts.withdrawn = item.count;
    });

    // 2. Fetch recent 5 applications
    const recentApplications = await Application.find({ userId })
      .sort({ createdAt: -1 })
      .limit(5);

    // 3. Fetch upcoming interviews
    const upcomingInterviews = await Interview.find({
      userId,
      interviewDate: { $gte: today },
      status: { $ne: 'completed' },
    })
      .sort({ interviewDate: 1 })
      .limit(5);

    // 4. Fetch pending/upcoming follow-up reminders
    const upcomingReminders = await Reminder.find({
      userId,
      completed: false,
    })
      .sort({ reminderDate: 1 })
      .limit(5);

    // 5. Monthly statistics (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);
    sixMonthsAgo.setHours(0, 0, 0, 0);

    const monthlyAggregation = await Application.aggregate([
      {
        $match: {
          userId,
          applicationDate: { $gte: sixMonthsAgo },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: '$applicationDate' },
            month: { $month: '$applicationDate' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const byMonth = {};

    // Populate past 6 months with 0 by default
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const name = monthNames[d.getMonth()];
      byMonth[name] = 0;
    }

    monthlyAggregation.forEach((item) => {
      const name = monthNames[item._id.month - 1];
      byMonth[name] = item.count;
    });

    // 6. Conversion rates
    const totalInterviewsReceived = counts.interview + counts.offer;
    const appToInterviewRate = counts.total > 0
      ? Math.round((totalInterviewsReceived / counts.total) * 100)
      : 0;

    const interviewToOfferRate = totalInterviewsReceived > 0
      ? Math.round((counts.offer / totalInterviewsReceived) * 100)
      : 0;

    const statsData = {
      total: counts.total,
      saved: counts.saved,
      applied: counts.applied,
      review: counts.review,
      interview: counts.interview,
      offer: counts.offer,
      rejected: counts.rejected,
      withdrawn: counts.withdrawn,
      appToInterview: appToInterviewRate,
      interviewToOffer: interviewToOfferRate,
      recentApplications: recentApplications.map((app) => app.toJSON()),
      upcomingInterviewsList: upcomingInterviews.map((iv) => iv.toJSON()),
      upcomingReminders: upcomingReminders.map((r) => r.toJSON()),
      monthlyStats: byMonth,
      byStatus: {
        applied: counts.applied,
        review: counts.review,
        interview: counts.interview,
        offer: counts.offer,
        rejected: counts.rejected,
        saved: counts.saved,
      },
    };

    return successResponse(res, 200, 'Dashboard statistics retrieved', statsData);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get detailed analytics and conversion data
 * @route   GET /api/analytics/data
 * @access  Private
 */
const getAnalyticsData = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const statusCounts = await Application.aggregate([
      { $match: { userId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    const counts = {
      total: 0,
      saved: 0,
      applied: 0,
      review: 0,
      interview: 0,
      offer: 0,
      rejected: 0,
    };

    statusCounts.forEach((item) => {
      const statusKey = (item._id || '').toLowerCase();
      counts.total += item.count;

      if (statusKey === 'saved') counts.saved = item.count;
      else if (statusKey === 'applied') counts.applied = item.count;
      else if (statusKey === 'in review' || statusKey === 'review') counts.review = item.count;
      else if (statusKey === 'interview') counts.interview = item.count;
      else if (statusKey === 'offer') counts.offer = item.count;
      else if (statusKey === 'rejected') counts.rejected = item.count;
    });

    const interviewsReceived = counts.interview + counts.offer;
    const appToInterview = counts.total > 0 ? Math.round((interviewsReceived / counts.total) * 100) : 0;
    const interviewToOffer = interviewsReceived > 0 ? Math.round((counts.offer / interviewsReceived) * 100) : 0;

    // Last 6 months breakdown
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);
    sixMonthsAgo.setHours(0, 0, 0, 0);

    const monthlyAggregation = await Application.aggregate([
      {
        $match: {
          userId,
          applicationDate: { $gte: sixMonthsAgo },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: '$applicationDate' },
            month: { $month: '$applicationDate' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const byMonth = {};

    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const name = monthNames[d.getMonth()];
      byMonth[name] = 0;
    }

    monthlyAggregation.forEach((item) => {
      const name = monthNames[item._id.month - 1];
      byMonth[name] = item.count;
    });

    const analyticsData = {
      total: counts.total,
      interviewsReceived,
      offers: counts.offer,
      rejections: counts.rejected,
      appToInterview,
      interviewToOffer,
      byStatus: {
        applied: counts.applied,
        review: counts.review,
        interview: counts.interview,
        offer: counts.offer,
        rejected: counts.rejected,
        saved: counts.saved,
      },
      byMonth,
    };

    return successResponse(res, 200, 'Analytics data retrieved', analyticsData);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
  getAnalyticsData,
};
