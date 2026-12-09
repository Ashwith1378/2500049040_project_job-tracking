const mongoose = require('mongoose');

const interviewSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
      index: true,
    },
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application',
      default: null,
      index: true,
    },
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
    },
    jobTitle: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
    },
    interviewDate: {
      type: Date,
      required: [true, 'Interview date is required'],
    },
    interviewTime: {
      type: String,
      default: '',
      trim: true,
    },
    interviewType: {
      type: String,
      enum: {
        values: ['Technical', 'Behavioral', 'On-site', 'Video', 'Phone', 'Take-home', 'Other'],
        message: '{VALUE} is not a valid interview type',
      },
      default: 'Technical',
    },
    round: {
      type: String,
      default: 'Round 1',
      trim: true,
    },
    meetingLink: {
      type: String,
      trim: true,
      default: '',
    },
    notes: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['upcoming', 'completed', 'cancelled'],
      default: 'upcoming',
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (doc, ret) => {
        ret.id = ret._id.toString();
        ret.date = ret.interviewDate ? ret.interviewDate.toISOString().split('T')[0] : '';
        ret.time = ret.interviewTime;
        ret.type = ret.interviewType;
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

// Virtual aliases: date -> interviewDate, time -> interviewTime, type -> interviewType
interviewSchema.virtual('date')
  .get(function () {
    return this.interviewDate;
  })
  .set(function (val) {
    this.interviewDate = val;
  });

interviewSchema.virtual('time')
  .get(function () {
    return this.interviewTime;
  })
  .set(function (val) {
    this.interviewTime = val;
  });

interviewSchema.virtual('type')
  .get(function () {
    return this.interviewType;
  })
  .set(function (val) {
    this.interviewType = val;
  });

// Index for upcoming interview queries
interviewSchema.index({ userId: 1, interviewDate: 1, status: 1 });

const Interview = mongoose.model('Interview', interviewSchema);

module.exports = Interview;
