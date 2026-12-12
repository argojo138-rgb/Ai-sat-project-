const Ambulance = require('../models/Ambulance');
const Hospital = require('../models/Hospital');
const Zone = require('../models/Zone');
const Road = require('../models/Road');
const Alert = require('../models/Alert');
const PopulationPoint = require('../models/PopulationPoint');
const Incident = require('../models/Incident');
const AuditLog = require('../models/AuditLog');

const getOverview = async (_req, res, next) => {
  try {
    const [ambulances, hospitals, zones, roads, alerts, incidents] = await Promise.all([
      Ambulance.find(),
      Hospital.find(),
      Zone.find(),
      Road.find(),
      Alert.find({ active: true }),
      Incident.find(),
    ]);

    const availableAmbulances = ambulances.filter((a) => a.status === 'Available').length;
    const onMissionAmbulances = ambulances.filter((a) => a.status === 'On Mission').length;
    const totalBeds = hospitals.reduce((s, h) => s + (h.beds?.total || 0), 0);
    const availableBeds = hospitals.reduce((s, h) => s + (h.beds?.available || 0), 0);
    const icuBeds = hospitals.reduce((s, h) => s + (h.beds?.icu || 0), 0);
    const highRiskZones = zones.filter((z) => ['critical', 'high'].includes(z.type)).length;
    const evacuationsInProgress = zones.reduce((s, z) => s + (z.evacuationsInProgress || 0), 0);
    const disruptedRoads = roads.filter((r) =>
      ['blocked', 'flooded', 'damaged'].includes(r.condition)
    ).length;

    const avgRiskScore = zones.length
      ? Math.round(zones.reduce((s, z) => s + z.riskScore, 0) / zones.length)
      : 0;

    res.json({
      success: true,
      data: {
        kpis: {
          totalAmbulances: ambulances.length,
          availableAmbulances,
          onMissionAmbulances,
          totalHospitals: hospitals.length,
          totalBeds,
          availableBeds,
          icuBeds,
          activeAlerts: alerts.length,
          highRiskZones,
          totalZones: zones.length,
          evacuationsInProgress,
          disruptedRoads,
          totalRoads: roads.length,
          openIncidents: incidents.filter((i) => i.status !== 'Resolved').length,
          avgRiskScore,
        },
        zoneRiskSeries: zones.map((z) => ({
          name: z.name.replace(' Zone', ''),
          riskScore: z.riskScore,
          population: z.population,
          type: z.type,
        })),
        ambulanceStatusBreakdown: [
          { name: 'Available', value: availableAmbulances },
          { name: 'On Mission', value: onMissionAmbulances },
          {
            name: 'Offline',
            value: ambulances.filter((a) => a.status === 'Offline').length,
          },
        ],
        roadConditionBreakdown: [
          { name: 'Clear', count: roads.filter((r) => r.condition === 'clear').length },
          { name: 'Traffic Heavy', count: roads.filter((r) => r.condition === 'traffic-heavy').length },
          { name: 'Damaged', count: roads.filter((r) => r.condition === 'damaged').length },
          { name: 'Flooded', count: roads.filter((r) => r.condition === 'flooded').length },
          { name: 'Blocked', count: roads.filter((r) => r.condition === 'blocked').length },
        ],
      },
    });
  } catch (err) {
    next(err);
  }
};

const getPopulationPoints = async (_req, res, next) => {
  try {
    const points = await PopulationPoint.find();
    res.json({ success: true, count: points.length, data: points });
  } catch (err) {
    next(err);
  }
};

const getAuditLogs = async (_req, res, next) => {
  try {
    const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(100);
    res.json({ success: true, count: logs.length, data: logs });
  } catch (err) {
    next(err);
  }
};

module.exports = { getOverview, getPopulationPoints, getAuditLogs };
