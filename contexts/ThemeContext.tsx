import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type ThemeMode = 'light' | 'dark';

export type ThemeColors = {
  background: string;
  surface: string;
  card: string;
  border: string;
  text: string;
  subtext: string;
  muted: string;
  accent: string;
  accentMuted: string;
};

type ThemeContextValue = {
  theme: ThemeMode;
  isDark: boolean;
  colors: ThemeColors;
  setTheme: (mode: ThemeMode) => void;
  toggleTheme: () => void;
};

const lightColors: ThemeColors = {
  background: '#f8fafc',
  surface: '#f9fafb',
  card: '#ffffff',
  border: '#e5e7eb',
  text: '#0f172a',
  subtext: '#475569',
  muted: '#94a3b8',
  accent: '#9322e2',
  accentMuted: '#c084fc',
};

const darkColors: ThemeColors = {
  background: '#000000',
  surface: '#0a0a0a',
  card: '#121212',
  border: '#1f1f1f',
  text: '#f5f5f5',
  subtext: '#a0a0a0',
  muted: '#6b6b6b',
  accent: '#9322e2',
  accentMuted: '#c084fc',
};

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>('light');

  useEffect(() => {
    const loadTheme = async () => {
      const saved = await AsyncStorage.getItem('theme');
      if (saved === 'dark' || saved === 'light') {
        setThemeState(saved);
      } else {
        // No saved preference — persist the default
        await AsyncStorage.setItem('theme', 'light');
      }
    };
    loadTheme();
  }, []);

  const setTheme = (mode: ThemeMode) => {
    setThemeState(mode);
    AsyncStorage.setItem('theme', mode).catch(() => {});
  };

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const value = useMemo(
    () => ({
      theme,
      isDark: theme === 'dark',
      colors: theme === 'dark' ? darkColors : lightColors,
      setTheme,
      toggleTheme,
    }),
    [theme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
}
