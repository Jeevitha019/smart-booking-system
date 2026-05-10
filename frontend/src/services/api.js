import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
});

export const getExperts = (params) => api.get('/experts', { params });
export const getExpertById = (id) => api.get(`/experts/${id}`);
export const createBooking = (data) => api.post('/bookings', data);
export const getMyBookings = (email) => api.get(`/bookings?email=${email}`);

export default api;
