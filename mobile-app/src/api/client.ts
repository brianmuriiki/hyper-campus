import { clearRefreshToken, getRefreshToken, setRefreshToken } from '@/src/auth/tokenStorage';

const configuredApiUrl = process.env.EXPO_PUBLIC_API_URL;

export const API_BASE_URL = (configuredApiUrl || 'https://hyper-campus-service.onrender.com/api/v1')
  .replace(/\/$/, '');
export const OAUTH_BASE_URL = (process.env.EXPO_PUBLIC_OAUTH_URL || 'https://hyper-campus.vercel.app/api/v1')
  .replace(/\/$/, '');
let currentAccessToken: string | null = null;
export function setApiAccessToken(token: string | null) { currentAccessToken = token; }
export function getApiAccessToken() { return currentAccessToken; }
let refreshInFlight: Promise<string | null> | null = null;

async function refreshAccessToken() {
  if (!refreshInFlight) refreshInFlight = (async () => {
    const refreshToken = await getRefreshToken();
    if (!refreshToken) return null;
    const response = await fetch(`${API_BASE_URL}/auth/refresh`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ refreshToken }) });
    const payload = await response.json().catch(() => null);
    if (!response.ok || !payload?.token || !payload?.refreshToken) {
      await clearRefreshToken(); currentAccessToken = null; return null;
    }
    await setRefreshToken(payload.refreshToken);
    currentAccessToken = payload.token;
    return currentAccessToken;
  })().finally(() => { refreshInFlight = null; });
  return refreshInFlight;
}

export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

export async function apiRequest<T>(path: string, init: RequestInit = {}, accessToken?: string): Promise<T> {
  const headers = new Headers(init.headers);
  const bearer = path.startsWith('/auth/') ? null : accessToken || currentAccessToken;
  if (bearer) headers.set('Authorization', `Bearer ${bearer}`);
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, { ...init, headers });
    if (response.status === 401 && bearer && !path.endsWith('/auth/refresh')) {
      const refreshed = await refreshAccessToken();
      if (refreshed) {
        headers.set('Authorization', `Bearer ${refreshed}`);
        response = await fetch(`${API_BASE_URL}${path}`, { ...init, headers });
      }
    }
  } catch {
    throw new ApiError('Could not connect. Check your internet connection and try again.', 0, 'network_error');
  }

  if (response.status === 204) return undefined as T;

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(
      payload?.error?.message || `Request failed (${response.status}).`,
      response.status,
      payload?.error?.code,
    );
  }
  return payload as T;
}
