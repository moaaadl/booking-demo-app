import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BASE_URL } from '../env';

export async function getExpoPushToken() {
  let token;

  // Configuration spécifique pour Android (Les chaînes de notification ne sont pas utilisées sur iOS)
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF231F7C',
    });
  }
  // Pour iOS, la configuration se fait lors de la demande de permission ci-dessous

  if (Device.isDevice) {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    if (finalStatus !== 'granted') {
      // alert('Échec de l\'obtention du token pour les notifications push !');
      return undefined;
    }

    try {
      const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.expoConfig?.slug ?? "calendar-front-mobile-app";
      token = (await Notifications.getExpoPushTokenAsync({
        projectId,
      })).data;
    } catch (e) {
      console.error("Erreur lors de la récupération du token", e);
    }
  } else {
    // alert('Vous devez utiliser un appareil physique pour les notifications push');
  }

  return token;
}

export async function sendPushTokenToServer(token: string, userId: string) {
    try {
        const userToken = await AsyncStorage.getItem('userToken');

        if (token && userId) {
            // Le backend utilise $request->user()->id, donc pas besoin d'envoyer explicitement user_id dans le corps si on a le token d'auth
            // Mais le contrôleur attend 'token', 'device_name', 'platform'
            await axios.post(`${BASE_URL}/api/push-tokens/register`, {
                token: token,
                device_name: Device.modelName,
                platform: Platform.OS
            },
            {
                headers: {
                    Authorization: `Bearer ${userToken}`,
                    'Content-Type': 'application/json'
                }
            });
            console.log("Token envoyé au serveur avec succès");
        }
    } catch (error) {
        console.error("Erreur lors de l'envoi du token au serveur :", error);
    }
}
