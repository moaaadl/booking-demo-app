import { StatusBar } from 'expo-status-bar';
import './global.css';
import Profil from 'components/Profil/profil';
import { LanguageProvider } from './contexts/LanguageContext';

export default function App() {
  return (
    <LanguageProvider>
      <Profil />
      <StatusBar style="light" />
    </LanguageProvider>
  );
}
