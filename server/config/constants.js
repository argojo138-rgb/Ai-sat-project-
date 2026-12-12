module.exports = {
  ROLES: {
    ADMIN: 'admin',
    PUBLIC: 'public',
  },
  AMBULANCE_TYPES: ['Basic', 'ALS', 'ICU', 'Mobile ICU'],
  AMBULANCE_STATUSES: ['Available', 'On Mission', 'Offline'],
  HOSPITAL_STATUSES: ['Open', 'Full', 'Emergency Only'],
  ZONE_TYPES: ['critical', 'high', 'warning', 'safe'],
  ROAD_CONDITIONS: ['blocked', 'flooded', 'damaged', 'traffic-heavy', 'clear'],
  ALERT_SEVERITIES: ['critical', 'high', 'medium', 'low'],
  DEFAULT_CENTER: {
    lat: 19.076,
    lng: 72.8777,
    city: 'Mumbai Metropolitan Region',
  },
};
