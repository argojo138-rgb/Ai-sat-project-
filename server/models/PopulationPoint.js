const mongoose = require('mongoose');

const populationPointSchema = new mongoose.Schema(
  {
    location: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    density: {
      type: Number,
      required: true,
      min: 0.1,
      max: 1.0,
    },
    count: {
      type: Number,
      default: 1500,
    },
    area: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('PopulationPoint', populationPointSchema);
