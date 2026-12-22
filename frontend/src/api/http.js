const TOKEN_STORAGE_KEY = 'vivio-auth-token';
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

export function getAuthToken() {
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function saveAuthToken(token) {
  try {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } catch {
  }
}

export function clearAuthToken() {
  try {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
  }
}

export class ApiError extends Error {
  constructor(message, status = 0, data = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

function getErrorMessage(data, status) {
  if (typeof data === 'string' && data.trim()) {
    return data.trim();
  }

  if (data && typeof data === 'object') {
    const directMessage =
      data.message || data.detail || data.error || data.title;

    if (typeof directMessage === 'string' && directMessage.trim()) {
      return directMessage.trim();
    }

    if (Array.isArray(data.errors) && data.errors.length > 0) {
      return data.errors
        .map((item) => {
          if (typeof item === 'string') return item;
          return item?.defaultMessage || item?.message || '';
        })
        .filter(Boolean)
        .join(' ');
    }

    if (data.errors && typeof data.errors === 'object') {
      return Object.values(data.errors).filter(Boolean).join(' ');
    }
  }

  return `Ошибка запроса к серверу (${status}).`;
}

async function readResponse(response) {
  if (response.status === 204) {
    return null;
  }

  const text = await response.text();

  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

export async function apiRequest(path, options = {}) {
  const { skipAuth = false, ...requestOptions } = options;
  const headers = new Headers(requestOptions.headers || {});

  headers.set('Accept', 'application/json');

  if (
    requestOptions.body &&
    typeof FormData !== 'undefined' &&
    !(requestOptions.body instanceof FormData) &&
    !headers.has('Content-Type')
  ) {
    headers.set('Content-Type', 'application/json');
  }

  const token = getAuthToken();

  if (!skipAuth && token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  let response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...requestOptions,
      headers,
    });
  } catch {
    throw new ApiError(
      'Не удалось соединиться с сервером. Проверьте, что backend запущен.',
    );
  }

  const data = await readResponse(response);

  if (!response.ok) {
    throw new ApiError(
      getErrorMessage(data, response.status),
      response.status,
      data,
    );
  }

  return data;
}