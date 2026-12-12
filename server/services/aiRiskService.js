const Zone = require('../models/Zone');
const Road = require('../models/Road');
const PopulationPoint = require('../models/PopulationPoint');
const { haversineDistance } = require('../utils/haversine');
const { getWeatherByCoords } = require('./weatherService');

/**
 * Heuristic Disaster Risk Engine:
 * risk = f(rainfall, terrainElevation, populationDensity, roadBlockage, pastEvents)
 */
const computeZoneRisk = ({
  rainfallMm = 20,
  terrainElevation = 15,
  population = 20000,
  blockedRoadRatio = 0.2,
  pastEvents = 1,
}) => {
  // Normalize each factor to 0..100
  const rainFactor = Math.min(100, (rainfallMm / 65) * 100);
  // Lower elevation -> higher flood risk
  const terrainFactor = Math.max(0, Math.min(100, ((35 - terrainElevation) / 35) * 100));
  const popFactor = Math.min(100, (population / 120000) * 100);
  const roadFactor = Math.min(100, blockedRoadRatio * 100);
  const historyFactor = Math.min(100, (pastEvents / 8) * 100);

  const score = Math.round(
    rainFactor * 0.3 +
      terrainFactor * 0.2 +
      popFactor * 0.2 +
      roadFactor * 0.18 +
      historyFactor * 0.12
  );

  const boundedScore = Math.max(5, Math.min(99, score));
  const level =
    boundedScore >= 78
      ? 'critical'
      : boundedScore >= 58
        ? 'high'
        : boundedScore >= 35
          ? 'warning'
          : 'safe';

  return {
    score: boundedScore,
    level,
    breakdown: {
      rainfall: Math.round(rainFactor),
      terrain: Math.round(terrainFactor),
      populationDensity: Math.round(popFactor),
      roadBlockage: Math.round(roadFactor),
      historicalEvents: Math.round(historyFactor),
    },
  };
};

const calculateRiskForCoords = async (lat, lng) => {
  const [zones, roads, popPoints, weather] = await Promise.all([
    Zone.find(),
    Road.find(),
    PopulationPoint.find(),
    getWeatherByCoords(lat, lng),
  ]);

  // Find closest zone
  let nearestZone = null;
  let minDist = Infinity;
  for (const z of zones) {
    const d = haversineDistance(lat, lng, z.center.lat, z.center.lng);
    if (d < minDist) {
      minDist = d;
      nearestZone = z;
    }
  }

  // Nearby road disruption ratio within 6km
  const nearbyRoads = roads.filter((r) => {
    const mid = r.coordinates[Math.floor(r.coordinates.length / 2)] || [lat, lng];
    return haversineDistance(lat, lng, mid[0], mid[1]) <= 6;
  });
  const disrupted = nearbyRoads.filter((r) =>
    ['blocked', 'flooded', 'damaged'].includes(r.condition)
  ).length;
  const blockedRoadRatio = nearbyRoads.length ? disrupted / nearbyRoads.length : 0.15;

  // Nearby population estimate within 5km
  const nearbyPop = popPoints
    .filter((p) => haversineDistance(lat, lng, p.location.lat, p.location.lng) <= 5)
    .reduce((sum, p) => sum + (p.count || 0), 0);

  const risk = computeZoneRisk({
    rainfallMm: weather.current.rainMm,
    terrainElevation: nearestZone?.terrainElevation ?? 14,
    population: Math.max(nearbyPop, nearestZone?.population ?? 25000),
    blockedRoadRatio,
    pastEvents: nearestZone?.pastEvents ?? 2,
  });

  return {
    coordinates: { lat: Number(lat), lng: Number(lng) },
    nearestZone: nearestZone ? { id: nearestZone._id, name: nearestZone.name, distanceKm: minDist } : null,
    weatherSummary: {
      rainMm: weather.current.rainMm,
      windKmh: weather.current.windKmh,
      condition: weather.current.condition,
    },
    ...risk,
  };
};

module.exports = { computeZoneRisk, calculateRiskForCoords };
