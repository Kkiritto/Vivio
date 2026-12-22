import { apiRequest } from './http.js';

function encodeId(id) {
  return encodeURIComponent(String(id));
}

export function listClients() {
  return apiRequest('/api/clients');
}

export function getClient(clientId) {
  return apiRequest(`/api/clients/${encodeId(clientId)}`);
}

export function createClient({ fullName, goalOfTherapy }) {
  return apiRequest('/api/clients', {
    method: 'POST',
    body: JSON.stringify({
      fullName,
      goalOfTherapy,
    }),
  });
}