const mongoose = require('mongoose');

const accidentHotspotSchema = new mongoose.Schema(
  {
    clusterId: {
      type: String,
      required: true,
      unique: true,
    },
    corridorName: {
      type: String,
      required: true,
    },
    center: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    radiusMeters: {
      type: Number,
      default: 650,
    },
    accidentCount: {
      type: Number,
      default: 12,
    },
    avgSeverity: {
      type: Number,
      default: 7.4,
    },
    peakWindow: {
      type: String,
      default: '18:00 - 22:30 IST',
    },
    riskIndex: {
      type: Number,
      default: 78,
      min: 0,
      max: 100,
    },
    algorithm: {
      type: String,
      enum: ['DBSCAN', 'K-Means'],
      default: 'DBSCAN',
    },
    primaryCauses: {
      type: [String],
      default: ['Poor visibility', 'Wet pavement', 'Intersection merging'],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('AccidentHotspot', accidentHotspotSchema);
