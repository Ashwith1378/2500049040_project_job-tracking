const mongoose = require('mongoose');

const reminderSchema = new mongoose.Schema(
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
      trim: true,
      default: '',
    },
    jobTitle: {
      type: String,
      trim: true,
      default: '',
    },
    reminderDate: {
      type: Date,
      required: [true, 'Reminder date is required'],
    },
    title: {
      type: String,
      required: [true, 'Reminder title is required'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    completed: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (doc, ret) => {
        ret.id = ret._id.toString();
        ret.date = ret.reminderDate ? ret.reminderDate.toISOString().split('T')[0] : '';
        ret.notes = ret.description;
        // Calculate dynamic status if not completed
        if (ret.completed) {
          ret.status = 'completed';
        } else {
          const today = new Date().toISOString().split('T')[0];
          ret.status = ret.date < today ? 'overdue' : 'upcoming';
        }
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

// Virtual aliases: date -> reminderDate, notes -> description
reminderSchema.virtual('date')
  .get(function () {
    return this.reminderDate;
  })
  .set(function (val) {
    this.reminderDate = val;
  });

reminderSchema.virtual('notes')
  .get(function () {
    return this.description;
  })
  .set(function (val) {
    this.description = val;
  });

// Index for user reminder queries
reminderSchema.index({ userId: 1, reminderDate: 1, completed: 1 });

const Reminder = mongoose.model('Reminder', reminderSchema);

module.exports = Reminder;
