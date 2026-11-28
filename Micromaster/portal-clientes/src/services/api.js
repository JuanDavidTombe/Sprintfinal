import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

export const b2bPortal = {
  getCatalog: () => api.get('/b2b/catalog'),
  lookupClient: (identifier) => api.get('/b2b/client', { params: { identifier } }),
  createOrder: (payload) => api.post('/b2b/orders', payload),
  assistantChat: (payload) => api.post('/b2b/assistant', payload),
};

export default api;
