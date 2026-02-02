import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Login from 'components/Auth/Login';
import ResetPassword from 'components/Auth/ResetPassword';
import './global.css';

export default function App() {
  return (
    <SafeAreaProvider>
      <Login />
      <StatusBar style="auto" />
    </SafeAreaProvider>
  );
}
