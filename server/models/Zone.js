const mongoose = require('mongoose');

const zoneSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Zone name is required'],
      trim: true,
    },
    type: {
      type: String,
      enum: ['critical', 'high', 'warning', 'safe'],
      default: 'warning',
    },
    // Array of [lat, lng] coordinate pairs forming a polygon
    polygon: {
      type: [[Number]],
      required: true,
    },
    center: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    population: {
      type: Number,
      default: 25000,
    },
    riskScore: {
      type: Number,
      default: 50,
      min: 0,
      max: 100,
    },
    terrainElevation: {
      type: Number,
      default: 12,
    },
    pastEvents: {
      type: Number,
      default: 2,
    },
    evacuationsInProgress: {
      type: Number,
      default: 0,
    },
    resources: {
      shelters: { type: Number, default: 2 },
      foodPacks: { type: Number, default: 500 },
      medicalKits: { type: Number, default: 100 },
      waterLiters: { type: Number, default: 4000 },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Zone', zoneSchema);
