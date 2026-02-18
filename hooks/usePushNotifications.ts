import { useState, useEffect, useRef } from 'react';
import * as Notifications from 'expo-notifications';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getExpoPushToken, sendPushTokenToServer } from '../utils/pushTokenHelper';

// ─── Gestionnaire de notifications ─────────────────────────────────
// Intercepte chaque notification entrante pour :
// 1. Vérifier si l'utilisateur a activé les notifications push
// 2. Adapter la langue du contenu (français ou anglais)
Notifications.setNotificationHandler({
  handleNotification: async (notification) => {
    let afficher = true;

    try {
      const pushActive = await AsyncStorage.getItem('push_notifications_enabled');
      if (pushActive === 'false') afficher = false;
    } catch (_) {}

    if (afficher) {
      try {
        const langue = await AsyncStorage.getItem('app_language');
        if (langue === 'English') {
          const data = notification.request.content.data;
          if (data?.title_en && data?.body_en) {
            notification.request.content.title = String(data.title_en);
            notification.request.content.body = String(data.body_en);
          }
        }
      } catch (_) {}
    }

    return {
      shouldShowAlert: afficher,
      shouldPlaySound: afficher,
      shouldSetBadge: false,
      shouldShowBanner: afficher,
      shouldShowList: afficher,
    };
  },
});

// ─── Rafraîchir la locale du token push ────────────────────────────
// Appelée quand l'utilisateur change de langue dans le profil
export async function refreshPushTokenLocale() {
  try {
    const token = await AsyncStorage.getItem('expoPushToken');
    const userId = await AsyncStorage.getItem('userId');
    if (token && userId) await sendPushTokenToServer(token, userId);
  } catch (_) {}
}

// ─── Hook principal des notifications push ─────────────────────────
// Gère l'enregistrement du token, l'écoute des notifications
// entrantes et les réponses utilisateur aux notifications
export function usePushNotifications() {
  const [expoPushToken, setExpoPushToken] = useState<string | undefined>('');
  const [notification, setNotification] = useState<Notifications.Notification | undefined>();

  const notificationListener = useRef<Notifications.Subscription>(undefined);
  const responseListener = useRef<Notifications.Subscription>(undefined);
  const router = useRouter();

  useEffect(() => {
    // Récupération et enregistrement du token push
    getExpoPushToken().then(async (token) => {
      setExpoPushToken(token);
      if (token) {
        try {
          await AsyncStorage.setItem('expoPushToken', token);
          const userId = await AsyncStorage.getItem('userId');
          if (userId) await sendPushTokenToServer(token, userId);
        } catch (_) {}
      }
    });

    // Écoute des notifications reçues en avant-plan
    notificationListener.current = Notifications.addNotificationReceivedListener(setNotification);

    // Écoute des réponses utilisateur (tap sur la notification)
    responseListener.current = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data;
      if (data?.screen === 'Reservation') {
        router.push('/(tabs)/reserver');
      }
    });

    return () => {
      notificationListener.current?.remove();
      responseListener.current?.remove();
    };
  }, []);

  return { expoPushToken, notification };
}
