import api from './api';

export const adminService = {
  getDashboardSummary: async () => {
    const { data } = await api.get('/admin/dashboard');
    return data;
  },

  getAllDonors: async () => {
    const { data } = await api.get('/admin/donors');
    return data;
  },

  getAllNGOs: async () => {
    const { data } = await api.get('/admin/ngos');
    return data;
  },

  getAllVolunteers: async () => {
    const { data } = await api.get('/admin/volunteers');
    return data;
  },

  getAllDonations: async () => {
    const { data } = await api.get('/admin/donations');
    return data;
  },

  getDonationById: async (id) => {
    const { data } = await api.get(`/admin/donations/${id}`);
    return data;
  },

  getUserById: async (id) => {
    const { data } = await api.get(`/admin/users/${id}`);
    return data;
  },
};
