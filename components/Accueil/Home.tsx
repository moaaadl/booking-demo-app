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
  const { isDark } = useTheme();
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

  return (
    <SafeAreaView className={`flex-1 ${isDark ? 'bg-slate-900' : 'bg-white'}`}>
      <BackgroundOrbs />
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      <View className="flex-row items-center justify-between px-6 py-4">
        <View>
          <Text className="text-l font-bold uppercase tracking-widest text-gray-400">
            {t.hello},
          </Text>
          <Text className={`text-4xl font-black ${isDark ? 'text-white' : 'text-gray-900'}`}>
            {firstName}
          </Text>
        </View>
        <Pressable
          onPress={() => setIsNotificationsVisible(true)}
          className={`h-12 w-12 items-center justify-center rounded-2xl ${isDark ? 'bg-slate-800' : 'bg-gray-100'}`}>
          <Bell size={25} color={isDark ? '#fff' : '#160e1b'} />
          <View className="absolute right-3 top-3 h-3 w-3 rounded-full border-2 border-white bg-[#8CC63F]" />
        </Pressable>
      </View>

      <NotificationsModal
        visible={isNotificationsVisible}
        onClose={() => setIsNotificationsVisible(false)}
      />

      <ScrollView
        className="flex-1 px-6"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#9322e2']} />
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
              <View className="h-14 w-14 items-center justify-center rounded-2xl bg-[#9322e2]">
                <ArrowRight size={28} color="white" />
              </View>
            </View>
          </View>
        </Pressable>

        <View className="mt-8">
          <View className="mb-4 flex-row items-center justify-between">
            <Text className={`text-lg font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
              {t.myDemands}
            </Text>
            <Pressable
              onPress={() => router.push('/(tabs)/demande')}
              style={{ borderRadius: 12 }}
              className={`border px-4 py-2 active:opacity-70 ${isDark ? 'border-purple-900 bg-purple-900/20' : 'border-purple-100 bg-purple-50/50'}`}>
              <Text className="text-sm font-bold text-[#9322e2]">{t.seeAll}</Text>
            </Pressable>
          </View>

          {loading ? (
            <ActivityIndicator color="#9322e2" />
          ) : demands.filter((d: any) => d.id_status_demande !== 4).length > 0 ? (
            demands
              .filter((item: any) => item.id_status_demande !== 4)
              .slice(0, 3)
              .map((item: any) => (
                <View
                  key={item.id_demande_reservation}
                  style={shadowStyle}
                  className={`mb-3 flex-row items-center rounded-3xl border p-5 ${isDark ? 'border-gray-800 bg-slate-800' : 'border-gray-100 bg-white'}`}>
                  <View
                    className={`h-14 w-14 items-center justify-center rounded-2xl ${isDark ? 'bg-slate-700' : 'bg-purple-50'}`}>
                    <Sparkles size={20} color="#9322e2" />
                  </View>

                  <View className="ml-4 flex-1">
                    <Text
                      className={`font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}
                      numberOfLines={1}>
                      {item.libelle_service.toUpperCase()}
                    </Text>
                    <View className="mt-1 flex-row items-center">
                      <Calendar size={12} color="#9ca3af" />
                      <Text className="ml-1 text-[11px] text-gray-500">
                        {formatDate(item.date_demande_reservation)}
                      </Text>
                    </View>
                  </View>

                  <View className="items-end">
                    <Text className="font-black text-[#36795cff]">
                      {parseFloat(item.prix_service || 0).toFixed(0)} DH
                    </Text>
                    <View
                      className={`mt-1 rounded-md px-2 py-0.5 ${item.id_status_demande === 2 ? 'bg-green-100' : 'bg-orange-100'}`}>
                      <Text
                        className={`text-[8px] font-bold ${item.id_status_demande === 2 ? 'text-green-600' : 'text-orange-600'}`}>
                        {item.id_status_demande === 2 ? t.confirmed : t.pending}
                      </Text>
                    </View>
                  </View>
                </View>
              ))
          ) : (
            <View
              className={`items-center rounded-3xl border border-dashed p-8 ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
              <CalendarDays size={40} color={isDark ? '#6b7280' : '#D1D5DB'} />
              <Text className="mt-2 text-sm font-medium text-gray-400">{t.noDemands}</Text>
            </View>
          )}
        </View>

        <View className="h-24" />
      </ScrollView>
    </SafeAreaView>
  );
}
