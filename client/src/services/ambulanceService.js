import api from './api';

export const fetchAmbulances = async (params = {}) => {
  const { data } = await api.get('/ambulances', { params });
  return data.data;
};

export const createAmbulance = async (formData) => {
  const { data } = await api.post('/ambulances', formData);
  return data.data;
};

export const updateAmbulance = async (id, formData) => {
  const { data } = await api.put(`/ambulances/${id}`, formData);
  return data.data;
};

export const deleteAmbulance = async (id) => {
  const { data } = await api.delete(`/ambulances/${id}`);
  return data;
};
