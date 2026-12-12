/**
 * Calculate great-circle distance between two coordinates using the Haversine formula.
 * @returns {number} Distance in kilometers
 */
const haversineDistance = (lat1, lng1, lat2, lng2) => {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371; // Earth radius in km
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(2));
};

/**
 * Estimate travel time in minutes considering average emergency speed and road factor.
 */
const estimateEtaMinutes = (distanceKm, speedKmh = 42) => {
  const mins = Math.max(2, Math.round((distanceKm / speedKmh) * 60));
  return mins;
};

module.exports = { haversineDistance, estimateEtaMinutes };
