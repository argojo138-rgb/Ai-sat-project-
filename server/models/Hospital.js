const mongoose = require('mongoose');

const hospitalSchema = new mongoose.Schema(
  {
    photo: {
      type: String,
      default: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=400&q=80',
    },
    name: {
      type: String,
      required: [true, 'Hospital name is required'],
      trim: true,
    },
    address: {
      type: String,
      required: [true, 'Address is required'],
      trim: true,
    },
    location: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    beds: {
      total: { type: Number, default: 200 },
      available: { type: Number, default: 45 },
      icu: { type: Number, default: 20 },
      ventilators: { type: Number, default: 12 },
    },
    oxygen: {
      type: Number,
      default: 150,
    },
    bloodBank: {
      status: {
        type: String,
        enum: ['Adequate', 'Low', 'Critical'],
        default: 'Adequate',
      },
      units: {
        'O+': { type: Number, default: 40 },
        'O-': { type: Number, default: 15 },
        'A+': { type: Number, default: 35 },
        'A-': { type: Number, default: 10 },
        'B+': { type: Number, default: 38 },
        'B-': { type: Number, default: 12 },
        'AB+': { type: Number, default: 18 },
        'AB-': { type: Number, default: 8 },
      },
    },
    specialties: {
      type: [String],
      default: ['Trauma', 'Emergency Care', 'Cardiology'],
    },
    contact: {
      type: String,
      required: [true, 'Contact is required'],
      trim: true,
    },
    traumaLevel: {
      type: String,
      enum: ['Level I', 'Level II', 'Level III'],
      default: 'Level I',
    },
    erStatus: {
      type: String,
      enum: ['Normal', 'Surge', 'Critical', 'Diverting'],
      default: 'Normal',
    },
    status: {
      type: String,
      enum: ['Open', 'Full', 'Emergency Only'],
      default: 'Open',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Hospital', hospitalSchema);
