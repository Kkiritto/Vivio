import { apiRequest } from './http.js';

function encodeId(id) {
  return encodeURIComponent(String(id));
}

function getClientPhobiasPath(clientId) {
  return `/api/clients/${encodeId(clientId)}/phobias`;
}

export function listClientPhobias(clientId) {
  return apiRequest(getClientPhobiasPath(clientId));
}

export function createClientPhobia(clientId, { type, stepOrder, preset }) {
  return apiRequest(getClientPhobiasPath(clientId), {
    method: 'POST',
    body: JSON.stringify({
      type,
      stepOrder,
      preset,
    }),
  });
}

export function deleteClientPhobia(clientId, phobiaId) {
  return apiRequest(
    `${getClientPhobiasPath(clientId)}/${encodeId(phobiaId)}`,
    {
      method: 'DELETE',
    },
  );
}