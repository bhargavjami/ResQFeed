import api from './api';

export const parseDonation = async (text) => {
  const response = await api.post('/ai/parse-donation', {
    text,
  });

  return response.data.data;
};