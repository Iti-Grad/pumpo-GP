import API from './api';

export { API };

export const loginService = (data) => API.post('/auth/login', data);
export const registerService = (data) => API.post('/auth/register', data);
export const logoutService = () => API.post('/auth/logout');
export const googleAuthService = (token) => API.post('/auth/google', { token });
export const verifyEmailService = (token) => API.get(`/auth/verify-email/${token}`);
export const forgotPasswordService = (data) => API.post('/auth/forgot-password', data);
export const resetPasswordService = (data) => API.post('/auth/reset-password', data);

export default API;