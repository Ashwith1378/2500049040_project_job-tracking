const mongoose = require('mongoose');
const { errorResponse } = require('../utils/responseHandler');

/**
 * Validate MongoDB ObjectId in request params
 */
const validateObjectId = (paramName = 'id') => {
  return (req, res, next) => {
    const id = req.params[paramName];
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return errorResponse(res, 400, `Invalid ${paramName} identifier format`);
    }
    next();
  };
};

/**
 * Validate user registration payload
 */
const validateRegister = (req, res, next) => {
  const { name, email, password } = req.body;
  const errors = {};

  if (!name || typeof name !== 'string' || !name.trim()) {
    errors.name = 'Name is required';
  } else if (name.trim().length < 2) {
    errors.name = 'Name must be at least 2 characters';
  }

  if (!email || typeof email !== 'string' || !email.trim()) {
    errors.email = 'Email is required';
  } else {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      errors.email = 'Please provide a valid email address';
    }
  }

  if (!password || typeof password !== 'string') {
    errors.password = 'Password is required';
  } else if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters';
  }

  if (Object.keys(errors).length > 0) {
    return errorResponse(res, 400, 'Validation failed', errors);
  }

  next();
};

/**
 * Validate user login payload
 */
const validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  const errors = {};

  if (!email || typeof email !== 'string' || !email.trim()) {
    errors.email = 'Email is required';
  }

  if (!password || typeof password !== 'string') {
    errors.password = 'Password is required';
  }

  if (Object.keys(errors).length > 0) {
    return errorResponse(res, 400, 'Validation failed', errors);
  }

  next();
};

/**
 * Validate job application payload
 */
const validateApplication = (req, res, next) => {
  const { companyName, company, jobTitle, applicationDate } = req.body;
  const errors = {};

  const resolvedCompany = companyName || company;
  if (!resolvedCompany || typeof resolvedCompany !== 'string' || !resolvedCompany.trim()) {
    errors.companyName = 'Company name is required';
  }

  if (!jobTitle || typeof jobTitle !== 'string' || !jobTitle.trim()) {
    errors.jobTitle = 'Job title is required';
  }

  if (applicationDate) {
    const d = new Date(applicationDate);
    if (isNaN(d.getTime())) {
      errors.applicationDate = 'Application date must be a valid date format';
    }
  }

  if (Object.keys(errors).length > 0) {
    return errorResponse(res, 400, 'Validation failed', errors);
  }

  next();
};

/**
 * Validate interview payload
 */
const validateInterview = (req, res, next) => {
  const { company, jobTitle, interviewDate, date } = req.body;
  const errors = {};

  if (!company || typeof company !== 'string' || !company.trim()) {
    errors.company = 'Company is required';
  }

  if (!jobTitle || typeof jobTitle !== 'string' || !jobTitle.trim()) {
    errors.jobTitle = 'Job title is required';
  }

  const resolvedDate = interviewDate || date;
  if (!resolvedDate) {
    errors.interviewDate = 'Interview date is required';
  } else {
    const d = new Date(resolvedDate);
    if (isNaN(d.getTime())) {
      errors.interviewDate = 'Interview date must be a valid date format';
    }
  }

  if (Object.keys(errors).length > 0) {
    return errorResponse(res, 400, 'Validation failed', errors);
  }

  next();
};

/**
 * Validate reminder payload
 */
const validateReminder = (req, res, next) => {
  const { title, reminderDate, date } = req.body;
  const errors = {};

  if (!title || typeof title !== 'string' || !title.trim()) {
    errors.title = 'Reminder title is required';
  }

  const resolvedDate = reminderDate || date;
  if (!resolvedDate) {
    errors.reminderDate = 'Reminder date is required';
  } else {
    const d = new Date(resolvedDate);
    if (isNaN(d.getTime())) {
      errors.reminderDate = 'Reminder date must be a valid date format';
    }
  }

  if (Object.keys(errors).length > 0) {
    return errorResponse(res, 400, 'Validation failed', errors);
  }

  next();
};

module.exports = {
  validateObjectId,
  validateRegister,
  validateLogin,
  validateApplication,
  validateInterview,
  validateReminder,
};
