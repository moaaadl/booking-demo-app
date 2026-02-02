import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import './global.css';
import ResetPassword from 'components/Auth/ResetPassword';

export default function App() {
  return (
    <SafeAreaProvider>
      <ResetPassword />
      <StatusBar style="auto" />
    </SafeAreaProvider>
  );
}
