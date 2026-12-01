/* ==========================================================================
   SIGAN-MERCED — CLIENTE HTTP REST PARA NESTJS API (/api/v1)
   Gestiona JWT, Refresh Token y detección automática de API activa
   ========================================================================== */

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? 'http://localhost:3000/api/v1' : '/api/v1');
const TOKEN_KEY = 'sigan_merced_jwt_access';
const REFRESH_KEY = 'sigan_merced_jwt_refresh';

export function getApiBaseUrl() {
  return API_BASE_URL;
}

export function getStoredJwt() {
  return localStorage.getItem(TOKEN_KEY) || '';
}

export function setStoredTokens(accessToken, refreshToken = '') {
  if (accessToken) localStorage.setItem(TOKEN_KEY, accessToken);
  if (refreshToken) localStorage.setItem(REFRESH_KEY, refreshToken);
}

export function clearStoredTokens() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_KEY);
}

export async function apiRequest(path, options = {}) {
  const token = getStoredJwt();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), options.timeoutMs || 3500);

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
      signal: controller.signal
    });
    clearTimeout(timeout);

    if (response.status === 204) return { ok: true, data: null };
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      return {
        ok: false,
        status: response.status,
        error: data?.message || `Error HTTP ${response.status}`
      };
    }

    return { ok: true, status: response.status, data };
  } catch (err) {
    clearTimeout(timeout);
    return {
      ok: false,
      offline: true,
      error: err?.name === 'AbortError' ? 'Tiempo de espera agotado' : 'Backend NestJS no disponible'
    };
  }
}

export async function checkBackendHealth() {
  const res = await apiRequest('/institucion', { method: 'GET', timeoutMs: 2000 });
  return Boolean(res.ok);
}
