const express = require('express');
const router = express.Router();
const {
  createReminder,
  getReminders,
  getReminderById,
  updateReminder,
  markReminderComplete,
  deleteReminder,
} = require('../controllers/reminderController');
const { protect } = require('../middleware/authMiddleware');
const {
  validateObjectId,
  validateReminder,
} = require('../middleware/validationMiddleware');

// All reminder routes are protected
router.use(protect);

router
  .route('/')
  .post(validateReminder, createReminder)
  .get(getReminders);

router
  .route('/:id')
  .get(validateObjectId('id'), getReminderById)
  .put(validateObjectId('id'), updateReminder)
  .delete(validateObjectId('id'), deleteReminder);

router.patch('/:id/complete', validateObjectId('id'), markReminderComplete);

module.exports = router;
