import api from './api';

export const donationService = {
  createDonation: async (donationData) => {
    const { data } = await api.post('/donations', donationData);
    return data;
  },

  getMyDonations: async () => {
    const { data } = await api.get('/donations/my');
    return data;
  },

  getAvailableDonations: async () => {
    const { data } = await api.get('/donations/available');
    return data;
  },

  getAcceptedDonations: async () => {
    const { data } = await api.get('/donations/accepted');
    return data;
  },

  getVerificationDonations: async () => {
    const { data } = await api.get('/donations/verification');
    return data;
  },

  getMyAssignedDonation: async () => {
    const { data } = await api.get('/donations/my-assignment');
    return data;
  },

  getDonationById: async (id) => {
    const { data } = await api.get(`/donations/${id}`);
    return data;
  },

  acceptDonation: async (id) => {
    const { data } = await api.post(`/donations/${id}/accept`);
    return data;
  },

  assignVolunteer: async (id, volunteerId, deliveryDestination, beneficiaryAddress) => {
    const { data } = await api.patch(`/donations/${id}/assign-volunteer`, {
      volunteerId,
      deliveryDestination,
      beneficiaryAddress,
    });
    return data;
  },

  confirmDonation: async (id, confirmed) => {
    const { data } = await api.patch(`/donations/${id}/confirm`, { confirmed });
    return data;
  },

  cancelDonation: async (id) => {
    const { data } = await api.patch(`/donations/${id}/cancel`);
    return data;
  },

  markDonationPickedUp: async (id) => {
    const { data } = await api.patch(`/donations/${id}/pickup`);
    return data;
  },

  markDonationDelivered: async (id) => {
    const { data } = await api.patch(`/donations/${id}/deliver`);
    return data;
  },

  verifyDelivery: async (id) => {
    const { data } = await api.patch(`/donations/${id}/verify-delivery`);
    return data;
  },

  setDeliveryDestination: async (id, deliveryDestination, beneficiaryAddress) => {
    const { data } = await api.patch(`/donations/${id}/set-destination`, {
      deliveryDestination,
      beneficiaryAddress,
    });
    return data;
  },
};
