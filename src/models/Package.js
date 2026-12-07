const mongoose = require('mongoose');

const packageSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ['individual', 'group'],
      required: true,
    },
    lessonsPerMonth: {
      type: Number,
      required: true,
      min: 1,
    },
    priceEGP: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Package', packageSchema);
