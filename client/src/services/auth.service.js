import API from './api';

export { API };

export const loginService = (data) => API.post('/auth/login', data);
export const registerService = (data) => API.post('/auth/register', data);
export const logoutService = () => API.post('/auth/logout');
export const verifyEmailService = (token) => API.post('/auth/verify-email', { token });
export const resendVerificationService = (email) => API.post('/auth/resend-verification', { email });
export const changePasswordService = (data) => API.post('/auth/change-password', data);
export const forgotPasswordService = (data) => API.post('/auth/forgot-password', data);
export const resetPasswordService = (data) => API.post('/auth/reset-password', data);

export default API;