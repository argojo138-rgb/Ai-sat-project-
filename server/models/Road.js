const mongoose = require('mongoose');

const roadSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Road name is required'],
      trim: true,
    },
    // Array of [lat, lng] points along the road
    coordinates: {
      type: [[Number]],
      required: true,
    },
    condition: {
      type: String,
      enum: ['blocked', 'flooded', 'damaged', 'traffic-heavy', 'clear'],
      default: 'clear',
    },
    severity: {
      type: Number,
      default: 1,
      min: 1,
      max: 10,
    },
    clearedIn: {
      type: String,
      default: 'Operational',
    },
    reason: {
      type: String,
      default: '',
    },
    alternateRoute: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['Open', 'Restricted', 'Closed'],
      default: 'Open',
    },
    zone: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Zone',
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Road', roadSchema);
