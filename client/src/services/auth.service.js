import API from './api';

export const loginService = (data) => API.post('/auth/login', data);
export const registerService = (data) => API.post('/auth/register', data);
export const logoutService = () => API.post('/auth/logout');
export const verifyEmailService = (token) => API.get(`/auth/verify-email/${token}`);
export const getProfileService = () => API.get('/users/profile');