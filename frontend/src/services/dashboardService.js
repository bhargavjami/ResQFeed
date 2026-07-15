import api from './api';

export const dashboardService = {
  getDonorDashboard: async () => {
    const { data } = await api.get('/dashboard/donor');
    return data;
  },

  getNGODashboard: async () => {
    const { data } = await api.get('/dashboard/ngo');
    return data;
  },

  getVolunteerDashboard: async () => {
    const { data } = await api.get('/dashboard/volunteer');
    return data;
  },

  getAdminDashboard: async () => {
    const { data } = await api.get('/dashboard/admin');
    return data;
  },
};
