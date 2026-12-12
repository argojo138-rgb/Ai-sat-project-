const mongoose = require('mongoose');

const ambulanceAssignmentSchema = new mongoose.Schema(
  {
    ambulance: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Ambulance',
      required: true,
    },
    incident: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Incident',
      required: true,
    },
    hospital: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hospital',
      default: null,
    },
    status: {
      type: String,
      enum: ['Assigned', 'En Route', 'At Scene', 'Transporting', 'Completed'],
      default: 'Assigned',
    },
    startedAt: {
      type: Date,
      default: Date.now,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('AmbulanceAssignment', ambulanceAssignmentSchema);
