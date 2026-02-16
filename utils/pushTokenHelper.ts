import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BASE_URL } from '../env';

export async function getExpoPushToken() {
  let token;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF231F7C',
    });
  }

  if (Device.isDevice) {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    if (finalStatus !== 'granted') {
      return undefined;
    }

    try {
      const projectId =
        Constants.expoConfig?.extra?.eas?.projectId ??
        Constants.expoConfig?.slug ??
        'calendar-front-mobile-app';
      token = (
        await Notifications.getExpoPushTokenAsync({
          projectId,
        })
      ).data;
    } catch (e) {
      console.error('Error getting push token', e);
    }
  }

  return token;
}

export async function sendPushTokenToServer(token: string, userId: string) {
  try {
    const userToken = await AsyncStorage.getItem('userToken');
    const lang = await AsyncStorage.getItem('app_language');
    // Map app language to locale code: 'English' -> 'en', default 'fr'
    const locale = lang === 'English' ? 'en' : 'fr';

    if (token && userId) {
      await axios.post(
        `${BASE_URL}/api/push-tokens/register`,
        {
          token: token,
          device_name: Device.modelName,
          platform: Platform.OS,
          locale: locale,
        },
        {
          headers: {
            Authorization: `Bearer ${userToken}`,
            'Content-Type': 'application/json',
          },
        }
      );
      console.log('Push token sent to server successfully');
    }
  } catch (error) {
    console.error('Error sending push token to server:', error);
  }
}
