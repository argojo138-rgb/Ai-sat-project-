const { calculateRiskForCoords } = require('../services/aiRiskService');
const { findNearestAmbulances, findNearestHospitals } = require('../services/nearestService');
const { generatePredictionsAndDecisions } = require('../services/predictionService');
const { rankSafeLocations } = require('../services/safeLocationService');

const getRiskScore = async (req, res, next) => {
  try {
    const lat = Number(req.query.lat || 19.076);
    const lng = Number(req.query.lng || 72.8777);
    const result = await calculateRiskForCoords(lat, lng);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

const getNearest = async (req, res, next) => {
  try {
    const lat = Number(req.query.lat || 19.076);
    const lng = Number(req.query.lng || 72.8777);
    const type = req.query.type || 'both';
    const injuryType = req.query.injuryType || 'general';

    if (type === 'ambulance') {
      const ambulances = await findNearestAmbulances(lat, lng, injuryType, 3);
      return res.json({ success: true, data: { ambulances } });
    }
    if (type === 'hospital') {
      const hospitals = await findNearestHospitals(lat, lng, injuryType, 3);
      return res.json({ success: true, data: { hospitals } });
    }

    const [ambulances, hospitals] = await Promise.all([
      findNearestAmbulances(lat, lng, injuryType, 3),
      findNearestHospitals(lat, lng, injuryType, 3),
    ]);
    res.json({ success: true, data: { ambulances, hospitals } });
  } catch (err) {
    next(err);
  }
};

const getPredictions = async (_req, res, next) => {
  try {
    const data = await generatePredictionsAndDecisions();
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const getSafeLocations = async (req, res, next) => {
  try {
    const lat = Number(req.query.lat || 19.076);
    const lng = Number(req.query.lng || 72.8777);
    const data = await rankSafeLocations(lat, lng);
    res.json({ success: true, count: data.length, data });
  } catch (err) {
    next(err);
  }
};

module.exports = { getRiskScore, getNearest, getPredictions, getSafeLocations };
