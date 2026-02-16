import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BASE_URL } from '../env';

// ─── Récupération du token Expo Push ───────────────────────────────
// Configure le canal de notification Android, demande les permissions
// nécessaires, puis retourne le token Expo Push unique de l'appareil
export async function getExpoPushToken() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF231F7C',
    });
  }

  if (!Device.isDevice) return undefined;

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') return undefined;

  try {
    const projectId =
      Constants.expoConfig?.extra?.eas?.projectId ??
      Constants.expoConfig?.slug ??
      'calendar-front-mobile-app';
    return (await Notifications.getExpoPushTokenAsync({ projectId })).data;
  } catch (_) {
    return undefined;
  }
}

// ─── Envoi du token au serveur ─────────────────────────────────────
// Enregistre le token push côté backend avec les infos de l'appareil
// et la langue choisie par l'utilisateur (pour les notifications bilingues)
export async function sendPushTokenToServer(token: string, userId: string) {
  try {
    const userToken = await AsyncStorage.getItem('userToken');
    const lang = await AsyncStorage.getItem('app_language');
    const locale = lang === 'English' ? 'en' : 'fr';

    if (token && userId) {
      await axios.post(
        `${BASE_URL}/api/push-tokens/register`,
        {
          token,
          device_name: Device.modelName,
          platform: Platform.OS,
          locale,
        },
        {
          headers: {
            Authorization: `Bearer ${userToken}`,
            'Content-Type': 'application/json',
          },
        }
      );
    }
  } catch (_) {}
}
