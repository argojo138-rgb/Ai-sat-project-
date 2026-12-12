const Zone = require('../models/Zone');
const Hospital = require('../models/Hospital');
const Road = require('../models/Road');
const { haversineDistance } = require('../utils/haversine');

/**
 * Rank safe zones by low disaster risk, road accessibility,
 * shelter capacity, and proximity to open hospitals.
 */
const rankSafeLocations = async (userLat = 19.076, userLng = 72.8777) => {
  const [zones, hospitals, roads] = await Promise.all([
    Zone.find(),
    Hospital.find({ status: { $ne: 'Full' } }),
    Road.find(),
  ]);

  const candidates = zones
    .filter((z) => z.type === 'safe' || z.riskScore < 45)
    .map((zone) => {
      const distKm = haversineDistance(userLat, userLng, zone.center.lat, zone.center.lng);

      // Nearby clear roads boost accessibility
      const nearbyRoads = roads.filter((r) => {
        const pt = r.coordinates[0] || [zone.center.lat, zone.center.lng];
        return haversineDistance(zone.center.lat, zone.center.lng, pt[0], pt[1]) <= 6;
      });
      const clearRoads = nearbyRoads.filter((r) => r.condition === 'clear').length;
      const roadAccessScore = nearbyRoads.length
        ? Math.round((clearRoads / nearbyRoads.length) * 100)
        : 80;

      // Nearby hospitals within 8km
      const nearbyHospitals = hospitals.filter(
        (h) => haversineDistance(zone.center.lat, zone.center.lng, h.location.lat, h.location.lng) <= 8
      );
      const resourceScore = Math.min(
        100,
        (zone.resources?.shelters || 1) * 18 + nearbyHospitals.length * 15
      );
      const safetyScore = Math.max(0, 100 - zone.riskScore);
      const popScore = Math.max(10, 100 - Math.round((zone.population / 90000) * 100));

      const overallScore = Math.round(
        safetyScore * 0.4 + roadAccessScore * 0.25 + resourceScore * 0.2 + popScore * 0.15
      );

      return {
        _id: zone._id,
        name: zone.name,
        type: zone.type,
        center: zone.center,
        polygon: zone.polygon,
        riskScore: zone.riskScore,
        population: zone.population,
        resources: zone.resources,
        distanceKm: distKm,
        roadAccessScore,
        nearbyHospitalCount: nearbyHospitals.length,
        safetyRankScore: overallScore,
      };
    })
    .sort((a, b) => b.safetyRankScore - a.safetyRankScore);

  return candidates;
};

module.exports = { rankSafeLocations };
