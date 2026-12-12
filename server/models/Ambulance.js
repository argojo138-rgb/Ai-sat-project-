const mongoose = require('mongoose');

const ambulanceSchema = new mongoose.Schema(
  {
    photo: {
      type: String,
      default: 'https://images.unsplash.com/photo-1587745416684-47953f16f02f?w=400&q=80',
    },
    name: {
      type: String,
      required: [true, 'Ambulance call-sign/name is required'],
      trim: true,
    },
    regNo: {
      type: String,
      required: [true, 'Registration number is required'],
      unique: true,
      trim: true,
    },
    driver: {
      type: String,
      required: [true, 'Driver name is required'],
      trim: true,
    },
    contact: {
      type: String,
      required: [true, 'Driver contact is required'],
      trim: true,
    },
    type: {
      type: String,
      enum: ['Basic', 'ALS', 'ICU', 'Mobile ICU', 'Ambulance', 'Fire', 'Rescue', 'Police'],
      default: 'ALS',
    },
    agency: {
      type: String,
      enum: ['Medical', 'Fire & Rescue', 'Disaster Rescue', 'Traffic Police'],
      default: 'Medical',
    },
    capacity: {
      type: Number,
      default: 2,
      min: 1,
    },
    status: {
      type: String,
      enum: [
        'Available',
        'On Mission',
        'Offline',
        'Idle',
        'Dispatched',
        'On-Scene',
        'Transporting',
        'At Base',
      ],
      default: 'Available',
    },
    location: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
      area: { type: String, default: 'Sector Alpha' },
    },
    hospital: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hospital',
      default: null,
    },
    fuel: {
      type: Number,
      default: 85,
      min: 0,
      max: 100,
    },
    lastService: {
      type: Date,
      default: Date.now,
    },
    heading: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Ambulance', ambulanceSchema);
