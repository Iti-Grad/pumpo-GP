import axios from 'axios';
import useAuthStore from '../store/auth/authStore';

export const getApiBaseUrl = () => {
  const url = import.meta.env.VITE_API_URL || 'http://localhost:8000';
  if (url.endsWith('/api')) {
    return `${url}/v1`;
  }
  if (url.endsWith('/api/')) {
    return `${url}v1`;
  }
  return `${url.replace(/\/$/, '')}/api/v1`;
};

export const getSocketUrl = () => {
  const url = import.meta.env.VITE_API_URL || 'http://localhost:8000';
  if (url.startsWith('http://') || url.startsWith('https://')) {
    try {
      return new URL(url).origin;
    } catch {
      return url.replace(/\/api\/?$/, '');
    }
  }
  if (url === '/api' || url === '/api/') {
    return '/';
  }
  return url;
};

export const API_BASE_URL = getApiBaseUrl();
export const SOCKET_URL = getSocketUrl();

const API = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

API.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// A 401 from these endpoints means bad credentials or a dead session, so
// refreshing cannot help. Retrying them would loop until the rate limit is hit.
const NO_REFRESH_URLS = ['/auth/login', '/auth/refresh-token'];

API.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const canRefresh = !NO_REFRESH_URLS.includes(originalRequest?.url);
    if (error.response?.status === 401 && canRefresh && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        await API.post('/auth/refresh-token');
        return API(originalRequest);
      } catch {
        useAuthStore.getState().clearAuth();
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default API;
