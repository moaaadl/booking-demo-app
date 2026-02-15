import {
  View,
  Text,
  Image,
  ScrollView,
  StatusBar,
  Pressable,
  RefreshControl,
  ActivityIndicator,
  DeviceEventEmitter,
} from 'react-native';
import React, { useEffect, useState, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Bell, Calendar, Sparkles, ArrowRight, CalendarDays } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { BASE_URL } from '../../env';
import { useRouter } from 'expo-router';
import NotificationsModal from '../../components/Notifications/NotificationsModal';
import { BackgroundOrbs } from 'components/BackgroundOrbs';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';

const shadowStyle = {
  elevation: 4,
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.1,
  shadowRadius: 8,
};

const translations = {
  Français: {
    hello: 'Bonjour',
    selfCare: 'Temps pour soi',
    readyForTransform: 'Prête pour votre transformation ?',
    myDemands: 'Mes Demandes',
    seeAll: 'Voir tout',
    confirmed: 'CONFIRMÉ',
    pending: 'EN ATTENTE',
    noDemands: 'Aucune demande',
  },
  English: {
    hello: 'Hello',
    selfCare: 'Self-Care Time',
    readyForTransform: 'Ready for your transformation?',
    myDemands: 'My Requests',
    seeAll: 'See all',
    confirmed: 'CONFIRMED',
    pending: 'PENDING',
    noDemands: 'No requests',
  },
};

