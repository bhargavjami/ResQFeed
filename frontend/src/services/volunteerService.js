import api from './api';

export const volunteerService = {
  createVolunteer: async (volunteerData) => {
    const { data } = await api.post('/volunteers', volunteerData);
    return data;
  },

  getVolunteers: async () => {
    const { data } = await api.get('/volunteers');
    return data;
  },

  getMyProfile: async () => {
    const { data } = await api.get('/volunteers/me');
    return data;
  },

  updateAvailability: async (availability) => {
    const { data } = await api.patch('/volunteers/availability', { availability });
    return data;
  },

  getVolunteerById: async (id) => {
    const { data } = await api.get(`/volunteers/${id}`);
    return data;
  },

  updateStatus: async (id, status) => {
    const { data } = await api.patch(`/volunteers/${id}/status`, { status });
    return data;
  },

  updateVolunteer: async (id, volunteerData) => {
    const { data } = await api.put(`/volunteers/${id}`, volunteerData);
    return data;
  },
};
