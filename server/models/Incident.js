const crypto = require('crypto');
const mongoose = require('mongoose');

const incidentSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      enum: ['SOS', 'Accident', 'Flood', 'Landslide', 'Fire', 'RoadClosure', 'Trauma', 'Medical'],
      default: 'SOS',
    },
    severity: {
      type: String,
      enum: ['critical', 'high', 'medium', 'low', 'Critical', 'High', 'Moderate', 'Low'],
      default: 'high',
    },
    location: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
      address: { type: String, default: '' },
    },
    injuries: {
      type: Number,
      default: 1,
    },
    description: {
      type: String,
      default: '',
    },
    mediaUrl: {
      type: String,
      default: '',
    },
    trackingCode: {
      type: String,
      unique: true,
      index: true,
    },
    qrToken: {
      type: String,
      default: '',
    },
    // Road Accident Intelligence fields
    vehiclesInvolved: {
      type: [String],
      default: [],
    },
    collisionSeverity: {
      type: Number,
      min: 0,
      max: 10,
      default: 0,
    },
    entrapment: {
      type: Boolean,
      default: false,
    },
    fuelLeak: {
      type: Boolean,
      default: false,
    },
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    reporterContact: {
      type: String,
      default: '',
    },
    assignedAmbulance: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Ambulance',
      default: null,
    },
    assignedHospital: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hospital',
      default: null,
    },
    status: {
      type: String,
      enum: ['Pending', 'Dispatched', 'En Route', 'On-Scene', 'Transporting', 'Resolved'],
      default: 'Pending',
    },
    timeline: [
      {
        status: String,
        note: String,
        timestamp: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

incidentSchema.pre('validate', function (next) {
  if (!this.trackingCode) {
    const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
    this.trackingCode = `R360-${suffix}`;
  }
  if (!this.qrToken) {
    this.qrToken = crypto
      .createHash('sha256')
      .update(`${this.trackingCode}:${Date.now()}`)
      .digest('hex')
      .slice(0, 24)
      .toUpperCase();
  }
  if (!this.category && this.type) {
    const lower = this.type.toLowerCase();
    if (lower === 'sos') this.category = 'SOS';
    else if (lower.includes('accident') || lower.includes('collision')) this.category = 'Accident';
    else if (lower.includes('flood')) this.category = 'Flood';
    else if (lower.includes('landslide')) this.category = 'Landslide';
    else if (lower.includes('fire') || lower.includes('burn')) this.category = 'Fire';
    else if (lower.includes('road')) this.category = 'RoadClosure';
    else this.category = 'Medical';
  }
  if (!this.timeline || this.timeline.length === 0) {
    this.timeline = [
      {
        status: this.status || 'Pending',
        note: 'Emergency telemetry received and logged by RESCUE360 Command',
        timestamp: new Date(),
      },
    ];
  }
  next();
});

module.exports = mongoose.model('Incident', incidentSchema);
