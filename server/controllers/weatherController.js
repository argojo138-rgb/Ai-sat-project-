const { getWeatherByCoords } = require('../services/weatherService');

const getWeather = async (req, res, next) => {
  try {
    const lat = Number(req.query.lat || 19.076);
    const lng = Number(req.query.lng || 72.8777);
    const data = await getWeatherByCoords(lat, lng);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

module.exports = { getWeather };
