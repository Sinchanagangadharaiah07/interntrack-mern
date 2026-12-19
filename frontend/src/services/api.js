import axios from 'axios';

const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();
const defaultApiUrl = import.meta.env.DEV
  ? 'http://localhost:5000/api'
  : 'https://interntrack-mern-q68h.onrender.com/api';
const apiOrigin = (configuredApiUrl || defaultApiUrl)
  .replace(/\/+$/, '')
  .replace(/(?:\/api)+$/i, '');

const api = axios.create({
  baseURL: `${apiOrigin}/api`
});

api.interceptors.request.use((config) => {
  const token = typeof window !== 'undefined'
    ? window.localStorage.getItem('interntrack_token')
    : null;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || '';
    const isAuthSubmission = /\/auth\/(login|register)\/?$/.test(url);
    if (error.response?.status === 401 && !isAuthSubmission && typeof window !== 'undefined') {
      window.localStorage.removeItem('interntrack_token');
      window.dispatchEvent(new Event('interntrack:unauthorized'));
    }
    return Promise.reject(error);
  }
);

export default api;
