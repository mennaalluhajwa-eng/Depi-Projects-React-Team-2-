import axios from 'axios';

export const resolveApiBaseUrl = (rawUrl = import.meta.env?.VITE_API_URL) => {
  const configured = typeof rawUrl === 'string' ? rawUrl.trim().replace(/\/+$/, '') : '';
  if (!configured) return '/api';
  return configured.endsWith('/api') ? configured : `${configured}/api`;
};

const API_BASE_URL = resolveApiBaseUrl();

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

// Public client for endpoints that must never send Authorization headers
export const publicApi = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('clarity_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const unwrapEnvelope = (response, fallbackMessage = 'Unexpected server response.') => {
  const payload = response?.data;
  if (!payload || payload.success !== true) {
    const message =
      (typeof payload?.message === 'string' && payload.message.trim()) ||
      (typeof payload?.error === 'string' && payload.error.trim()) ||
      fallbackMessage;
    const err = new Error(message);
    err.status = response?.status || 0;
    err.response = response;
    throw err;
  }
  return payload.data;
};

export const getApiErrorMessage = (error, fallback = 'An unexpected error occurred.') => {
  const backendMessage = error?.response?.data?.message;
  if (typeof backendMessage === 'string' && backendMessage.trim()) {
    return backendMessage.trim();
  }
  const legacyError = error?.response?.data?.error;
  if (typeof legacyError === 'string' && legacyError.trim()) {
    return legacyError.trim();
  }
  if (error?.code === 'ECONNABORTED') {
    return 'The request timed out. Please try again.';
  }
  if (!error?.response && error?.message && error.message !== 'Network Error') {
    return error.message;
  }
  if (!error?.response) {
    return 'Unable to reach the Clarity Studio server. Local guest tools remain available.';
  }
  return fallback;
};
