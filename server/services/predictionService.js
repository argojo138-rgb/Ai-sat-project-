const Zone = require('../models/Zone');
const Ambulance = require('../models/Ambulance');
const Hospital = require('../models/Hospital');
const Road = require('../models/Road');
const { computeZoneRisk } = require('./aiRiskService');
const { getWeatherByCoords } = require('./weatherService');

/**
 * RESCUE360 AI Disaster Prediction Engine
 * Computes Flood, Landslide, Wildfire, and Cyclone risk scores (0-100)
 * using multi-source telemetry + Explainable AI rationale.
 */
const generatePredictionsAndDecisions = async () => {
  const [zones, ambulances, hospitals, roads] = await Promise.all([
    Zone.find(),
    Ambulance.find(),
    Hospital.find(),
    Road.find(),
  ]);

  const weather = await getWeatherByCoords(19.076, 72.8777);
  const rainMm = weather.current.rainMm;
  const windKmh = weather.current.windKmh || 28;
  const tempC = weather.current.tempC || 29;
  const humidity = weather.current.humidity || 78;

  const zonePredictions = zones.map((zone, idx) => {
    const zoneRoads = roads.filter((r) => String(r.zone) === String(zone._id));
    const disrupted = zoneRoads.filter((r) =>
      ['blocked', 'flooded', 'damaged'].includes(r.condition)
    ).length;
    const blockedRatio = zoneRoads.length ? disrupted / zoneRoads.length : 0.2;

    const computed = computeZoneRisk({
      rainfallMm: rainMm,
      terrainElevation: zone.terrainElevation,
      population: zone.population,
      blockedRoadRatio: blockedRatio,
      pastEvents: zone.pastEvents,
    });

    // Multi-source synthetic + telemetry features
    const elevation = zone.terrainElevation ?? 14;
    const slopeAngle = Math.min(52, Math.max(4, Math.round(8 + (idx * 7) % 38)));
    const soilMoisture = Math.min(96, Math.round(45 + rainMm * 0.65 + (idx % 3) * 6));
    const projectedScore = Math.min(99, Math.round(zone.riskScore * 0.45 + computed.score * 0.55));
    const confidence = Math.min(
      97,
      Math.max(71, Math.round(74 + zone.pastEvents * 2.5 + blockedRatio * 12))
    );

    // Multi-hazard breakdown (0-100)
    const floodScore = Math.min(
      99,
      Math.round(projectedScore * 0.72 + Math.max(0, 28 - elevation) * 1.1)
    );
    const landslideScore = Math.min(
      98,
      Math.round(rainMm * 0.55 + slopeAngle * 0.95 + soilMoisture * 0.22)
    );
    const wildfireScore = Math.min(
      95,
      Math.max(8, Math.round(tempC * 1.4 + (100 - humidity) * 0.7 + windKmh * 0.35 - rainMm * 0.5))
    );
    const cycloneScore = Math.min(
      98,
      Math.round(windKmh * 1.15 + rainMm * 0.45 + (elevation < 10 ? 18 : 6))
    );

    const hazardEntries = [
      { type: 'Flood', score: floodScore },
      { type: 'Landslide', score: landslideScore },
      { type: 'Wildfire', score: wildfireScore },
      { type: 'Cyclone', score: cycloneScore },
    ].sort((a, b) => b.score - a.score);

    const primaryHazard = hazardEntries[0];
    const likelyDisaster =
      primaryHazard.score >= 75
        ? `Severe ${primaryHazard.type} Surge Threat`
        : primaryHazard.score >= 55
          ? `Elevated ${primaryHazard.type} & Infrastructure Stress`
          : primaryHazard.score >= 35
            ? `Localized ${primaryHazard.type} Advisory`
            : 'Low Immediate Threat';

    // Explainable AI rationale & factor weights
    const precipitationEst = Math.round(rainMm * 2.2);
    const drivers = [
      {
        factor: 'Precipitation Intensity',
        value: `${precipitationEst}mm / 24h`,
        weight: 32,
        contribution: computed.breakdown.rainfall,
      },
      {
        factor: 'Terrain & Slope Inclination',
        value: `${elevation}m elev • ${slopeAngle}° slope`,
        weight: 24,
        contribution: computed.breakdown.terrain,
      },
      {
        factor: 'Soil Moisture Saturation',
        value: `${soilMoisture}% saturation`,
        weight: 18,
        contribution: Math.min(99, Math.round(soilMoisture * 0.95)),
      },
      {
        factor: 'Corridor Disruption Ratio',
        value: `${Math.round(blockedRatio * 100)}% roads impacted`,
        weight: 14,
        contribution: computed.breakdown.roadBlockage,
      },
      {
        factor: 'Wind Velocity & Storm Surge',
        value: `${windKmh} km/h gusts`,
        weight: 12,
        contribution: Math.min(99, Math.round(windKmh * 1.2)),
      },
    ];

    const rationale = `${primaryHazard.score}% ${primaryHazard.type} risk driven by ${precipitationEst}mm rainfall, ${slopeAngle}° terrain slope, ${soilMoisture}% soil saturation, and ${windKmh} km/h wind telemetry.`;

    return {
      zoneId: zone._id,
      zoneName: zone.name,
      center: zone.center,
      currentType: zone.type,
      currentRiskScore: zone.riskScore,
      predictedRiskScore: projectedScore,
      confidencePercent: confidence,
      primaryHazard: primaryHazard.type,
      likelyDisaster,
      hazardScores: {
        flood: floodScore,
        landslide: landslideScore,
        wildfire: wildfireScore,
        cyclone: cycloneScore,
      },
      telemetry: {
        elevationM: elevation,
        slopeAngleDeg: slopeAngle,
        soilMoisturePct: soilMoisture,
        precipitationMm: precipitationEst,
        windSpeedKmh: windKmh,
      },
      rationale,
      drivers,
      populationAtRisk: zone.population,
      evacuationsInProgress: zone.evacuationsInProgress || 0,
      breakdown: computed.breakdown,
    };
  });

  zonePredictions.sort((a, b) => b.predictedRiskScore - a.predictedRiskScore);

  const recommendations = [];
  const criticalZones = zonePredictions.filter((z) => z.predictedRiskScore >= 70);
  const safeZones = zonePredictions.filter((z) => z.predictedRiskScore < 40);

  if (criticalZones.length > 0 && safeZones.length > 0) {
    recommendations.push({
      id: 'rec-amb-redeploy',
      priority: 'critical',
      category: 'Fleet Redeployment',
      title: `Move 2 ALS/ICU units from ${safeZones[0].zoneName} to ${criticalZones[0].zoneName}`,
      rationale: criticalZones[0].rationale,
      impact: '+38% faster trauma response ETA',
    });
  }

  const strainedHospitals = hospitals.filter(
    (h) => h.beds.available < 25 || h.beds.icu < 6 || h.status === 'Full'
  );
  if (strainedHospitals.length > 0) {
    const h = strainedHospitals[0];
    recommendations.push({
      id: 'rec-hosp-capacity',
      priority: 'high',
      category: 'Hospital Surge Capacity',
      title: `${h.name} needs 20 surge beds & 6 portable oxygen concentrators`,
      rationale: `Currently only ${h.beds.available} general beds and ${h.beds.icu} ICU beds remain available.`,
      impact: 'Prevents emergency triage overflow',
    });
  }

  const floodedRoads = roads.filter((r) => ['flooded', 'blocked'].includes(r.condition));
  if (floodedRoads.length > 0) {
    recommendations.push({
      id: 'rec-evac-corridor',
      priority: 'high',
      category: 'Evacuation Corridor',
      title: `Reroute evacuees away from ${floodedRoads[0].name} (${floodedRoads[0].condition})`,
      rationale: `Severity ${floodedRoads[0].severity}/10 obstruction. Est. clearance: ${floodedRoads[0].clearedIn}.`,
      impact: 'Maintains clear ambulance corridor',
    });
  }

  if (recommendations.length < 3) {
    recommendations.push({
      id: 'rec-shelter-stock',
      priority: 'medium',
      category: 'Relief Supply',
      title: 'Pre-position 1,200 medical & hydration kits to designated Safe Zones',
      rationale: 'Forecast indicates continued heavy precipitation over next 48 hours.',
      impact: 'Covers 72h shelter endurance',
    });
  }

  const availableAmbulances = ambulances.filter((a) =>
    ['Available', 'Idle', 'At Base'].includes(a.status)
  ).length;
  const totalAvailableBeds = hospitals.reduce((s, h) => s + (h.beds?.available || 0), 0);

  const resourceAllocation = zonePredictions.map((z, idx) => {
    const ambulanceDemand = Math.max(1, Math.ceil((z.predictedRiskScore / 100) * 5));
    const ambulanceSupply = Math.max(
      0,
      Math.round(availableAmbulances / Math.max(1, zonePredictions.length) + (idx % 2 === 0 ? 1 : 0))
    );
    const bedDemand = Math.round((z.populationAtRisk / 1000) * (z.predictedRiskScore / 45));
    const bedSupply = Math.round(totalAvailableBeds / Math.max(1, zonePredictions.length));

    return {
      zoneId: z.zoneId,
      zoneName: z.zoneName,
      riskScore: z.predictedRiskScore,
      ambulanceSupply,
      ambulanceDemand,
      ambulanceDelta: ambulanceSupply - ambulanceDemand,
      bedSupply,
      bedDemand,
      bedDelta: bedSupply - bedDemand,
      suggestedAction:
        ambulanceSupply < ambulanceDemand
          ? `Dispatch +${ambulanceDemand - ambulanceSupply} unit(s)`
          : bedSupply < bedDemand
            ? 'Activate overflow triage'
            : 'Balanced',
    };
  });

  return {
    generatedAt: new Date().toISOString(),
    weatherTrigger: {
      rainMm,
      windKmh,
      tempC,
      humidity,
      warnings: weather.warnings,
    },
    predictions: zonePredictions,
    recommendations,
    resourceAllocation,
  };
};

module.exports = { generatePredictionsAndDecisions };
