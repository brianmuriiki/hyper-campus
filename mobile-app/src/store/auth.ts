import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { create } from 'zustand';
import { API_BASE_URL, OAUTH_BASE_URL, apiRequest, getApiAccessToken, setApiAccessToken } from '@/src/api/client';
import { clearRefreshToken, getRefreshToken, setRefreshToken } from '@/src/auth/tokenStorage';
import { markOnboardingPending } from '@/src/onboarding';

export type User = {
  id: string; name: string; email: string; student_email?: string | null;
  campus?: string | null; admission_number?: string | null; year_of_study?: number | null;
  course?: string | null; phone_number?: string | null; id_number?: string | null;
  profile_picture_url?: string | null; role?: string;
  created_at?: string;
};
type SessionResponse = { user: User; token: string; refreshToken: string; expiresIn: number };
type Credentials = { identifier: string; password: string };

type AuthState = {
  user: User | null; accessToken: string | null; ready: boolean;
  restore: () => Promise<void>;
  login: (credentials: Credentials) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  register: (data: Record<string, string | number>) => Promise<void>;
  updateProfile: (data: Record<string, string | number | null>) => Promise<void>;
  logout: () => Promise<void>;
};

async function saveSession(session: SessionResponse) {
  await setRefreshToken(session.refreshToken);
  return { user: session.user, accessToken: session.token };
}

let restoreInFlight: Promise<void> | null = null;

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null, accessToken: null, ready: false,
  restore: () => {
    if (get().ready) return Promise.resolve();
    if (restoreInFlight) return restoreInFlight;
    restoreInFlight = (async () => {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8_000);
      try {
        const refreshToken = await getRefreshToken();
        if (!refreshToken) return;
        const session = await apiRequest<SessionResponse>('/auth/refresh', {
          method: 'POST', body: JSON.stringify({ refreshToken }),
          signal: controller.signal,
        });
        const saved = await saveSession(session); setApiAccessToken(saved.accessToken); set(saved);
      } catch {
        try { await clearRefreshToken(); } catch { /* Storage can be unavailable in private browser modes. */ }
      } finally {
        clearTimeout(timeout);
        set({ ready: true });
        restoreInFlight = null;
      }
    })();
    return restoreInFlight;
  },
  login: async ({ identifier, password }) => {
    const session = await apiRequest<SessionResponse>('/auth/login', {
      method: 'POST', body: JSON.stringify({ identifier, password }),
    });
    const saved = await saveSession(session); setApiAccessToken(saved.accessToken); set(saved);
  },
  loginWithGoogle: async () => {
    // Keep this identical to MOBILE_OAUTH_REDIRECT_URI on the API.
    const redirectUri = 'hypercampus://auth';
    const authUrl = `${OAUTH_BASE_URL}/auth/google?redirect_uri=${encodeURIComponent(redirectUri)}`;
    const result = await WebBrowser.openAuthSessionAsync(authUrl, redirectUri);
    if (result.type !== 'success' || !result.url) {
      if (result.type === 'cancel' || result.type === 'dismiss') throw new Error('Google sign-in was cancelled.');
      throw new Error(`Google sign-in could not be completed (${result.type}).`);
    }
    const params = Linking.parse(result.url).queryParams || {};
    if (typeof params.oauth_error === 'string') throw new Error(params.oauth_error);
    if (typeof params.oauth_code !== 'string') throw new Error('Google sign-in did not return a session code.');
    const session = await apiRequest<SessionResponse>('/auth/google/exchange', { method: 'POST', body: JSON.stringify({ code: params.oauth_code }) });
    const createdAt = Date.parse(session.user.created_at || '');
    if (Number.isFinite(createdAt) && Date.now() - createdAt >= -60_000 && Date.now() - createdAt < 10 * 60_000) {
      await markOnboardingPending(session.user.id);
    }
    const saved = await saveSession(session); setApiAccessToken(saved.accessToken); set(saved);
  },
  register: async (data) => {
    const session = await apiRequest<SessionResponse>('/auth/register', {
      method: 'POST', body: JSON.stringify(data),
    });
    await markOnboardingPending(session.user.id);
    const saved = await saveSession(session); setApiAccessToken(saved.accessToken); set(saved);
  },
  updateProfile: async (data) => {
    const accessToken = getApiAccessToken() || get().accessToken;
    if (!accessToken) throw new Error('Sign in to continue.');
    const result = await apiRequest<{ user: User }>('/users/me', {
      method: 'PATCH', body: JSON.stringify(data),
    }, accessToken);
    set({ user: result.user });
  },
  logout: async () => {
    const refreshToken = await getRefreshToken();
    try {
      if (refreshToken) await apiRequest('/auth/logout', { method: 'POST', body: JSON.stringify({ refreshToken }) });
    } catch {
      // Sign out locally even when the server cannot be reached.
    } finally {
      await clearRefreshToken();
      setApiAccessToken(null);
      set({ user: null, accessToken: null });
    }
  },
}));

export function isProfileComplete(user: User | null) {
  return !!user && ['campus', 'admission_number', 'year_of_study', 'course', 'phone_number', 'id_number']
    .every((key) => user[key as keyof User] !== null && user[key as keyof User] !== undefined && user[key as keyof User] !== '');
}
