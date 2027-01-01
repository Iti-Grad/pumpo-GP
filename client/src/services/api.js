import axios from 'axios';
import useAuthStore from '../store/auth/authStore';
import { decodeJwtPayload } from '../utils/jwt';
import { addTokenRefresh } from './tokenRefresh';

// Online, the website and the API share one address unless VITE_API_URL says otherwise
const DEFAULT_URL = import.meta.env.DEV ? 'http://localhost:8000' : '/api';

export const getApiBaseUrl = () => {
  const url = import.meta.env.VITE_API_URL || DEFAULT_URL;
  if (url.endsWith('/api')) {
    return `${url}/v1`;
  }
  if (url.endsWith('/api/')) {
    return `${url}v1`;
  }
  return `${url.replace(/\/$/, '')}/api/v1`;
};

export const getSocketUrl = () => {
  const url = import.meta.env.VITE_API_URL || DEFAULT_URL;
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

addTokenRefresh(API, {
  getToken: () => useAuthStore.getState().token,
  acceptToken: (token) => {
    const { user, setToken } = useAuthStore.getState();
    // The refresh cookie is shared by all tabs, so it can belong to another account by now
    if (user?._id && decodeJwtPayload(token)?._id !== user._id) return false;
    setToken(token);
    return true;
  },
  onSessionEnded: () => {
    useAuthStore.getState().clearAuth();
    window.location.href = '/login';
  },
});

export default API;
