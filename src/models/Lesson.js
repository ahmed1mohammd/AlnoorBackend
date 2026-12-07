const mongoose = require('mongoose');

const lessonSchema = new mongoose.Schema(
  {
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Teacher',
      required: true,
    },
    type: {
      type: String,
      enum: ['individual', 'group'],
      required: true,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      default: null,
    },
    students: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student',
      },
    ],
    scheduledAt: {
      type: Date,
      required: true,
    },
    platform: {
      type: String,
      enum: ['google_meet', 'zoom'],
      required: true,
    },
    meetingLink: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ['scheduled', 'completed', 'cancelled'],
      default: 'scheduled',
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    teacherAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    academyAmount: {
      type: Number,
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Lesson', lessonSchema);
