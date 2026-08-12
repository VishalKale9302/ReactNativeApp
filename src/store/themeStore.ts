import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Appearance } from 'react-native';
import { darkTheme, lightTheme, ThemeColors } from '@/theme/colors';
import { STORAGE_KEYS } from '@/utils/constants';

interface ThemeState {
  mode: 'light' | 'dark';
  colors: ThemeColors;
  hydrated: boolean;
  hydrate: () => Promise<void>;
  toggleTheme: () => void;
  setMode: (mode: 'light' | 'dark') => void;
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  mode: Appearance.getColorScheme() === 'light' ? 'light' : 'dark',
  colors: Appearance.getColorScheme() === 'light' ? lightTheme : darkTheme,
  hydrated: false,
  hydrate: async () => {
    try {
      const saved = await AsyncStorage.getItem(STORAGE_KEYS.THEME);
      if (saved === 'light' || saved === 'dark') {
        set({ mode: saved, colors: saved === 'light' ? lightTheme : darkTheme });
      }
    } finally {
      set({ hydrated: true });
    }
  },
  toggleTheme: () => {
    const next = get().mode === 'dark' ? 'light' : 'dark';
    set({ mode: next, colors: next === 'light' ? lightTheme : darkTheme });
    AsyncStorage.setItem(STORAGE_KEYS.THEME, next).catch(() => {});
  },
  setMode: (mode) => {
    set({ mode, colors: mode === 'light' ? lightTheme : darkTheme });
    AsyncStorage.setItem(STORAGE_KEYS.THEME, mode).catch(() => {});
  },
}));
