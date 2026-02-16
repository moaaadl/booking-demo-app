import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LanguageProvider } from '../contexts/LanguageContext';
import { ThemeProvider, useTheme } from '../contexts/ThemeContext';
import { usePushNotifications } from '../hooks/usePushNotifications';

import '../global.css';

// ─── Layout interne avec barre d'état et notifications ─────────────
function LayoutWithStatusBar() {
  const { isDark } = useTheme();
  usePushNotifications();

  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="register" />
        <Stack.Screen name="reset" />
        <Stack.Screen name="(tabs)" />
      </Stack>
      <StatusBar style={isDark ? 'light' : 'dark'} />
    </>
  );
}

// ─── Layout racine ─────────────────────────────────────────────────
// Enveloppe l'application avec les fournisseurs de contexte
// (thème, langue, zone sécurisée)
export default function RootLayout() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <SafeAreaProvider>
          <LayoutWithStatusBar />
        </SafeAreaProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