export default function Home() {
  const { isDark, colors } = useTheme();
  const { language } = useLanguage();
  const t = translations[language];
  const router = useRouter();
  const [firstName, setFirstName] = useState('Invité');
  const [isNotificationsVisible, setIsNotificationsVisible] = useState(false);
  const [demands, setDemands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async () => {
    try {
      const savedName = await AsyncStorage.getItem('userName');
      if (savedName) setFirstName(savedName);

      const token = await AsyncStorage.getItem('userToken');
      const [userRes, demandsRes] = await Promise.all([
        axios.get(`${BASE_URL}/api/user`, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(`${BASE_URL}/api/demands`, { headers: { Authorization: `Bearer ${token}` } }),
      ]);

      if (userRes.data?.first_name) {
        setFirstName(userRes.data.first_name);
        await AsyncStorage.setItem('userName', userRes.data.first_name);
      }
      setDemands(demandsRes.data || []);
    } catch (err) {
      console.error('Home initialization error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [])
  );

  useEffect(() => {
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const sub = DeviceEventEmitter.addListener('demands:changed', fetchData);
    return () => sub.remove();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(language === 'Français' ? 'fr-FR' : 'en-US', {
      day: '2-digit',
      month: 'short',
    });
  };
  const handleTestNotification = async () => {
    try {
      const userToken = await AsyncStorage.getItem('userToken');
      if (userToken) {
        await axios.post(
          `${BASE_URL}/api/test-notification`,
          {},
          {
            headers: { Authorization: `Bearer ${userToken}` },
          }
        );
        alert('Notification sent! Check your notification tray.');
      } else {
        alert('You are not logged in.');
      }
    } catch (error: any) {
      console.error('Test Notification Error:', error.response?.data || error.message);
      alert(`Failed to send: ${error.response?.data?.error || error.message}`);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <BackgroundOrbs />
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingHorizontal: 24,
          paddingVertical: 16,
        }}>
        <View>
          <Text
            style={{
              fontSize: 11,
              fontWeight: '700',
              letterSpacing: 1.5,
              textTransform: 'uppercase',
              color: colors.muted,
            }}>
            {t.hello},
          </Text>
          <Text style={{ fontSize: 36, fontWeight: '900', color: colors.text }}>{firstName}</Text>
        </View>
        <Pressable
          onPress={() => setIsNotificationsVisible(true)}
          style={{
            height: 48,
            width: 48,
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 16,
            backgroundColor: colors.card,
          }}>
          <Bell size={25} color={colors.text} />
          <View
            style={{
              position: 'absolute',
              right: 12,
              top: 12,
              height: 10,
              width: 10,
              borderRadius: 5,
              borderWidth: 2,
              borderColor: colors.background,
              backgroundColor: '#8CC63F',
            }}
          />
        </Pressable>
        <Pressable
        onPress={handleTestNotification}
        style={({ pressed }) => [
          shadowStyle,
          {
            marginHorizontal: 24,
            marginTop: 20,
            backgroundColor: '#9d28e6',
            paddingVertical: 12,
            borderRadius: 12,
            alignItems: 'center',
            transform: [{ scale: pressed ? 0.98 : 1 }],
          },
        ]}>
        <Text style={{ color: 'white', fontWeight: 'bold', letterSpacing: 1 }}>
          TEST PUSH NOTIFICATION 🚀
        </Text>
      </Pressable>
      </View>

      <NotificationsModal
        visible={isNotificationsVisible}
        onClose={() => setIsNotificationsVisible(false)}
      />

      <ScrollView
        style={{ flex: 1, paddingHorizontal: 24 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.accent]} />
        }>
        {/* --- MAIN ACTION CARD --- */}
        
        <Pressable
          onPress={() => router.push('/(tabs)/reserver')}
          style={({ pressed }) => [{ transform: [{ scale: pressed ? 0.98 : 1 }] }, shadowStyle]}
          className="mt-4 overflow-hidden rounded-[24px] bg-[#160e1b]">
          <View className="relative h-52 w-full">
            <Image
              source={require('../../assets/1-Dungrw_R.png')}
              className="h-full w-full opacity-80"
              resizeMode="cover"
            />
            <LinearGradient
              colors={['transparent', '#160e1b']}
              className="absolute bottom-0 left-0 right-0 h-32"
            />
            <View className="absolute bottom-6 left-6 right-6 flex-row items-end justify-between">
              <View>
                <Text className="text-2xl font-bold text-white">{t.selfCare}</Text>
                <Text className="text-sm text-gray-400">{t.readyForTransform}</Text>
              </View>
              <View
                style={{
                  height: 56,
                  width: 56,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: 16,
                  backgroundColor: colors.accent,
                }}>
                <ArrowRight size={28} color="white" />
              </View>
            </View>
          </View>
        </Pressable>

        <View style={{ marginTop: 32 }}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 16,
            }}>
            <Text style={{ fontSize: 18, fontWeight: '700', color: colors.text }}>
              {t.myDemands}
            </Text>
            <Pressable
              onPress={() => router.push('/(tabs)/demande')}
              style={{
                borderRadius: 12,
                borderWidth: 1,
                borderColor: isDark ? colors.accent + '30' : colors.accent + '20',
                backgroundColor: isDark ? colors.accent + '15' : colors.accent + '10',
                paddingHorizontal: 16,
                paddingVertical: 8,
              }}>
              <Text style={{ fontSize: 13, fontWeight: '700', color: colors.accent }}>
                {t.seeAll}
              </Text>
            </Pressable>
          </View>

          {loading ? (
            <ActivityIndicator color={colors.accent} />
          ) : demands.filter((d: any) => d.id_status_demande !== 4).length > 0 ? (
            demands
              .filter((item: any) => item.id_status_demande !== 4)
              .slice(0, 3)
              .map((item: any) => (
                <View
                  key={item.id_demande_reservation}
                  style={[
                    shadowStyle,
                    {
                      marginBottom: 12,
                      flexDirection: 'row',
                      alignItems: 'center',
                      borderRadius: 24,
                      borderWidth: 1,
                      borderColor: colors.border,
                      backgroundColor: colors.card,
                      padding: 20,
                    },
                  ]}>
                  <View
                    style={{
                      height: 56,
                      width: 56,
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: 16,
                      backgroundColor: colors.surface,
                    }}>
                    <Sparkles size={20} color={colors.accent} />
                  </View>

                  <View style={{ marginLeft: 16, flex: 1 }}>
                    <Text style={{ fontWeight: '700', color: colors.text }} numberOfLines={1}>
                      {item.libelle_service.toUpperCase()}
                    </Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
                      <Calendar size={12} color={colors.muted} />
                      <Text style={{ marginLeft: 4, fontSize: 11, color: colors.muted }}>
                        {formatDate(item.date_demande_reservation)}
                      </Text>
                    </View>
                  </View>

                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={{ fontWeight: '900', color: '#36795c' }}>
                      {parseFloat(item.prix_service || 0).toFixed(0)} DH
                    </Text>
                    <View
                      style={{
                        marginTop: 4,
                        borderRadius: 6,
                        paddingHorizontal: 8,
                        paddingVertical: 2,
                        backgroundColor:
                          item.id_status_demande === 2
                            ? isDark
                              ? '#06543220'
                              : '#dcfce7'
                            : isDark
                              ? '#f59e0b20'
                              : '#fff7ed',
                      }}>
                      <Text
                        style={{
                          fontSize: 8,
                          fontWeight: '700',
                          color:
                            item.id_status_demande === 2
                              ? isDark
                                ? '#4ade80'
                                : '#16a34a'
                              : isDark
                                ? '#fbbf24'
                                : '#ea580c',
                        }}>
                        {item.id_status_demande === 2 ? t.confirmed : t.pending}
                      </Text>
                    </View>
                  </View>
                </View>
              ))
          ) : (
            <View
              style={{
                alignItems: 'center',
                borderRadius: 24,
                borderWidth: 1,
                borderStyle: 'dashed',
                borderColor: colors.border,
                padding: 32,
              }}>
              <CalendarDays size={40} color={colors.muted} />
              <Text style={{ marginTop: 8, fontSize: 13, fontWeight: '500', color: colors.muted }}>
                {t.noDemands}
              </Text>
            </View>
          )}
        </View>

        <View style={{ height: 96 }} />
      </ScrollView>
    </SafeAreaView>
  );
}
