/**
 * Centralized API client for ChronicOne React Frontend.
 * Preserves same-origin HttpOnly cookie sessions (credentials: 'same-origin')
 * and CSRF header (X-Requested-With: 'XMLHttpRequest').
 * Strictly ZERO localStorage or sessionStorage usage.
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

let unauthorizedHandler = null;

export function setUnauthorizedHandler(fn) {
  unauthorizedHandler = fn;
}

export async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const method = (options.method || 'GET').toUpperCase();
  const headers = {
    Accept: 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
    ...(options.headers || {}),
  };

  let body = options.body;
  if (body && typeof body === 'object' && !(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(body);
  }

  try {
    const response = await fetch(url, {
      method,
      headers,
      body,
      credentials: 'same-origin',
    });

    if (response.status === 401 && !options.skipUnauthorizedHandler && unauthorizedHandler) {
      unauthorizedHandler();
    }

    let data = null;
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      data = await response.json();
    } else {
      const text = await response.text();
      data = text ? { raw: text } : {};
    }

    if (!response.ok) {
      const errorMessage =
        data && (data.error || data.message)
          ? data.error || data.message
          : `Request failed with status ${response.status}`;
      const error = new Error(errorMessage);
      error.status = response.status;
      error.data = data;
      throw error;
    }

    return data;
  } catch (err) {
    if (!err.status) {
      err.status = 0;
      err.isNetworkError = true;
      err.message =
        err.message || 'Unable to connect to ChronicOne server. Please verify your connection.';
    }
    throw err;
  }
}

export const api = {
  request,
  get: (endpoint, headers, opts = {}) => request(endpoint, { ...opts, method: 'GET', headers }),
  post: (endpoint, body, headers, opts = {}) =>
    request(endpoint, { ...opts, method: 'POST', body, headers }),
  put: (endpoint, body, headers, opts = {}) =>
    request(endpoint, { ...opts, method: 'PUT', body, headers }),
  patch: (endpoint, body, headers, opts = {}) =>
    request(endpoint, { ...opts, method: 'PATCH', body, headers }),
  delete: (endpoint, headers, opts = {}) =>
    request(endpoint, { ...opts, method: 'DELETE', headers }),
};

export default api;
