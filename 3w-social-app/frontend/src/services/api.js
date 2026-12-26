import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('3w_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      sessionStorage.removeItem('3w_token');
      sessionStorage.removeItem('3w_user');
    }
    return Promise.reject(error);
  }
);

export function apiError(error) {
  return error?.response?.data?.message || error?.message || 'Something went wrong';
}
