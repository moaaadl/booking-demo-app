import { StatusBar } from 'expo-status-bar';
import Register from './components/Auth/Register';

import './global.css';

export default function App() {
  return (
    <>
      <Register />
      <StatusBar style="light" />
    </>
  );
}
