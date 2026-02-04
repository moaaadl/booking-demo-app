import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LanguageProvider } from '../contexts/LanguageContext';
import '../global.css'; // Your global styles

export default function RootLayout() {
  return (
    <LanguageProvider>
      <SafeAreaProvider>
        <Stack
          screenOptions={{
            headerShown: false, // Hides the header for all screens
            //   animation: 'fade', // Makes switching screens smooth
          }}
        />
        <StatusBar style="dark" />
      </SafeAreaProvider>
    </LanguageProvider>
  );
}
