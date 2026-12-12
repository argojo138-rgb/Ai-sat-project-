require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Hospital = require('../models/Hospital');
const Ambulance = require('../models/Ambulance');
const Zone = require('../models/Zone');
const Road = require('../models/Road');
const Alert = require('../models/Alert');
const SatelliteImage = require('../models/SatelliteImage');
const Incident = require('../models/Incident');
const PopulationPoint = require('../models/PopulationPoint');
const AuditLog = require('../models/AuditLog');
const MissingPerson = require('../models/MissingPerson');
const Volunteer = require('../models/Volunteer');
const ShelterResource = require('../models/ShelterResource');
const AccidentHotspot = require('../models/AccidentHotspot');
const logger = require('../utils/logger');

const seedData = async () => {
  await connectDB();

  logger.info('Clearing existing RESCUE360 collections...');
  await Promise.all([
    User.deleteMany({}),
    Hospital.deleteMany({}),
    Ambulance.deleteMany({}),
    Zone.deleteMany({}),
    Road.deleteMany({}),
    Alert.deleteMany({}),
    SatelliteImage.deleteMany({}),
    Incident.deleteMany({}),
    PopulationPoint.deleteMany({}),
    AuditLog.deleteMany({}),
    MissingPerson.deleteMany({}),
    Volunteer.deleteMany({}),
    ShelterResource.deleteMany({}),
    AccidentHotspot.deleteMany({}),
  ]);

  // 1. Users
  const adminUser = await User.create({
    name: 'Commander Vikram Rao',
    email: 'admin@aegis.gov',
    password: 'Password@123',
    role: 'admin',
    phone: '+91-98200-11001',
    location: { lat: 19.076, lng: 72.8777, area: 'Central Command HQ' },
    verified: true,
  });

  const publicUser = await User.create({
    name: 'Ananya Sharma',
    email: 'citizen@aegis.org',
    password: 'Password@123',
    role: 'public',
    phone: '+91-98200-22002',
    location: { lat: 19.0596, lng: 72.8295, area: 'Bandra West' },
    verified: true,
  });

  await User.create([
    {
      name: 'Dispatcher Kavya Iyer',
      email: 'dispatcher@rescue360.gov',
      password: 'Password@123',
      role: 'dispatcher',
      phone: '+91-98200-33003',
      location: { lat: 19.076, lng: 72.8777, area: 'Central Dispatch Hub' },
      verified: true,
    },
    {
      name: 'Disaster Officer Arjun Nair',
      email: 'officer@rescue360.gov',
      password: 'Password@123',
      role: 'disaster_officer',
      phone: '+91-98200-44004',
      location: { lat: 19.119, lng: 72.909, area: 'Powai Geo-Command' },
      verified: true,
    },
  ]);

  // 2. 10 Hospitals
  const hospitalPhotos = [
    'https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?w=500&q=80',
    'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=500&q=80',
    'https://images.unsplash.com/photo-1538108149393-fbbd81895907?w=500&q=80',
    'https://images.unsplash.com/photo-1586773860418-d37222d8fce3?w=500&q=80',
  ];

  const hospitalsSeed = [
    {
      name: 'KEM Emergency Trauma Center',
      address: 'Acharya Donde Marg, Parel, Mumbai',
      location: { lat: 19.0022, lng: 72.842 },
      beds: { total: 420, available: 58, icu: 18, ventilators: 14 },
      oxygen: 310,
      bloodBank: {
        status: 'Adequate',
        units: { 'O+': 54, 'O-': 18, 'A+': 42, 'A-': 14, 'B+': 48, 'B-': 16, 'AB+': 22, 'AB-': 9 },
      },
      specialties: ['Trauma', 'Neurosurgery', 'Emergency Care', 'Burns'],
      contact: '+91-22-2410-7000',
      status: 'Open',
      photo: hospitalPhotos[0],
    },
    {
      name: 'Lilavati Critical Care Hospital',
      address: 'A-791, Bandra Reclamation, Bandra West',
      location: { lat: 19.0509, lng: 72.8295 },
      beds: { total: 310, available: 34, icu: 12, ventilators: 10 },
      oxygen: 240,
      bloodBank: {
        status: 'Adequate',
        units: { 'O+': 40, 'O-': 12, 'A+': 32, 'A-': 10, 'B+': 35, 'B-': 11, 'AB+': 15, 'AB-': 6 },
      },
      specialties: ['Cardiology', 'Trauma', 'ICU Surge', 'Pulmonology'],
      contact: '+91-22-2675-1000',
      status: 'Open',
      photo: hospitalPhotos[1],
    },
    {
      name: 'Kokilaben Disaster Medical Hub',
      address: 'Rao Saheb Achutrao Patwardhan Marg, Andheri West',
      location: { lat: 19.131, lng: 72.825 },
      beds: { total: 480, available: 82, icu: 26, ventilators: 20 },
      oxygen: 410,
      bloodBank: {
        status: 'Adequate',
        units: { 'O+': 68, 'O-': 24, 'A+': 51, 'A-': 18, 'B+': 58, 'B-': 19, 'AB+': 25, 'AB-': 11 },
      },
      specialties: ['Trauma', 'Orthopedics', 'Cardiology', 'Pediatrics'],
      contact: '+91-22-4269-6969',
      status: 'Open',
      photo: hospitalPhotos[2],
    },
    {
      name: 'Sion Municipal Field Hospital',
      address: 'Sion East, Central Corridor',
      location: { lat: 19.0398, lng: 72.8595 },
      beds: { total: 380, available: 16, icu: 4, ventilators: 5 },
      oxygen: 120,
      bloodBank: {
        status: 'Low',
        units: { 'O+': 18, 'O-': 5, 'A+': 14, 'A-': 4, 'B+': 19, 'B-': 6, 'AB+': 8, 'AB-': 3 },
      },
      specialties: ['Trauma', 'Emergency Care', 'Infectious Disease'],
      contact: '+91-22-2407-6381',
      status: 'Emergency Only',
      photo: hospitalPhotos[3],
    },
    {
      name: 'Hinduja Coastal Relief Hospital',
      address: 'Veer Savarkar Marg, Mahim',
      location: { lat: 19.0332, lng: 72.8384 },
      beds: { total: 290, available: 41, icu: 14, ventilators: 9 },
      oxygen: 220,
      bloodBank: {
        status: 'Adequate',
        units: { 'O+': 42, 'O-': 14, 'A+': 34, 'A-': 11, 'B+': 39, 'B-': 12, 'AB+': 18, 'AB-': 7 },
      },
      specialties: ['Respiratory', 'Cardiology', 'Emergency Care'],
      contact: '+91-22-2445-1515',
      status: 'Open',
      photo: hospitalPhotos[0],
    },
    {
      name: 'Fortis Mulund Surge Center',
      address: 'Mulund Goregaon Link Rd, Mulund West',
      location: { lat: 19.1636, lng: 72.9412 },
      beds: { total: 300, available: 64, icu: 22, ventilators: 16 },
      oxygen: 295,
      bloodBank: {
        status: 'Adequate',
        units: { 'O+': 46, 'O-': 16, 'A+': 38, 'A-': 13, 'B+': 41, 'B-': 14, 'AB+': 19, 'AB-': 8 },
      },
      specialties: ['Trauma', 'Cardiology', 'Critical Care'],
      contact: '+91-22-6799-4444',
      status: 'Open',
      photo: hospitalPhotos[1],
    },
    {
      name: 'Hiranandani Powai Command Hospital',
      address: 'Hillside Ave, Hiranandani Gardens, Powai',
      location: { lat: 19.1206, lng: 72.9163 },
      beds: { total: 240, available: 52, icu: 15, ventilators: 11 },
      oxygen: 260,
      bloodBank: {
        status: 'Adequate',
        units: { 'O+': 38, 'O-': 13, 'A+': 30, 'A-': 9, 'B+': 33, 'B-': 11, 'AB+': 14, 'AB-': 6 },
      },
      specialties: ['Emergency Care', 'Orthopedics', 'Toxicology'],
      contact: '+91-22-2576-3300',
      status: 'Open',
      photo: hospitalPhotos[2],
    },
    {
      name: 'Cooper Western Rescue Hospital',
      address: 'Bhaktivedanta Swami Marg, Juhu, Vile Parle',
      location: { lat: 19.108, lng: 72.8367 },
      beds: { total: 350, available: 22, icu: 6, ventilators: 6 },
      oxygen: 140,
      bloodBank: {
        status: 'Low',
        units: { 'O+': 21, 'O-': 6, 'A+': 17, 'A-': 5, 'B+': 20, 'B-': 7, 'AB+': 9, 'AB-': 3 },
      },
      specialties: ['Trauma', 'Emergency Care', 'Burns'],
      contact: '+91-22-2620-7254',
      status: 'Emergency Only',
      photo: hospitalPhotos[3],
    },
    {
      name: 'Nair South Sector Trauma Unit',
      address: 'Dr. A.L. Nair Road, Mumbai Central',
      location: { lat: 18.9742, lng: 72.8226 },
      beds: { total: 330, available: 10, icu: 3, ventilators: 4 },
      oxygen: 110,
      bloodBank: {
        status: 'Critical',
        units: { 'O+': 12, 'O-': 3, 'A+': 10, 'A-': 2, 'B+': 13, 'B-': 4, 'AB+': 5, 'AB-': 2 },
      },
      specialties: ['Trauma', 'Cardiology', 'Emergency Care'],
      contact: '+91-22-2302-7642',
      status: 'Full',
      photo: hospitalPhotos[0],
    },
    {
      name: 'Apollo Navi Harbor Medical Center',
      address: 'Plot 13, Parsik Hill Rd, Belapur',
      location: { lat: 19.0218, lng: 73.0285 },
      beds: { total: 390, available: 94, icu: 28, ventilators: 22 },
      oxygen: 430,
      bloodBank: {
        status: 'Adequate',
        units: { 'O+': 72, 'O-': 26, 'A+': 58, 'A-': 20, 'B+': 64, 'B-': 22, 'AB+': 28, 'AB-': 12 },
      },
      specialties: ['Trauma', 'Cardiology', 'Disaster Surge', 'Neurosurgery'],
      contact: '+91-22-3350-3350',
      status: 'Open',
      photo: hospitalPhotos[2],
    },
  ];

  const hospitals = await Hospital.insertMany(hospitalsSeed);

  // 3. 20 Ambulances
  const ambTypes = ['Basic', 'ALS', 'ICU', 'Mobile ICU', 'Fire', 'Rescue', 'Police'];
  const ambAgencies = ['Medical', 'Medical', 'Medical', 'Medical', 'Fire & Rescue', 'Disaster Rescue', 'Traffic Police'];
  const ambStatuses = ['Available', 'Idle', 'Dispatched', 'On-Scene', 'Transporting', 'At Base'];
  const ambAreas = [
    { area: 'Parel Corridor', lat: 19.005, lng: 72.845 },
    { area: 'Bandra West', lat: 19.058, lng: 72.831 },
    { area: 'Andheri West', lat: 19.129, lng: 72.833 },
    { area: 'Sion Junction', lat: 19.043, lng: 72.862 },
    { area: 'Kurla Basin', lat: 19.072, lng: 72.881 },
    { area: 'Powai Ridge', lat: 19.119, lng: 72.909 },
    { area: 'Dadar Coast', lat: 19.018, lng: 72.842 },
    { area: 'Ghatkopar East', lat: 19.086, lng: 72.912 },
    { area: 'Colaba Pier', lat: 18.922, lng: 72.832 },
    { area: 'Mulund Link', lat: 19.168, lng: 72.948 },
  ];

  const ambPhotos = [
    'https://images.unsplash.com/photo-1587745416684-47953f16f02f?w=400&q=80',
    'https://images.unsplash.com/photo-1612531386530-97286d97c2d2?w=400&q=80',
  ];

  const ambulancesSeed = Array.from({ length: 20 }).map((_, i) => {
    const base = ambAreas[i % ambAreas.length];
    const jitterLat = (i % 3 - 1) * 0.008;
    const jitterLng = ((i + 1) % 3 - 1) * 0.008;
    return {
      photo: ambPhotos[i % ambPhotos.length],
      name: `R360-${ambAgencies[i % ambAgencies.length].split(' ')[0].toUpperCase().slice(0, 4)}-${String(i + 1).padStart(2, '0')}`,
      regNo: `MH-01-EM-${1040 + i}`,
      driver: `Officer ${['R. Kulkarni', 'S. Deshmukh', 'A. Verma', 'M. Shaikh', 'P. Nair'][i % 5]}`,
      contact: `+91-9821${String(100000 + i * 1371).slice(0, 6)}`,
      type: ambTypes[i % ambTypes.length],
      agency: ambAgencies[i % ambAgencies.length],
      capacity: i % 4 === 3 ? 4 : 2,
      status: ambStatuses[i % ambStatuses.length],
      location: {
        lat: Number((base.lat + jitterLat).toFixed(5)),
        lng: Number((base.lng + jitterLng).toFixed(5)),
        area: base.area,
      },
      hospital: hospitals[i % hospitals.length]._id,
      fuel: 58 + ((i * 7) % 40),
      lastService: new Date(Date.now() - (i + 2) * 86400000 * 3),
    };
  });

  const ambulances = await Ambulance.insertMany(ambulancesSeed);

  // 4. 15 Zones (critical, high, warning, safe)
  const makeRect = (cLat, cLng, dLat = 0.015, dLng = 0.018) => [
    [Number((cLat - dLat).toFixed(5)), Number((cLng - dLng).toFixed(5))],
    [Number((cLat - dLat).toFixed(5)), Number((cLng + dLng).toFixed(5))],
    [Number((cLat + dLat).toFixed(5)), Number((cLng + dLng).toFixed(5))],
    [Number((cLat + dLat).toFixed(5)), Number((cLng - dLng).toFixed(5))],
  ];

  const zonesSeed = [
    { name: 'Kurla Mithi Flood Basin', type: 'critical', lat: 19.072, lng: 72.882, pop: 92000, risk: 91, elev: 3, past: 7, evac: 1450 },
    { name: 'Hindmata Lowland Zone', type: 'critical', lat: 19.008, lng: 72.845, pop: 74000, risk: 86, elev: 4, past: 6, evac: 980 },
    { name: 'Sion Creek Belt', type: 'critical', lat: 19.044, lng: 72.866, pop: 68000, risk: 82, elev: 5, past: 6, evac: 720 },
    { name: 'Colaba Tidal Surge Zone', type: 'high', lat: 18.921, lng: 72.831, pop: 49000, risk: 74, elev: 6, past: 5, evac: 420 },
    { name: 'Andheri Subway Corridor', type: 'high', lat: 19.119, lng: 72.846, pop: 85000, risk: 71, elev: 7, past: 5, evac: 510 },
    { name: 'Bandra Reclamation Coast', type: 'high', lat: 19.051, lng: 72.825, pop: 56000, risk: 67, elev: 8, past: 4, evac: 310 },
    { name: 'Chembur Industrial Buffer', type: 'high', lat: 19.058, lng: 72.905, pop: 61000, risk: 64, elev: 9, past: 4, evac: 240 },
    { name: 'Juhu Coastal Strip', type: 'warning', lat: 19.098, lng: 72.827, pop: 44000, risk: 53, elev: 11, past: 3, evac: 120 },
    { name: 'Ghatkopar Transit Ring', type: 'warning', lat: 19.086, lng: 72.912, pop: 66000, risk: 49, elev: 14, past: 3, evac: 90 },
    { name: 'Dadar Civic Sector', type: 'warning', lat: 19.021, lng: 72.842, pop: 58000, risk: 46, elev: 13, past: 2, evac: 65 },
    { name: 'Malad Creek Margin', type: 'warning', lat: 19.182, lng: 72.844, pop: 52000, risk: 44, elev: 12, past: 2, evac: 40 },
    { name: 'Powai Upland Safe Hub', type: 'safe', lat: 19.124, lng: 72.914, pop: 32000, risk: 19, elev: 29, past: 0, evac: 0 },
    { name: 'BKC Elevated Command Safe Zone', type: 'safe', lat: 19.066, lng: 72.866, pop: 28000, risk: 22, elev: 24, past: 1, evac: 0 },
    { name: 'Mulund Hills Relief Sanctuary', type: 'safe', lat: 19.167, lng: 72.942, pop: 24000, risk: 16, elev: 34, past: 0, evac: 0 },
    { name: 'Belapur Ridge Safe Sector', type: 'safe', lat: 19.024, lng: 73.028, pop: 21000, risk: 14, elev: 36, past: 0, evac: 0 },
  ].map((z) => ({
    name: z.name,
    type: z.type,
    polygon: makeRect(z.lat, z.lng),
    center: { lat: z.lat, lng: z.lng },
    population: z.pop,
    riskScore: z.risk,
    terrainElevation: z.elev,
    pastEvents: z.past,
    evacuationsInProgress: z.evac,
    resources: {
      shelters: z.type === 'safe' ? 6 : 2,
      foodPacks: z.type === 'safe' ? 3200 : 800,
      medicalKits: z.type === 'safe' ? 650 : 180,
      waterLiters: z.type === 'safe' ? 18000 : 4500,
    },
  }));

  const zones = await Zone.insertMany(zonesSeed);

  // 5. 30 Roads
  const roadConditions = ['flooded', 'blocked', 'damaged', 'traffic-heavy', 'clear', 'clear'];
  const roadNames = [
    'LBS Marg (Kurla Stretch)', 'Sion-Panvel Expressway', 'Western Express Highway (Bandra)',
    'Eastern Express Highway (Sion)', 'SV Road (Andheri Subway)', 'Dr. Ambedkar Road (Hindmata)',
    'JVLR Powai Link', 'Bandra-Worli Sea Link', 'Mahim Causeway', 'Santacruz-Chembur Link Road',
    'Eastern Freeway (Parel)', 'Pedder Road Arterial', 'Link Road (Malad)', 'Ghatkopar-Mankhurd Link',
    'Colaba Causeway', 'Marine Drive Promenade', 'Dadar TT Flyover', 'Mulund-Goregaon Link Rd',
    'Vikhroli Parksite Corridor', 'BKC Spine Road', 'Khar-Santacruz Bypass', 'Parel Tank Road',
    'Wadala Truck Terminal Rd', 'Trombay Coastal Road', 'Dharavi 90ft Road', 'Juhu Tara Road',
    'Versova Yari Road', 'Powai Lake Perimeter Rd', 'Airoli Bridge Approach', 'Belapur Ridge Highway',
  ];

  const roadsSeed = roadNames.map((name, idx) => {
    const z = zones[idx % zones.length];
    const cLat = z.center.lat;
    const cLng = z.center.lng;
    const condition =
      z.type === 'critical' && idx % 2 === 0
        ? 'flooded'
        : z.type === 'safe'
          ? 'clear'
          : roadConditions[idx % roadConditions.length];
    const severity =
      condition === 'blocked' ? 9 : condition === 'flooded' ? 8 : condition === 'damaged' ? 6 : condition === 'traffic-heavy' ? 4 : 1;

    return {
      name,
      coordinates: [
        [Number((cLat - 0.011).toFixed(5)), Number((cLng - 0.012).toFixed(5))],
        [Number(cLat.toFixed(5)), Number(cLng.toFixed(5))],
        [Number((cLat + 0.011).toFixed(5)), Number((cLng + 0.013).toFixed(5))],
      ],
      condition,
      severity,
      clearedIn:
        condition === 'clear'
          ? 'Operational'
          : condition === 'traffic-heavy'
            ? '35 mins'
            : condition === 'damaged'
              ? '3 hrs'
              : '6 hrs',
      zone: z._id,
    };
  });

  await Road.insertMany(roadsSeed);

  // 6. 50 Population Points
  const popPointsSeed = Array.from({ length: 50 }).map((_, idx) => {
    const z = zones[idx % zones.length];
    const offsetLat = ((idx % 5) - 2) * 0.0055;
    const offsetLng = ((Math.floor(idx / 5) % 5) - 2) * 0.0055;
    const density = z.type === 'critical' ? 0.92 : z.type === 'high' ? 0.76 : z.type === 'warning' ? 0.54 : 0.32;
    return {
      location: {
        lat: Number((z.center.lat + offsetLat).toFixed(5)),
        lng: Number((z.center.lng + offsetLng).toFixed(5)),
      },
      density: Number(Math.min(1, Math.max(0.15, density + ((idx % 3) - 1) * 0.08)).toFixed(2)),
      count: Math.round(1200 + density * 3800),
      area: z.name,
    };
  });

  await PopulationPoint.insertMany(popPointsSeed);

  // 7. Alerts
  await Alert.insertMany([
    {
      title: 'Red Alert: Mithi River Overflow in Kurla Basin',
      message: 'Water levels crossed danger mark (+4.2m). Immediate vertical or uphill evacuation to BKC/Powai Safe Hubs advised.',
      type: 'evacuation',
      severity: 'critical',
      zone: zones[0]._id,
      zoneName: zones[0].name,
      coordinates: zones[0].center,
      createdBy: adminUser._id,
    },
    {
      title: 'Road Closure: Hindmata & Sion Underpasses Flooded',
      message: 'All vehicular traffic diverted to Eastern Freeway elevated corridor. Ambulances routed via Dadar TT.',
      type: 'road_closure',
      severity: 'high',
      zone: zones[1]._id,
      zoneName: zones[1].name,
      coordinates: zones[1].center,
      createdBy: adminUser._id,
    },
    {
      title: 'Cyclonic Squall & High Tide Warning',
      message: 'Coastal wind gusts expected up to 74 km/h alongside 4.6m high tide window.',
      type: 'weather',
      severity: 'high',
      zone: zones[3]._id,
      zoneName: zones[3].name,
      coordinates: zones[3].center,
      createdBy: adminUser._id,
    },
    {
      title: 'Medical Surge Advisory: Sion Municipal Field Hospital',
      message: 'ICU beds nearing 90% utilization. New trauma cases routed to KEM & Kokilaben hubs.',
      type: 'disaster',
      severity: 'medium',
      zone: zones[2]._id,
      zoneName: zones[2].name,
      coordinates: zones[2].center,
      createdBy: adminUser._id,
    },
    {
      title: 'Safe Shelter Hydration & Power Restored at Powai Hub',
      message: '6 relief shelters active with backup generators, medical triage, and 18,000L potable water.',
      type: 'safety',
      severity: 'low',
      zone: zones[11]._id,
      zoneName: zones[11].name,
      coordinates: zones[11].center,
      createdBy: adminUser._id,
    },
  ]);

  // 8. Satellite Analyses (Multi-Spectral / SAR / Wildfire)
  await SatelliteImage.insertMany([
    {
      imageUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=900&q=80',
      beforeImageUrl: 'https://images.unsplash.com/photo-1524661135-423995f22d0b?w=900&q=80',
      afterImageUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=900&q=80',
      region: 'Kurla Mithi Flood Basin',
      analysisType: 'Flood',
      coordinates: {
        lat: 19.072,
        lng: 72.882,
        bounds: [
          [19.052, 72.862],
          [19.092, 72.902],
        ],
      },
      sensorMetadata: {
        satelliteId: 'SENTINEL-1A-SAR',
        sensor: 'SAR',
        cloudCoverPct: 3.2,
        resolutionM: 10,
        capturedAt: new Date(Date.now() - 3600000 * 2),
      },
      analysis: {
        floodPercent: 54,
        damagePercent: 39,
        affectedAreaKm2: 8.6,
        affectedAreaHa: 860,
        ndwi: 0.68,
        dnbr: 0.12,
        confidence: 94,
        severity: 'Critical',
        infrastructureIntegrity: {
          bridgeScore: 62,
          roadScore: 48,
          damScore: 81,
          status: 'Degraded',
        },
        bboxes: [
          {
            label: 'Inundated Urban Sector (NDWI > 0.5)',
            confidence: 0.95,
            x: 18,
            y: 26,
            w: 38,
            h: 32,
            latLngBounds: [
              [19.061, 72.871],
              [19.081, 72.891],
            ],
          },
          {
            label: 'Submerged Arterial Bridge',
            confidence: 0.89,
            x: 58,
            y: 44,
            w: 24,
            h: 22,
            latLngBounds: [
              [19.068, 72.883],
              [19.084, 72.898],
            ],
          },
        ],
        summary: 'SAR Sentinel-1 detected 54% flood water inundation (NDWI 0.68) along Mithi riverbanks and 39% transport corridor damage.',
        engine: 'rescue360-eo-vision-v3',
      },
      uploadedBy: adminUser._id,
    },
    {
      imageUrl: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?w=900&q=80',
      beforeImageUrl: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=900&q=80',
      afterImageUrl: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?w=900&q=80',
      region: 'Sanjay Gandhi National Park Ridge',
      analysisType: 'Wildfire',
      coordinates: {
        lat: 19.214,
        lng: 72.911,
        bounds: [
          [19.195, 72.89],
          [19.232, 72.932],
        ],
      },
      sensorMetadata: {
        satelliteId: 'LANDSAT-9-OLI',
        sensor: 'Landsat-9',
        cloudCoverPct: 11.4,
        resolutionM: 30,
        capturedAt: new Date(Date.now() - 3600000 * 5),
      },
      analysis: {
        floodPercent: 4,
        damagePercent: 47,
        affectedAreaKm2: 5.2,
        affectedAreaHa: 520,
        ndwi: -0.14,
        dnbr: 0.74,
        confidence: 91,
        severity: 'High',
        infrastructureIntegrity: {
          bridgeScore: 84,
          roadScore: 71,
          damScore: 92,
          status: 'Intact',
        },
        bboxes: [
          {
            label: 'High-Severity Burn Perimeter (dNBR)',
            confidence: 0.92,
            x: 24,
            y: 22,
            w: 42,
            h: 34,
            latLngBounds: [
              [19.203, 72.901],
              [19.224, 72.922],
            ],
          },
        ],
        summary: 'Landsat-9 thermal & SWIR band analysis mapped 520 ha burn perimeter (dNBR 0.74) with moderate perimeter spread risk.',
        engine: 'rescue360-eo-vision-v3',
      },
      uploadedBy: adminUser._id,
    },
  ]);

  // 9. Sample Incidents (SOS + Road Accidents with Tracking Codes)
  await Incident.insertMany([
    {
      type: 'sos',
      category: 'SOS',
      severity: 'critical',
      trackingCode: 'R360-SOS101',
      location: { lat: 19.071, lng: 72.879, address: 'Kurla West Station Rd' },
      injuries: 3,
      description: 'Wall collapse near waterlogged lane — immediate rescue needed',
      reportedBy: publicUser._id,
      assignedAmbulance: ambulances[2]._id,
      assignedHospital: hospitals[0]._id,
      status: 'Dispatched',
      timeline: [
        { status: 'Pending', note: 'SOS beacon received via Citizen Gateway', timestamp: new Date(Date.now() - 600000) },
        { status: 'Dispatched', note: 'Auto-dispatched unit & Trauma ER notified', timestamp: new Date(Date.now() - 420000) },
      ],
    },
    {
      type: 'accident',
      category: 'Accident',
      severity: 'critical',
      trackingCode: 'R360-ACC204',
      location: { lat: 19.0604, lng: 72.8461, address: 'Western Express Hwy • Bandra Flyover' },
      injuries: 2,
      vehiclesInvolved: ['Sedan', 'Cargo Van'],
      collisionSeverity: 8.6,
      entrapment: true,
      fuelLeak: true,
      description: 'Multi-vehicle flyover collision detected by YOLOv8 CCTV stream CAM-WEH-04',
      assignedAmbulance: ambulances[0]._id,
      assignedHospital: hospitals[1]._id,
      status: 'En Route',
      timeline: [
        { status: 'Pending', note: 'CV Collision Alert triggered by CAM-WEH-04', timestamp: new Date(Date.now() - 900000) },
        { status: 'Dispatched', note: 'Rescue + ALS unit dispatched', timestamp: new Date(Date.now() - 720000) },
        { status: 'En Route', note: 'Unit bypassing flooded arterial via elevated ramp', timestamp: new Date(Date.now() - 300000) },
      ],
    },
    {
      type: 'cardiac',
      category: 'Medical',
      severity: 'high',
      trackingCode: 'R360-MED309',
      location: { lat: 19.048, lng: 72.832, address: 'Bandra Reclamation' },
      injuries: 1,
      description: 'Elderly resident acute chest pain during evacuation',
      assignedAmbulance: ambulances[1]._id,
      assignedHospital: hospitals[2]._id,
      status: 'On-Scene',
    },
  ]);

  // 9b. Shelter & Relief Camp Resources
  await ShelterResource.insertMany([
    {
      shelterId: 'SHL-POWAI-01',
      name: 'Powai IIT Upland Relief Campus',
      zoneName: 'Powai Upland Safe Hub',
      location: { lat: 19.1334, lng: 72.9133, address: 'Main Gate Rd, Powai' },
      foodPacks: 2400,
      waterLiters: 14500,
      medicalKits: 420,
      availableBeds: 310,
      totalBeds: 500,
      status: 'Operational',
    },
    {
      shelterId: 'SHL-BKC-02',
      name: 'BKC Convention Emergency Shelter',
      zoneName: 'Bandra East Transit Hub',
      location: { lat: 19.0654, lng: 72.8678, address: 'G Block, BKC' },
      foodPacks: 1650,
      waterLiters: 9200,
      medicalKits: 260,
      availableBeds: 140,
      totalBeds: 350,
      status: 'Operational',
    },
    {
      shelterId: 'SHL-THANE-03',
      name: 'Mulund Sports Complex Camp',
      zoneName: 'Mulund Highland Corridor',
      location: { lat: 19.1722, lng: 72.956, address: 'Mulund West' },
      foodPacks: 980,
      waterLiters: 6100,
      medicalKits: 190,
      availableBeds: 45,
      totalBeds: 280,
      status: 'Near Capacity',
    },
    {
      shelterId: 'SHL-JUHU-04',
      name: 'Vile Parle Civic Auditorium Shelter',
      zoneName: 'Juhu Coastal Sector',
      location: { lat: 19.1021, lng: 72.8452, address: 'Nehru Rd, Vile Parle' },
      foodPacks: 1200,
      waterLiters: 7800,
      medicalKits: 210,
      availableBeds: 185,
      totalBeds: 260,
      status: 'Operational',
    },
  ]);

  // 9c. Accident Hotspot Clusters (DBSCAN / K-Means)
  await AccidentHotspot.insertMany([
    {
      clusterId: 'CLU-WEH-01',
      corridorName: 'Western Express Hwy • Bandra-Khar Flyover',
      center: { lat: 19.0604, lng: 72.8461 },
      radiusMeters: 750,
      accidentCount: 28,
      avgSeverity: 8.4,
      peakWindow: '18:30 - 22:30 IST',
      riskIndex: 91,
      algorithm: 'DBSCAN',
      primaryCauses: ['High-speed lane merge', 'Wet asphalt', 'Low ramp illumination'],
    },
    {
      clusterId: 'CLU-EEH-02',
      corridorName: 'Eastern Express Hwy • Sion Hospital Junction',
      center: { lat: 19.0432, lng: 72.8639 },
      radiusMeters: 620,
      accidentCount: 21,
      avgSeverity: 7.8,
      peakWindow: '08:30 - 11:00 IST',
      riskIndex: 84,
      algorithm: 'DBSCAN',
      primaryCauses: ['Heavy freight braking', 'Pedestrian crossing conflict', 'Visibility drop'],
    },
    {
      clusterId: 'CLU-SCLR-03',
      corridorName: 'Santacruz-Chembur Link Rd • Kurla Curve',
      center: { lat: 19.0691, lng: 72.8854 },
      radiusMeters: 540,
      accidentCount: 17,
      avgSeverity: 8.1,
      peakWindow: '21:00 - 01:00 IST',
      riskIndex: 82,
      algorithm: 'K-Means',
      primaryCauses: ['Elevated curve hydroplaning', 'Overspeeding', 'Blind merge'],
    },
    {
      clusterId: 'CLU-JVLR-04',
      corridorName: 'Jogeshwari-Vikhroli Link Rd • Powai Slope',
      center: { lat: 19.124, lng: 72.905 },
      radiusMeters: 680,
      accidentCount: 14,
      avgSeverity: 6.9,
      peakWindow: '17:00 - 20:00 IST',
      riskIndex: 72,
      algorithm: 'K-Means',
      primaryCauses: ['Landslide debris', 'Downhill gradient braking', 'Monsoon runoff'],
    },
  ]);

  // 10. Missing Persons & Volunteers
  await MissingPerson.insertMany([
    {
      name: 'Rohan Deshpande',
      age: 14,
      gender: 'Male',
      lastSeenLocation: 'Kurla East Bus Depot',
      description: 'Wearing blue raincoat and yellow backpack',
      contactPhone: '+91-98201-44510',
      status: 'Missing',
    },
    {
      name: 'Meera Joshi',
      age: 67,
      gender: 'Female',
      lastSeenLocation: 'Sion Hospital Gate 2',
      description: 'Grey saree, walking stick',
      contactPhone: '+91-98201-88912',
      status: 'Located',
    },
  ]);

  await Volunteer.insertMany([
    {
      name: 'Kabir Mehta',
      phone: '+91-98199-33001',
      email: 'kabir.relief@aegis.org',
      skills: ['First Aid', 'Swift Water Rescue'],
      zone: 'Kurla Mithi Flood Basin',
      availability: 'Immediate',
      status: 'Deployed',
    },
    {
      name: 'Dr. Priya Menon',
      phone: '+91-98199-33002',
      email: 'priya.med@aegis.org',
      skills: ['Emergency Triage', 'Trauma Support'],
      zone: 'Powai Upland Safe Hub',
      availability: 'Immediate',
      status: 'Active',
    },
  ]);

  // 11. Audit Logs
  await AuditLog.insertMany([
    {
      actor: adminUser._id,
      actorName: adminUser.name,
      action: 'SYSTEM_INIT',
      resourceType: 'Platform',
      details: 'Initialized Aegis Disaster Command Grid with 20 ambulances, 10 hospitals, 15 zones, 30 roads',
    },
    {
      actor: adminUser._id,
      actorName: adminUser.name,
      action: 'BROADCAST',
      resourceType: 'Alert',
      details: 'Issued Red Alert for Kurla Mithi Flood Basin',
    },
  ]);

  logger.info('Aegis seed complete! Admin: admin@aegis.gov / Password@123 | Citizen: citizen@aegis.org / Password@123');
  await mongoose.connection.close();
};

seedData().catch((err) => {
  logger.error(`Seed failed: ${err.message}`);
  process.exit(1);
});
