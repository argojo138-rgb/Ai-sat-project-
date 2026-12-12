import api from './api';

export const fetchHospitals = async (params = {}) => {
  const { data } = await api.get('/hospitals', { params });
  return data.data;
};

export const createHospital = async (formData) => {
  const { data } = await api.post('/hospitals', formData);
  return data.data;
};

export const updateHospital = async (id, formData) => {
  const { data } = await api.put(`/hospitals/${id}`, formData);
  return data.data;
};

export const deleteHospital = async (id) => {
  const { data } = await api.delete(`/hospitals/${id}`);
  return data;
};
