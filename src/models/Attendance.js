const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema(
  {
    lesson: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lesson',
      required: true,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    joinToken: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    clickedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

attendanceSchema.index({ lesson: 1, student: 1 }, { unique: true });

module.exports = mongoose.model('Attendance', attendanceSchema);
