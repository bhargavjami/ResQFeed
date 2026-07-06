import api from './api';

export const authService = {
  register: async (userData) => {
    const { data } = await api.post('/auth/register', userData);
    return data;
  },

  login: async (credentials) => {
    const { data } = await api.post('/auth/login', credentials);
    return data;
  },

  getMe: async () => {
    const { data } = await api.get('/auth/me');
    return data;
  },
};

export const getDashboardPath = (role) => {
  const paths = {
    donor: '/dashboard/donor',
    ngo: '/dashboard/ngo',
    volunteer: '/dashboard/volunteer',
    admin: '/dashboard/admin',
  };
  return paths[role] || '/login';
};

export const getRoleLabel = (role) => {
  const labels = {
    donor: 'Food Donor',
    ngo: 'NGO',
    volunteer: 'Volunteer',
    admin: 'Admin',
  };
  return labels[role] || role;
};
