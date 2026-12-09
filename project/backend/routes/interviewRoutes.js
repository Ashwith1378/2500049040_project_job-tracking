const express = require('express');
const router = express.Router();
const {
  createInterview,
  getInterviews,
  getInterviewById,
  updateInterview,
  deleteInterview,
} = require('../controllers/interviewController');
const { protect } = require('../middleware/authMiddleware');
const {
  validateObjectId,
  validateInterview,
} = require('../middleware/validationMiddleware');

// All interview routes are protected
router.use(protect);

router
  .route('/')
  .post(validateInterview, createInterview)
  .get(getInterviews);

router
  .route('/:id')
  .get(validateObjectId('id'), getInterviewById)
  .put(validateObjectId('id'), updateInterview)
  .delete(validateObjectId('id'), deleteInterview);

module.exports = router;
