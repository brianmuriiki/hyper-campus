import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const PENDING_PREFIX = 'hyper-campus.onboarding-pending:';

async function read(key: string) {
  if (Platform.OS === 'web') return typeof window === 'undefined' ? null : window.localStorage.getItem(key);
  return SecureStore.getItemAsync(key);
}

async function write(key: string, value: string | null) {
  if (Platform.OS === 'web') {
    if (typeof window === 'undefined') return;
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
    return;
  }
  if (value === null) await SecureStore.deleteItemAsync(key);
  else await SecureStore.setItemAsync(key, value);
}

export function markOnboardingPending(userId: string) {
  return write(`${PENDING_PREFIX}${userId}`, 'true').catch(() => undefined);
}

export async function isOnboardingPending(userId: string) {
  try {
    return (await read(`${PENDING_PREFIX}${userId}`)) === 'true';
  } catch {
    return false;
  }
}

export function completeOnboarding(userId: string) {
  return write(`${PENDING_PREFIX}${userId}`, null).catch(() => undefined);
}
