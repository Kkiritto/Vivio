import { apiRequest } from './http.js';

function encodeId(id) {
  return encodeURIComponent(String(id));
}

export function startSession(payload) {
  return apiRequest('/api/sessions', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function getSessionReport(sessionId) {
  return apiRequest(`/api/sessions/${encodeId(sessionId)}`);
}

export function listClientSessions(clientId) {
  return apiRequest(`/api/sessions/client/${encodeId(clientId)}`);
}

export function updateSessionSettings(sessionId, payload) {
  return apiRequest(`/api/sessions/${encodeId(sessionId)}/settings`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function startSessionPause(sessionId, type) {
  return apiRequest(`/api/sessions/${encodeId(sessionId)}/pauses`, {
    method: 'POST',
    body: JSON.stringify({ type }),
  });
}

export function resumeSessionPause(pauseId) {
  return apiRequest(`/api/sessions/pauses/${encodeId(pauseId)}/resume`, {
    method: 'PATCH',
  });
}

export function addSessionNote(sessionId, note) {
  return apiRequest(`/api/sessions/${encodeId(sessionId)}/notes`, {
    method: 'POST',
    body: JSON.stringify({ note }),
  });
}

export function addSessionSud(sessionId, value, status) {
  return apiRequest(`/api/sessions/${encodeId(sessionId)}/sud`, {
    method: 'POST',
    body: JSON.stringify({ value, status }),
  });
}

export function finishSession(sessionId, sudAfter) {
  const query =
    sudAfter === null || sudAfter === undefined
      ? ''
      : `?sudAfter=${encodeURIComponent(String(sudAfter))}`;

  return apiRequest(
    `/api/sessions/${encodeId(sessionId)}/finish${query}`,
    {
      method: 'POST',
    },
  );
}