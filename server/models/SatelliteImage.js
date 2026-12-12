const mongoose = require('mongoose');

const satelliteImageSchema = new mongoose.Schema(
  {
    imageUrl: {
      type: String,
      required: true,
    },
    beforeImageUrl: {
      type: String,
      default: '',
    },
    afterImageUrl: {
      type: String,
      default: '',
    },
    region: {
      type: String,
      required: [true, 'Region name is required'],
      trim: true,
    },
    analysisType: {
      type: String,
      enum: ['Flood', 'Wildfire', 'Infrastructure', 'Multi-Spectral'],
      default: 'Multi-Spectral',
    },
    coordinates: {
      lat: { type: Number, default: 19.076 },
      lng: { type: Number, default: 72.8777 },
      bounds: {
        type: [[Number]],
        default: [
          [19.04, 72.83],
          [19.12, 72.93],
        ],
      },
    },
    sensorMetadata: {
      satelliteId: { type: String, default: 'SENTINEL-2A' },
      sensor: { type: String, enum: ['SAR', 'Sentinel-2', 'Landsat-9', 'Optical'], default: 'Sentinel-2' },
      cloudCoverPct: { type: Number, default: 8.4 },
      resolutionM: { type: Number, default: 10 },
      capturedAt: { type: Date, default: Date.now },
    },
    analysis: {
      floodPercent: { type: Number, default: 0 },
      damagePercent: { type: Number, default: 0 },
      affectedAreaKm2: { type: Number, default: 0 },
      affectedAreaHa: { type: Number, default: 0 },
      ndwi: { type: Number, default: 0.42 },
      dnbr: { type: Number, default: 0.18 },
      confidence: { type: Number, default: 91 },
      severity: { type: String, default: 'Moderate' },
      infrastructureIntegrity: {
        bridgeScore: { type: Number, default: 78 },
        roadScore: { type: Number, default: 65 },
        damScore: { type: Number, default: 88 },
        status: { type: String, default: 'Degraded' },
      },
      bboxes: [
        {
          label: String,
          confidence: Number,
          x: Number,
          y: Number,
          w: Number,
          h: Number,
          latLngBounds: [[Number]],
        },
      ],
      summary: String,
      engine: { type: String, default: 'rescue360-eo-vision-v3' },
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SatelliteImage', satelliteImageSchema);
