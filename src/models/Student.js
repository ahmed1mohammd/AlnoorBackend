const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
      index: true, // Not unique: siblings may share a guardian phone number
    },
    age: {
      type: Number,
      required: true,
      min: 3,
      max: 120,
    },
    country: {
      type: String,
      required: true,
      trim: true,
    },
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Teacher',
      default: null,
    },
    status: {
      type: String,
      enum: ['trial', 'active', 'paused'],
      default: 'trial',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Student', studentSchema);
