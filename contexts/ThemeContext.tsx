import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ─── Types ─────────────────────────────────────────────────────────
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

// ─── Palettes de couleurs ──────────────────────────────────────────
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

// ─── Contexte de thème ─────────────────────────────────────────────
// Gère le mode clair/sombre de l'application
// La préférence est sauvegardée dans AsyncStorage pour persister
type ThemeContextValue = {
  theme: ThemeMode;
  isDark: boolean;
  colors: ThemeColors;
  setTheme: (mode: ThemeMode) => void;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>('light');

  // Chargement du thème sauvegardé au démarrage
  useEffect(() => {
    AsyncStorage.getItem('theme').then((saved) => {
      if (saved === 'dark' || saved === 'light') setThemeState(saved);
    });
  }, []);

  // Changement de thème avec sauvegarde automatique
  const setTheme = (mode: ThemeMode) => {
    setThemeState(mode);
    AsyncStorage.setItem('theme', mode).catch(() => {});
  };

  const toggleTheme = () => setTheme(theme === 'dark' ? 'light' : 'dark');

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

// ─── Hook d'accès ──────────────────────────────────────────────────
export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme doit être utilisé dans un ThemeProvider');
  return ctx;
}
