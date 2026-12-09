const Application = require('../models/Application');
const Interview = require('../models/Interview');
const Reminder = require('../models/Reminder');
const { successResponse, errorResponse } = require('../utils/responseHandler');

/**
 * @desc    Create new job application
 * @route   POST /api/applications
 * @access  Private
 */
const createApplication = async (req, res, next) => {
  try {
    const {
      companyName,
      company,
      jobTitle,
      jobUrl,
      location,
      workMode,
      employmentType,
      salary,
      applicationDate,
      status,
      recruiterName,
      recruiterEmail,
      notes,
      followUpDate,
      interviewDate,
      source,
    } = req.body;

    const application = await Application.create({
      userId: req.user._id,
      companyName: (companyName || company || '').trim(),
      jobTitle: (jobTitle || '').trim(),
      jobUrl: (jobUrl || '').trim(),
      location: (location || '').trim(),
      workMode: workMode || 'Remote',
      employmentType: employmentType || 'Full-time',
      salary: (salary || '').trim(),
      applicationDate: applicationDate ? new Date(applicationDate) : new Date(),
      status: status || 'Applied',
      recruiterName: (recruiterName || '').trim(),
      recruiterEmail: (recruiterEmail || '').trim(),
      notes: notes || '',
      followUpDate: followUpDate ? new Date(followUpDate) : null,
      interviewDate: interviewDate ? new Date(interviewDate) : null,
      source: (source || '').trim(),
    });

    return successResponse(res, 201, 'Application created successfully', application.toJSON());
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all applications for current user with search, filter, sort, and pagination
 * @route   GET /api/applications
 * @access  Private
 */
const getApplications = async (req, res, next) => {
  try {
    const {
      search,
      status,
      startDate,
      endDate,
      sort = 'createdAt:desc',
      page = 1,
      limit = 10,
    } = req.query;

    const query = { userId: req.user._id };

    // Search filter across company, title, and location
    if (search && search.trim()) {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$or = [
        { companyName: searchRegex },
        { jobTitle: searchRegex },
        { location: searchRegex },
      ];
    }

    // Status filter
    if (status && status !== 'all') {
      const clean = status.trim().toLowerCase();
      const statusMap = {
        saved: 'Saved',
        applied: 'Applied',
        review: 'In Review',
        'in review': 'In Review',
        interview: 'Interview',
        offer: 'Offer',
        rejected: 'Rejected',
        withdrawn: 'Withdrawn',
      };
      query.status = statusMap[clean] || status;
    }

    // Date range filter
    if (startDate || endDate) {
      query.applicationDate = {};
      if (startDate) {
        query.applicationDate.$gte = new Date(startDate);
      }
      if (endDate) {
        query.applicationDate.$lte = new Date(endDate);
      }
    }

    // Sorting
    let sortOptions = { createdAt: -1 };
    if (sort) {
      const [field, order] = sort.split(':');
      const sortDirection = order === 'asc' ? 1 : -1;

      if (field === 'company') {
        sortOptions = { companyName: sortDirection };
      } else if (field === 'jobTitle' || field === 'applicationDate' || field === 'createdAt' || field === 'status') {
        sortOptions = { [field]: sortDirection };
      }
    }

    // Pagination
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    const [total, applications] = await Promise.all([
      Application.countDocuments(query),
      Application.find(query)
        .sort(sortOptions)
        .skip(skip)
        .limit(limitNum),
    ]);

    const totalPages = Math.ceil(total / limitNum) || 1;

    return successResponse(res, 200, 'Applications retrieved successfully', {
      applications: applications.map((app) => app.toJSON()),
      total,
      page: pageNum,
      pages: totalPages,
      limit: limitNum,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single application by ID
 * @route   GET /api/applications/:id
 * @access  Private
 */
const getApplicationById = async (req, res, next) => {
  try {
    const application = await Application.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!application) {
      return errorResponse(res, 404, 'Application not found');
    }

    return successResponse(res, 200, 'Application details retrieved', application.toJSON());
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update application
 * @route   PUT /api/applications/:id
 * @access  Private
 */
const updateApplication = async (req, res, next) => {
  try {
    const application = await Application.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!application) {
      return errorResponse(res, 404, 'Application not found');
    }

    const {
      companyName,
      company,
      jobTitle,
      jobUrl,
      location,
      workMode,
      employmentType,
      salary,
      applicationDate,
      status,
      recruiterName,
      recruiterEmail,
      notes,
      followUpDate,
      interviewDate,
      source,
    } = req.body;

    if (companyName || company) application.companyName = (companyName || company).trim();
    if (jobTitle !== undefined) application.jobTitle = jobTitle.trim();
    if (jobUrl !== undefined) application.jobUrl = jobUrl.trim();
    if (location !== undefined) application.location = location.trim();
    if (workMode !== undefined) application.workMode = workMode;
    if (employmentType !== undefined) application.employmentType = employmentType;
    if (salary !== undefined) application.salary = salary.trim();
    if (applicationDate !== undefined) application.applicationDate = new Date(applicationDate);
    if (status !== undefined) application.status = status;
    if (recruiterName !== undefined) application.recruiterName = recruiterName.trim();
    if (recruiterEmail !== undefined) application.recruiterEmail = recruiterEmail.trim();
    if (notes !== undefined) application.notes = notes;
    if (followUpDate !== undefined) application.followUpDate = followUpDate ? new Date(followUpDate) : null;
    if (interviewDate !== undefined) application.interviewDate = interviewDate ? new Date(interviewDate) : null;
    if (source !== undefined) application.source = source.trim();

    const updated = await application.save();

    return successResponse(res, 200, 'Application updated successfully', updated.toJSON());
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update application status only
 * @route   PATCH /api/applications/:id/status
 * @access  Private
 */
const updateApplicationStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!status) {
      return errorResponse(res, 400, 'Status is required');
    }

    const application = await Application.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!application) {
      return errorResponse(res, 404, 'Application not found');
    }

    application.status = status;
    const updated = await application.save();

    return successResponse(res, 200, 'Application status updated successfully', updated.toJSON());
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete application and linked interviews/reminders
 * @route   DELETE /api/applications/:id
 * @access  Private
 */
const deleteApplication = async (req, res, next) => {
  try {
    const application = await Application.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!application) {
      return errorResponse(res, 404, 'Application not found');
    }

    // Cascade delete linked interviews and reminders
    await Promise.all([
      Application.deleteOne({ _id: req.params.id }),
      Interview.deleteMany({ applicationId: req.params.id, userId: req.user._id }),
      Reminder.deleteMany({ applicationId: req.params.id, userId: req.user._id }),
    ]);

    return successResponse(res, 200, 'Application and related items deleted successfully', {
      id: req.params.id,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createApplication,
  getApplications,
  getApplicationById,
  updateApplication,
  updateApplicationStatus,
  deleteApplication,
};
