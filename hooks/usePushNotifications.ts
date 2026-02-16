import { useState, useEffect, useRef } from 'react';
import * as Notifications from 'expo-notifications';
import { useRouter } from 'expo-router';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getExpoPushToken, sendPushTokenToServer } from '../utils/pushTokenHelper';

Notifications.setNotificationHandler({
  handleNotification: async (notification) => {
    // Check if user has disabled push notifications in profile
    let showAlert = true;
    try {
      const pushEnabled = await AsyncStorage.getItem('push_notifications_enabled');
      if (pushEnabled === 'false') {
        showAlert = false;
      }
    } catch (e) {
      // Default to showing
    }

    // Handle foreground notifications in the correct language
    if (showAlert) {
      try {
        const lang = await AsyncStorage.getItem('app_language');
        if (lang === 'English') {
          const data = notification.request.content.data;
          if (data?.title_en && data?.body_en) {
            notification.request.content.title = String(data.title_en);
            notification.request.content.body = String(data.body_en);
          }
        }
      } catch (e) {
        // Silently ignore
      }
    }

    return {
      shouldShowAlert: showAlert,
      shouldPlaySound: showAlert,
      shouldSetBadge: false,
      shouldShowBanner: showAlert,
      shouldShowList: showAlert,
    };
  },
});

/**
 * Re-registers the push token with the updated locale.
 * Call this whenever the user changes their language preference.
 */
export async function refreshPushTokenLocale() {
  try {
    const token = await AsyncStorage.getItem('expoPushToken');
    const userId = await AsyncStorage.getItem('userId');
    if (token && userId) {
      await sendPushTokenToServer(token, userId);
    }
  } catch (e) {
    console.error('Error refreshing push token locale:', e);
  }
}

export function usePushNotifications() {
  const [expoPushToken, setExpoPushToken] = useState<string | undefined>('');
  const [notification, setNotification] = useState<Notifications.Notification | undefined>(
    undefined
  );

  const notificationListener = useRef<Notifications.Subscription>(undefined);
  const responseListener = useRef<Notifications.Subscription>(undefined);
  const router = useRouter();

  useEffect(() => {
    getExpoPushToken().then(async (token) => {
      setExpoPushToken(token);
      if (token) {
        try {
          // Persist token locally so we can re-register when locale changes
          await AsyncStorage.setItem('expoPushToken', token);
          const userId = await AsyncStorage.getItem('userId');
          if (userId) {
            await sendPushTokenToServer(token, userId);
          }
        } catch (e) {
          console.error('Error registering push token', e);
        }
      }
    });

    notificationListener.current = Notifications.addNotificationReceivedListener((notification) => {
      setNotification(notification);
      console.log('Notification received:', notification);
    });

    responseListener.current = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data;
      console.log('Notification response received:', data);

      if (data && data.screen === 'Reservation') {
        // router.push('/(tabs)/reservations');
      }
    });

    return () => {
      if (notificationListener.current) notificationListener.current.remove();
      if (responseListener.current) responseListener.current.remove();
    };
  }, []);

  return {
    expoPushToken,
    notification,
  };
}
