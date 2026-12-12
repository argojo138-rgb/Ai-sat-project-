const mongoose = require('mongoose');

const missingPersonSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    age: { type: Number, required: true },
    gender: { type: String, default: 'Unspecified' },
    lastSeenLocation: { type: String, required: true },
    lastSeenDate: { type: Date, default: Date.now },
    description: { type: String, default: '' },
    contactPhone: { type: String, required: true },
    status: {
      type: String,
      enum: ['Missing', 'Located', 'Safe'],
      default: 'Missing',
    },
    photo: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('MissingPerson', missingPersonSchema);
