import axios from 'axios';

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/+$/, '');

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    Accept: 'application/json',
  },
});

export const extractErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  if (error?.response?.data) {
    const data = error.response.data;
    if (typeof data === 'object' && data.message) {
      return data.message;
    }
  }
  if (error?.code === 'ECONNABORTED') {
    return 'The request timed out. Please check your connection and try again.';
  }
  if (error?.message === 'Network Error') {
    return 'Unable to reach the server. Please verify the backend is running.';
  }
  return fallback;
};

export default api;
