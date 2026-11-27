import axios from 'axios';

export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');

const http = axios.create({ baseURL: API_URL, timeout: 10000 });

// Turns any Axios failure into { status, message, errors } that the pages can show.
http.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (axios.isCancel(error)) return Promise.reject(error);
    const body = error.response?.data;
    return Promise.reject({
      status: error.response?.status ?? 0,
      message: body?.message ?? 'Cannot reach the API. Start the Express server, then try again.',
      errors: body?.errors ?? {},
    });
  }
);

export const api = {
  list: (params, signal) => http.get('/items', { params, signal }),
  get: (id, signal) => http.get(`/items/${encodeURIComponent(id)}`, { signal }),
  create: (data) => http.post('/items', data),
  update: (id, data) => http.put(`/items/${id}`, data),
  setStatus: (id, status) => http.patch(`/items/${id}/status`, { status }),
  remove: (id) => http.delete(`/items/${id}`),
  stats: (signal) => http.get('/items/stats', { signal }),
  meta: () => http.get('/meta'),
};
