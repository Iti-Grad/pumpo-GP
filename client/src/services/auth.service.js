import axios from 'axios';

const API = axios.create({
    baseURL: 'http://localhost:8000/api/v1',
    withCredentials: true,
});

export const loginService = (data) => API.post('/auth/login', data);
export const registerService = (data) => API.post('/auth/register', data);
export const logoutService = () => API.post('/auth/logout');

// The code you need to send to your backend
export const googleAuthService = (token) => API.post('/auth/google', { token });
export const googleRegisterService = (token) => API.post('/auth/google/register', { token });
export const facebookAuthService = (token) => API.post('/auth/facebook', { token });
export const facebookRegisterService = (token) => API.post('/auth/facebook/register', { token });
