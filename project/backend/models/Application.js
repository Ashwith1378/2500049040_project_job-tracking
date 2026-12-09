const mongoose = require('mongoose');

const STATUS_VALUES = [
  'Saved',
  'Applied',
  'In Review',
  'Interview',
  'Offer',
  'Rejected',
  'Withdrawn',
];

// Helper to normalize status values regardless of case
const normalizeStatus = (val) => {
  if (!val) return 'Applied';
  const clean = val.trim().toLowerCase();
  switch (clean) {
    case 'saved':
      return 'Saved';
    case 'applied':
      return 'Applied';
    case 'in review':
    case 'review':
      return 'In Review';
    case 'interview':
      return 'Interview';
    case 'offer':
      return 'Offer';
    case 'rejected':
      return 'Rejected';
    case 'withdrawn':
      return 'Withdrawn';
    default:
      return val;
  }
};

const applicationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
      index: true,
    },
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
    },
    jobTitle: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
    },
    jobUrl: {
      type: String,
      trim: true,
      default: '',
    },
    location: {
      type: String,
      trim: true,
      default: '',
    },
    workMode: {
      type: String,
      enum: {
        values: ['Remote', 'Hybrid', 'On-site'],
        message: '{VALUE} is not a valid work mode',
      },
      default: 'Remote',
    },
    employmentType: {
      type: String,
      enum: {
        values: ['Full-time', 'Part-time', 'Internship', 'Contract'],
        message: '{VALUE} is not a valid employment type',
      },
      default: 'Full-time',
    },
    salary: {
      type: String,
      trim: true,
      default: '',
    },
    applicationDate: {
      type: Date,
      default: Date.now,
      required: [true, 'Application date is required'],
    },
    status: {
      type: String,
      enum: {
        values: STATUS_VALUES,
        message: '{VALUE} is not a valid status',
      },
      set: normalizeStatus,
      default: 'Applied',
      index: true,
    },
    recruiterName: {
      type: String,
      trim: true,
      default: '',
    },
    recruiterEmail: {
      type: String,
      trim: true,
      default: '',
      match: [
        /^(?:[^\s@]+@[^\s@]+\.[^\s@]+)?$/,
        'Please enter a valid recruiter email address',
      ],
    },
    notes: {
      type: String,
      default: '',
    },
    followUpDate: {
      type: Date,
      default: null,
    },
    interviewDate: {
      type: Date,
      default: null,
    },
    source: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (doc, ret) => {
        ret.id = ret._id.toString();
        ret.company = ret.companyName; // Alias for frontend compatibility
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
    toObject: {
      virtuals: true,
    },
  }
);

// Virtual alias: company <-> companyName
applicationSchema.virtual('company')
  .get(function () {
    return this.companyName;
  })
  .set(function (val) {
    this.companyName = val;
  });

// Compound indexes for user queries
applicationSchema.index({ userId: 1, status: 1 });
applicationSchema.index({ userId: 1, applicationDate: -1 });
applicationSchema.index({ userId: 1, companyName: 1 });

const Application = mongoose.model('Application', applicationSchema);

module.exports = Application;
