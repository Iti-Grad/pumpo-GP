import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:8000/api/v1',
  withCredentials: true,
});

// Refresh Token Interceptor
API.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        await API.post('/auth/refresh-token');
        return API(originalRequest);
      } catch {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
    }

    return Promise.reject(error);
  }
);

export const loginService = (data) => API.post('/auth/login', data);
export const registerService = (data) => API.post('/auth/register', data);
export const logoutService = () => API.post('/auth/logout');
export const googleAuthService = (token) => API.post('/auth/google', { token });
export const verifyEmailService = (token) => API.get(`/auth/verify-email/${token}`);