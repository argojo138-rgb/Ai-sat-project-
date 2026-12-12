import api from './api';

export const fetchRiskScore = async (lat, lng) => {
  const { data } = await api.get('/ai/risk-score', { params: { lat, lng } });
  return data.data;
};

export const fetchNearest = async (lat, lng, type = 'both', injuryType = 'general') => {
  const { data } = await api.get('/ai/nearest', { params: { lat, lng, type, injuryType } });
  return data.data;
};

export const fetchPredictions = async () => {
  const { data } = await api.get('/ai/predict');
  return data.data;
};

export const fetchSafeLocations = async (lat = 19.076, lng = 72.8777) => {
  const { data } = await api.get('/ai/safe-locations', { params: { lat, lng } });
  return data.data;
};

export const fetchEvacuationRoute = async (fromLat, fromLng, toLat, toLng) => {
  const { data } = await api.get('/evacuation/route', {
    params: { from: `${fromLat},${fromLng}`, to: `${toLat},${toLng}` },
  });
  return data.data;
};

export const fetchWeather = async (lat = 19.076, lng = 72.8777) => {
  const { data } = await api.get('/weather', { params: { lat, lng } });
  return data.data;
};

export const fetchOverviewStats = async () => {
  const { data } = await api.get('/stats/overview');
  return data.data;
};

export const fetchPopulationPoints = async () => {
  const { data } = await api.get('/stats/population');
  return data.data;
};
