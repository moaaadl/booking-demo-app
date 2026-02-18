import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ─── Types ─────────────────────────────────────────────────────────
export type AppLanguage = 'Français' | 'English';

type LanguageContextValue = {
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  initializing: boolean;
};

// ─── Contexte de langue ────────────────────────────────────────────
// Gère la langue active de l'application (français par défaut)
// La préférence est sauvegardée dans AsyncStorage pour persister
// entre les sessions
const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<AppLanguage>('Français');
  const [initializing, setInitializing] = useState(true);

  // Chargement de la langue sauvegardée au démarrage
  useEffect(() => {
    AsyncStorage.getItem('app_language')
      .then((saved) => {
        if (saved === 'Français' || saved === 'English') setLanguageState(saved);
      })
      .finally(() => setInitializing(false));
  }, []);

  // Changement de langue avec sauvegarde automatique
  const setLanguage = (lang: AppLanguage) => {
    setLanguageState(lang);
    AsyncStorage.setItem('app_language', lang).catch(() => {});
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, initializing }}>
      {children}
    </LanguageContext.Provider>
  );
}

// ─── Hook d'accès ──────────────────────────────────────────────────
export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage doit être utilisé dans un LanguageProvider');
  return ctx;
}
