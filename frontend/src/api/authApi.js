import axiosClient from './axiosClient';

export const registerUserApi = async (payload) => {
  const { data } = await axiosClient.post('/auth/register', payload);
  return data;
};

export const loginUserApi = async (payload) => {
  const { data } = await axiosClient.post('/auth/login', payload);
  return data;
};

export const getCurrentUserApi = async () => {
  const { data } = await axiosClient.get('/auth/me');
  return data;
};

export const requestPasswordResetApi = async (email) => {
  const { data } = await axiosClient.post('/auth/forgot-password', { email });
  return data;
};

export const resetPasswordApi = async (payload) => {
  const { data } = await axiosClient.post('/auth/reset-password', payload);
  return data;
};
