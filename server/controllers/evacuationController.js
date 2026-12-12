const { getEvacuationRoute } = require('../services/evacuationService');

const getRoute = async (req, res, next) => {
  try {
    const { from, to } = req.query;
    if (!from || !to) {
      return res.status(400).json({
        success: false,
        message: 'Provide from=lat,lng and to=lat,lng query params',
      });
    }
    const [fromLat, fromLng] = from.split(',').map(Number);
    const [toLat, toLng] = to.split(',').map(Number);

    if ([fromLat, fromLng, toLat, toLng].some(Number.isNaN)) {
      return res.status(400).json({ success: false, message: 'Invalid coordinate format' });
    }

    const route = await getEvacuationRoute(fromLat, fromLng, toLat, toLng);
    res.json({ success: true, data: route });
  } catch (err) {
    next(err);
  }
};

module.exports = { getRoute };
