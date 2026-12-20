import * as SecureStore from 'expo-secure-store';
import { create } from 'zustand';

export type ThemeMode = 'light' | 'dark' | 'system';
type ThemeState = {
  mode: ThemeMode;
  ready: boolean;
  initialize: () => Promise<void>;
  setMode: (mode: ThemeMode) => Promise<void>;
};

let initialization: Promise<void> | null = null;

export const useThemeStore = create<ThemeState>((set) => ({
  mode: 'system',
  ready: false,
  initialize: () => {
    if (initialization) return initialization;
    initialization = (async () => {
      try {
        const saved = await SecureStore.getItemAsync('hyper-campus-theme');
        if (saved === 'light' || saved === 'dark' || saved === 'system') set({ mode: saved });
      } catch {
        // Fall back to the device color scheme if secure storage is unavailable.
      } finally {
        set({ ready: true });
      }
    })();
    return initialization;
  },
  setMode: async (mode) => {
    set({ mode });
    try { await SecureStore.setItemAsync('hyper-campus-theme', mode); } catch { /* Keep the in-memory choice for this run. */ }
  },
}));
