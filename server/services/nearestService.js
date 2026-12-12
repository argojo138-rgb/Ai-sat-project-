const Ambulance = require('../models/Ambulance');
const Hospital = require('../models/Hospital');
const { haversineDistance, estimateEtaMinutes } = require('../utils/haversine');

const INJURY_TYPE_WEIGHTS = {
  cardiac: ['Mobile ICU', 'ICU', 'ALS', 'Ambulance'],
  trauma: ['ICU', 'Mobile ICU', 'ALS', 'Ambulance', 'Rescue'],
  respiratory: ['ICU', 'Mobile ICU', 'ALS', 'Ambulance'],
  fracture: ['ALS', 'Basic', 'ICU', 'Ambulance'],
  burn: ['ICU', 'ALS', 'Mobile ICU', 'Fire'],
  accident: ['Rescue', 'ICU', 'ALS', 'Ambulance', 'Fire', 'Police'],
  fire: ['Fire', 'Rescue', 'ICU', 'ALS'],
  sos: ['ICU', 'ALS', 'Ambulance', 'Rescue', 'Police'],
  general: ['Basic', 'ALS', 'ICU', 'Ambulance'],
};

const findNearestAmbulances = async (lat, lng, injuryType = 'general', limit = 3) => {
  const ambulances = await Ambulance.find({
    status: { $in: ['Available', 'Idle', 'At Base'] },
  }).populate('hospital', 'name');
  const preferredTypes = INJURY_TYPE_WEIGHTS[injuryType.toLowerCase()] || INJURY_TYPE_WEIGHTS.general;

  const ranked = ambulances
    .map((amb) => {
      const distanceKm = haversineDistance(lat, lng, amb.location.lat, amb.location.lng);
      const etaMinutes = estimateEtaMinutes(distanceKm, 45);
      const typeIndex = preferredTypes.indexOf(amb.type);
      const capabilityBonus = typeIndex === -1 ? 15 : typeIndex * 4;
      const fuelPenalty = amb.fuel < 25 ? 10 : 0;
      const rankScore = distanceKm * 3 + etaMinutes + capabilityBonus + fuelPenalty;

      return {
        _id: amb._id,
        name: amb.name,
        regNo: amb.regNo,
        type: amb.type,
        status: amb.status,
        capacity: amb.capacity,
        fuel: amb.fuel,
        photo: amb.photo,
        location: amb.location,
        hospital: amb.hospital,
        distanceKm,
        etaMinutes,
        capabilityMatch: typeIndex === 0 ? 'Optimal' : typeIndex > 0 ? 'Compatible' : 'Standard',
        rankScore,
      };
    })
    .sort((a, b) => a.rankScore - b.rankScore)
    .slice(0, limit);

  return ranked;
};

const findNearestHospitals = async (lat, lng, injuryType = 'general', limit = 3) => {
  const hospitals = await Hospital.find({ status: { $ne: 'Full' } });

  const ranked = hospitals
    .map((hosp) => {
      const distanceKm = haversineDistance(lat, lng, hosp.location.lat, hosp.location.lng);
      const etaMinutes = estimateEtaMinutes(distanceKm, 38);
      const needsIcu = ['cardiac', 'trauma', 'respiratory', 'burn'].includes(injuryType.toLowerCase());
      const icuScore = needsIcu ? (hosp.beds.icu > 0 ? -15 : 25) : 0;
      const bedScore = hosp.beds.available > 10 ? -5 : hosp.beds.available === 0 ? 40 : 0;
      const rankScore = distanceKm * 3 + etaMinutes + icuScore + bedScore;

      return {
        _id: hosp._id,
        name: hosp.name,
        address: hosp.address,
        photo: hosp.photo,
        location: hosp.location,
        beds: hosp.beds,
        oxygen: hosp.oxygen,
        bloodBank: hosp.bloodBank,
        specialties: hosp.specialties,
        status: hosp.status,
        contact: hosp.contact,
        distanceKm,
        etaMinutes,
        rankScore,
      };
    })
    .sort((a, b) => a.rankScore - b.rankScore)
    .slice(0, limit);

  return ranked;
};

module.exports = { findNearestAmbulances, findNearestHospitals };
