import axios from 'axios';

const API_BASE_URL = 'http://localhost:5015/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const venueService = {
  getAll: () => apiClient.get('/venues').then(res => res.data),
  getById: (id) => apiClient.get(`/venues/${id}`).then(res => res.data),
  create: (data) => apiClient.post('/venues', data).then(res => res.data),
  update: (id, data) => apiClient.put(`/venues/${id}`, data).then(res => res.data),
  delete: (id) => apiClient.delete(`/venues/${id}`).then(res => res.data),
};

export const eventService = {
  getAll: () => apiClient.get('/events').then(res => res.data),
  getById: (id) => apiClient.get(`/events/${id}`).then(res => res.data),
  create: (data) => apiClient.post('/events', data).then(res => res.data),
  update: (id, data) => apiClient.put(`/events/${id}`, data).then(res => res.data),
  delete: (id) => apiClient.delete(`/events/${id}`).then(res => res.data),
  search: (params) => {
    // params can contain { name, category, date }
    const query = new URLSearchParams();
    if (params.name) query.append('name', params.name);
    if (params.category) query.append('category', params.category);
    if (params.date) query.append('date', params.date);
    
    return apiClient.get(`/events/search?${query.toString()}`).then(res => res.data);
  },
};

export const customerService = {
  getAll: () => apiClient.get('/customers').then(res => res.data),
  getById: (id) => apiClient.get(`/customers/${id}`).then(res => res.data),
  create: (data) => apiClient.post('/customers', data).then(res => res.data),
  update: (id, data) => apiClient.put(`/customers/${id}`, data).then(res => res.data),
  delete: (id) => apiClient.delete(`/customers/${id}`).then(res => res.data),
  login: (email) => apiClient.post('/customers/login', { email }).then(res => res.data),
};

export const bookingService = {
  getAll: (filters = {}) => {
    const query = new URLSearchParams();
    if (filters.eventId) query.append('eventId', filters.eventId);
    if (filters.customerId) query.append('customerId', filters.customerId);
    if (filters.status) query.append('status', filters.status);
    return apiClient.get(`/bookings?${query.toString()}`).then(res => res.data);
  },
  getById: (id) => apiClient.get(`/bookings/${id}`).then(res => res.data),
  create: (data) => apiClient.post('/bookings', data).then(res => res.data), // data: { eventId, customerId, numberOfTickets, paymentMethod }
  cancel: (id) => apiClient.post(`/bookings/${id}/cancel`).then(res => res.data),
};

export const paymentService = {
  getAll: () => apiClient.get('/payments').then(res => res.data),
  getById: (id) => apiClient.get(`/payments/${id}`).then(res => res.data),
  getByBookingId: (bookingId) => apiClient.get(`/payments/booking/${bookingId}`).then(res => res.data),
};

export default apiClient;
