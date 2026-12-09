const Reminder = require('../models/Reminder');
const Application = require('../models/Application');
const { successResponse, errorResponse } = require('../utils/responseHandler');

/**
 * @desc    Create new follow-up reminder
 * @route   POST /api/reminders
 * @access  Private
 */
const createReminder = async (req, res, next) => {
  try {
    const {
      applicationId,
      company,
      jobTitle,
      reminderDate,
      date,
      title,
      description,
      notes,
    } = req.body;

    const resolvedDate = reminderDate || date;
    const resolvedNotes = description || notes || '';

    let resolvedCompany = company;
    let resolvedJobTitle = jobTitle;

    // If applicationId provided, verify ownership and auto-populate company/jobTitle if missing
    if (applicationId) {
      const app = await Application.findOne({ _id: applicationId, userId: req.user._id });
      if (app) {
        if (!resolvedCompany) resolvedCompany = app.companyName;
        if (!resolvedJobTitle) resolvedJobTitle = app.jobTitle;
      }
    }

    const reminder = await Reminder.create({
      userId: req.user._id,
      applicationId: applicationId || null,
      company: (resolvedCompany || '').trim(),
      jobTitle: (resolvedJobTitle || '').trim(),
      reminderDate: new Date(resolvedDate),
      title: (title || '').trim(),
      description: resolvedNotes,
      completed: false,
    });

    return successResponse(res, 201, 'Reminder created successfully', reminder.toJSON());
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all reminders for current user
 * @route   GET /api/reminders
 * @access  Private
 */
const getReminders = async (req, res, next) => {
  try {
    const { tab, applicationId } = req.query;
    const query = { userId: req.user._id };

    if (applicationId) {
      query.applicationId = applicationId;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (tab === 'upcoming') {
      query.completed = false;
      query.reminderDate = { $gte: today };
    } else if (tab === 'overdue') {
      query.completed = false;
      query.reminderDate = { $lt: today };
    } else if (tab === 'completed') {
      query.completed = true;
    }

    const reminders = await Reminder.find(query).sort({ reminderDate: 1 });

    return successResponse(
      res,
      200,
      'Reminders retrieved successfully',
      reminders.map((r) => r.toJSON())
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single reminder by ID
 * @route   GET /api/reminders/:id
 * @access  Private
 */
const getReminderById = async (req, res, next) => {
  try {
    const reminder = await Reminder.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!reminder) {
      return errorResponse(res, 404, 'Reminder not found');
    }

    return successResponse(res, 200, 'Reminder retrieved successfully', reminder.toJSON());
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update reminder
 * @route   PUT /api/reminders/:id
 * @access  Private
 */
const updateReminder = async (req, res, next) => {
  try {
    const reminder = await Reminder.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!reminder) {
      return errorResponse(res, 404, 'Reminder not found');
    }

    const {
      company,
      jobTitle,
      reminderDate,
      date,
      title,
      description,
      notes,
      completed,
      applicationId,
    } = req.body;

    if (company !== undefined) reminder.company = company.trim();
    if (jobTitle !== undefined) reminder.jobTitle = jobTitle.trim();
    if (reminderDate || date) reminder.reminderDate = new Date(reminderDate || date);
    if (title !== undefined) reminder.title = title.trim();
    if (description !== undefined || notes !== undefined) reminder.description = (description !== undefined ? description : notes);
    if (completed !== undefined) reminder.completed = completed;
    if (applicationId !== undefined) reminder.applicationId = applicationId;

    const updated = await reminder.save();

    return successResponse(res, 200, 'Reminder updated successfully', updated.toJSON());
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Toggle or mark reminder as completed
 * @route   PATCH /api/reminders/:id/complete
 * @access  Private
 */
const markReminderComplete = async (req, res, next) => {
  try {
    const reminder = await Reminder.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!reminder) {
      return errorResponse(res, 404, 'Reminder not found');
    }

    reminder.completed = true;
    const updated = await reminder.save();

    return successResponse(res, 200, 'Reminder marked as completed', updated.toJSON());
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete reminder
 * @route   DELETE /api/reminders/:id
 * @access  Private
 */
const deleteReminder = async (req, res, next) => {
  try {
    const reminder = await Reminder.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!reminder) {
      return errorResponse(res, 404, 'Reminder not found');
    }

    return successResponse(res, 200, 'Reminder deleted successfully', { id: req.params.id });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createReminder,
  getReminders,
  getReminderById,
  updateReminder,
  markReminderComplete,
  deleteReminder,
};
