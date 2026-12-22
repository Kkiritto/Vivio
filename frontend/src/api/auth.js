import { apiRequest } from './http.js';

export function register({ email, password }) {
  return apiRequest('/api/auth/register', {
    method: 'POST',
    skipAuth: true,
    body: JSON.stringify({ email, password }),
  });
}

export function login({ email, password }) {
  return apiRequest('/api/auth/login', {
    method: 'POST',
    skipAuth: true,
    body: JSON.stringify({ email, password }),
  });
}

export function getCurrentUser() {
  return apiRequest('/api/auth/me');
}