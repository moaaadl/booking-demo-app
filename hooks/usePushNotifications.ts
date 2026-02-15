import { useState, useEffect, useRef } from 'react';
import * as Notifications from 'expo-notifications';
import { useRouter } from 'expo-router';
import { Alert, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getExpoPushToken, sendPushTokenToServer } from '../utils/pushTokenHelper';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export function usePushNotifications() {
  const [expoPushToken, setExpoPushToken] = useState<string | undefined>('');
  const [notification, setNotification] = useState<Notifications.Notification | undefined>(
    undefined
  );

  const notificationListener = useRef<Notifications.Subscription>(undefined);
  const responseListener = useRef<Notifications.Subscription>(undefined);
  const router = useRouter();

  useEffect(() => {
    getExpoPushToken().then(async token => {
        setExpoPushToken(token);
        if (token) {
            try {
                const userId = await AsyncStorage.getItem('userId');
                if (userId) {
                    await sendPushTokenToServer(token, userId);
                }
            } catch (e) {
                console.error("Erreur lors de la récupération de l'ID utilisateur pour le token push", e);
            }
        }
    });

    notificationListener.current = Notifications.addNotificationReceivedListener(notification => {
      setNotification(notification);
      console.log('Notification reçue :', notification);
      
      // AJOUT : Alerte de debug pour confirmer la réception
      const content = notification.request.content;
      Alert.alert(
          content.title || "Notification reçue !",
          content.body || "Contenu caché",
          [{ text: "OK" }]
      );
    });

    responseListener.current = Notifications.addNotificationResponseReceivedListener(response => {
        const data = response.notification.request.content.data;
        console.log('Réponse de notification reçue :', data);
        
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
