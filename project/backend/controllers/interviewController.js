const Interview = require('../models/Interview');
const Application = require('../models/Application');
const { successResponse, errorResponse } = require('../utils/responseHandler');

/**
 * @desc    Create new interview
 * @route   POST /api/interviews
 * @access  Private
 */
const createInterview = async (req, res, next) => {
  try {
    const {
      applicationId,
      company,
      jobTitle,
      interviewDate,
      date,
      interviewTime,
      time,
      interviewType,
      type,
      round,
      meetingLink,
      notes,
      status,
    } = req.body;

    const resolvedDate = interviewDate || date;
    const resolvedTime = interviewTime || time || '';
    const resolvedType = interviewType || type || 'Technical';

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

    const interview = await Interview.create({
      userId: req.user._id,
      applicationId: applicationId || null,
      company: (resolvedCompany || '').trim(),
      jobTitle: (resolvedJobTitle || '').trim(),
      interviewDate: new Date(resolvedDate),
      interviewTime: resolvedTime.trim(),
      interviewType: resolvedType,
      round: (round || 'Round 1').trim(),
      meetingLink: (meetingLink || '').trim(),
      notes: notes || '',
      status: status || 'upcoming',
    });

    return successResponse(res, 201, 'Interview created successfully', interview.toJSON());
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all interviews for current user
 * @route   GET /api/interviews
 * @access  Private
 */
const getInterviews = async (req, res, next) => {
  try {
    const { tab, applicationId } = req.query;
    const query = { userId: req.user._id };

    if (applicationId) {
      query.applicationId = applicationId;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (tab === 'upcoming') {
      query.interviewDate = { $gte: today };
      query.status = { $ne: 'completed' };
    } else if (tab === 'past') {
      query.$or = [
        { interviewDate: { $lt: today } },
        { status: 'completed' },
      ];
    }

    const interviews = await Interview.find(query).sort({ interviewDate: 1 });

    return successResponse(
      res,
      200,
      'Interviews retrieved successfully',
      interviews.map((iv) => iv.toJSON())
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single interview by ID
 * @route   GET /api/interviews/:id
 * @access  Private
 */
const getInterviewById = async (req, res, next) => {
  try {
    const interview = await Interview.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!interview) {
      return errorResponse(res, 404, 'Interview not found');
    }

    return successResponse(res, 200, 'Interview retrieved successfully', interview.toJSON());
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update interview
 * @route   PUT /api/interviews/:id
 * @access  Private
 */
const updateInterview = async (req, res, next) => {
  try {
    const interview = await Interview.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!interview) {
      return errorResponse(res, 404, 'Interview not found');
    }

    const {
      company,
      jobTitle,
      interviewDate,
      date,
      interviewTime,
      time,
      interviewType,
      type,
      round,
      meetingLink,
      notes,
      status,
      applicationId,
    } = req.body;

    if (company !== undefined) interview.company = company.trim();
    if (jobTitle !== undefined) interview.jobTitle = jobTitle.trim();
    if (interviewDate || date) interview.interviewDate = new Date(interviewDate || date);
    if (interviewTime !== undefined || time !== undefined) interview.interviewTime = (interviewTime || time || '').trim();
    if (interviewType || type) interview.interviewType = interviewType || type;
    if (round !== undefined) interview.round = round.trim();
    if (meetingLink !== undefined) interview.meetingLink = meetingLink.trim();
    if (notes !== undefined) interview.notes = notes;
    if (status !== undefined) interview.status = status;
    if (applicationId !== undefined) interview.applicationId = applicationId;

    const updated = await interview.save();

    return successResponse(res, 200, 'Interview updated successfully', updated.toJSON());
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete interview
 * @route   DELETE /api/interviews/:id
 * @access  Private
 */
const deleteInterview = async (req, res, next) => {
  try {
    const interview = await Interview.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!interview) {
      return errorResponse(res, 404, 'Interview not found');
    }

    return successResponse(res, 200, 'Interview deleted successfully', { id: req.params.id });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createInterview,
  getInterviews,
  getInterviewById,
  updateInterview,
  deleteInterview,
};
