const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8000/api').replace(/\/$/, '');

const buildUrl = (path) => {
  if (!path) return API_BASE_URL;
  if (path.startsWith('http')) return path;
  return `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
};

export async function apiFetch(path, { method = 'GET', data, token, headers = {}, skipAuth } = {}) {
  const url = buildUrl(path);
  const finalHeaders = { ...headers };

  if (token && !skipAuth) {
    finalHeaders.Authorization = `Bearer ${token}`;
  }

  const options = {
    method,
    headers: finalHeaders,
  };

  if (data !== undefined) {
    if (data instanceof FormData) {
      options.body = data;
    } else if (data instanceof URLSearchParams) {
      options.body = data;
      options.headers['Content-Type'] = 'application/x-www-form-urlencoded';
    } else {
      options.body = JSON.stringify(data);
      options.headers['Content-Type'] = 'application/json';
    }
  }

  const response = await fetch(url, options);
  const contentType = response.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');
  const payload = isJson ? await response.json() : await response.text();

  if (!response.ok) {
    const message =
      (isJson && (payload?.detail || payload?.message)) ||
      (typeof payload === 'string' ? payload : 'Error en la solicitud');
    throw new Error(message);
  }

  return payload;
}

export function getApiBaseUrl() {
  return API_BASE_URL;
}
