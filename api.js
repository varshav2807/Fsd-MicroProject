import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api'
});

// Add token to requests
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth Endpoints
export const registerUser = (name, email, password, role) =>
  API.post('/auth/register', { name, email, password, role });

export const loginUser = (email, password) =>
  API.post('/auth/login', { email, password });

// Issue Endpoints
export const createIssue = (formData) =>
  API.post('/issues/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });

export const getIssues = () =>
  API.get('/issues/');

export const getIssueById = (id) =>
  API.get(`/issues/${id}`);

export const updateIssue = (id, data) =>
  API.put(`/issues/${id}`, data);

export const deleteIssue = (id) =>
  API.delete(`/issues/${id}`);

export const addComment = (id, text) =>
  API.post(`/issues/${id}/comment`, { text });

export const getIssuesByCategory = (category) =>
  API.get(`/issues/category/${category}`);

// Admin Endpoints
export const getAnalytics = () =>
  API.get('/admin/analytics');

export const getStaff = () =>
  API.get('/admin/staff');

export const createStaff = (name, email, password) =>
  API.post('/admin/staff', { name, email, password });

export const deleteStaff = (id) =>
  API.delete(`/admin/staff/${id}`);

export const assignIssue = (issueId, staffId, priority) =>
  API.post('/admin/assign-issue', { issueId, staffId, priority });

export const getStaffWorkload = () =>
  API.get('/admin/staff-workload');

export default API;
