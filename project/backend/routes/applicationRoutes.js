const express = require('express');
const router = express.Router();
const {
  createApplication,
  getApplications,
  getApplicationById,
  updateApplication,
  updateApplicationStatus,
  deleteApplication,
} = require('../controllers/applicationController');
const { protect } = require('../middleware/authMiddleware');
const {
  validateObjectId,
  validateApplication,
} = require('../middleware/validationMiddleware');

// All application routes are protected
router.use(protect);

router
  .route('/')
  .post(validateApplication, createApplication)
  .get(getApplications);

router
  .route('/:id')
  .get(validateObjectId('id'), getApplicationById)
  .put(validateObjectId('id'), validateApplication, updateApplication)
  .delete(validateObjectId('id'), deleteApplication);

router.patch('/:id/status', validateObjectId('id'), updateApplicationStatus);

module.exports = router;
