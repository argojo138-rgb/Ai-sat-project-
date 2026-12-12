const mongoose = require('mongoose');

const shelterResourceSchema = new mongoose.Schema(
  {
    shelterId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    zoneName: {
      type: String,
      default: 'Central Sector',
    },
    location: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
      address: { type: String, default: '' },
    },
    foodPacks: {
      type: Number,
      default: 500,
      min: 0,
    },
    waterLiters: {
      type: Number,
      default: 3500,
      min: 0,
    },
    medicalKits: {
      type: Number,
      default: 120,
      min: 0,
    },
    availableBeds: {
      type: Number,
      default: 80,
      min: 0,
    },
    totalBeds: {
      type: Number,
      default: 150,
      min: 1,
    },
    status: {
      type: String,
      enum: ['Operational', 'Near Capacity', 'Full', 'Standby'],
      default: 'Operational',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ShelterResource', shelterResourceSchema);
