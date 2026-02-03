import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Login from 'components/Auth/Login';
import ResetPassword from 'components/Auth/ResetPassword';
import Calendar from 'components/Booking/Calendar';
import './global.css';

export default function App() {
  return (
    <SafeAreaProvider>
      <Calendar />
      <StatusBar style="auto" />
    </SafeAreaProvider>
  );
}
