const mongoose = require('mongoose');

const volunteerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    skills: { type: [String], default: ['First Aid'] },
    zone: { type: String, default: 'Sector Alpha' },
    availability: { type: String, default: 'Immediate' },
    status: {
      type: String,
      enum: ['Active', 'Deployed', 'Standby'],
      default: 'Active',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Volunteer', volunteerSchema);
