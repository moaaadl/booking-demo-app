import {
  View,
  Text,
  Image,
  ScrollView,
  StatusBar,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { useEffect, useState, useMemo } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Bell, Calendar, Sparkles, ArrowRight, CalendarDays } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { BASE_URL } from '../../env';
import { useRouter } from 'expo-router';
import NotificationsModal from '../../components/Notifications/NotificationsModal';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';

const shadowStyle = {
  elevation: 4,
  shadowColor: '#9322e2',
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.1,
  shadowRadius: 8,
};

const translations = {
  Français: {
    greetingSmall: 'Bonjour,',
    ctaTitle: 'Self-Care Time',
    ctaSubtitle: 'Prête pour votre transformation ?',
    sectionTitle: 'Mes Demandes',
    viewAll: 'Voir tout',
    emptyTitle: 'Aucune demande',
    statusConfirmed: 'CONFIRMÉ',
    statusPending: 'EN ATTENTE',
  },
  English: {
    greetingSmall: 'Hello,',
    ctaTitle: 'Self-Care Time',
    ctaSubtitle: 'Ready for your transformation?',
    sectionTitle: 'My Requests',
    viewAll: 'See all',
    emptyTitle: 'No requests yet',
    statusConfirmed: 'CONFIRMED',
    statusPending: 'PENDING',
  },
} as const;

export default function Home() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const { language } = useLanguage();
  const copy = translations[language];
  const [firstName, setFirstName] = useState('Invité');
  const [isNotificationsVisible, setIsNotificationsVisible] = useState(false);
  const [demands, setDemands] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initializeHome = async () => {
      try {
        // 1. Load User Session from Storage
        const savedName = await AsyncStorage.getItem('userName');
        if (savedName) setFirstName(savedName);

        // 2. Fetch Fresh Data (User + Demands)
        const token = await AsyncStorage.getItem('userToken');

        // Run both requests together for speed
        const [userRes, demandsRes] = await Promise.all([
          axios.get(`${BASE_URL}/api/user`, { headers: { Authorization: `Bearer ${token}` } }),
          axios.get(`${BASE_URL}/api/demands`),
        ]);

        if (userRes.data?.first_name) {
          setFirstName(userRes.data.first_name);
          await AsyncStorage.setItem('userName', userRes.data.first_name);
        }
        setDemands(demandsRes.data);
      } catch (err) {
        console.error('Home initialization error:', err);
      } finally {
        setLoading(false);
      }
    };

    initializeHome();
  }, []);

  const formatShortDate = useMemo(
    () => (dateString: string) => {
      const date = new Date(dateString);
      const locale = language === 'Français' ? 'fr-FR' : 'en-US';
      return date.toLocaleDateString(locale, { day: '2-digit', month: 'short' });
    },
    [language]
  );

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: colors.background }}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      {/* --- HEADER --- */}
      <View
        className="flex-row items-center justify-between px-6 py-4"
        style={{ backgroundColor: colors.surface }}>
        <View>
          <Text
            className="text-xs font-bold uppercase tracking-widest"
            style={{ color: colors.subtext }}>
            {copy.greetingSmall}
          </Text>
          <Text className="text-4xl font-black" style={{ color: colors.text }}>
            {firstName}
          </Text>
        </View>
        <Pressable
          onPress={() => setIsNotificationsVisible(true)}
          className="h-12 w-12 items-center justify-center rounded-2xl"
          style={{ backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border }}>
          <Bell size={25} color={colors.text} />
          <View
            className="absolute right-3 top-3 h-3 w-3 rounded-full border-2"
            style={{ borderColor: colors.card, backgroundColor: '#8CC63F' }}
          />
        </Pressable>
      </View>

      <NotificationsModal
        visible={isNotificationsVisible}
        onClose={() => setIsNotificationsVisible(false)}
      />

      <ScrollView className="flex-1 px-6" showsVerticalScrollIndicator={false}>
        {/* --- MAIN ACTION CARD --- */}
        <Pressable
          onPress={() => router.push('/(tabs)/reserver')}
          style={({ pressed }) => [{ transform: [{ scale: pressed ? 0.98 : 1 }] }, shadowStyle]}
          className="mt-4 overflow-hidden rounded-[24px]"
          style={{ backgroundColor: colors.card }}>
          <View className="relative h-52 w-full">
            <Image
              source={require('../../assets/1-Dungrw_R.png')}
              className="h-full w-full opacity-80"
              resizeMode="cover"
            />
            <LinearGradient colors={['transparent', colors.card]} className="absolute bottom-0 left-0 right-0 h-32" />
            <View className="absolute bottom-6 left-6 right-6 flex-row items-end justify-between">
              <View>
                <Text className="text-2xl font-bold" style={{ color: colors.text }}>
                  {copy.ctaTitle}
                </Text>
                <Text className="text-sm" style={{ color: colors.subtext }}>
                  {copy.ctaSubtitle}
                </Text>
              </View>
              <View
                className="h-14 w-14 items-center justify-center rounded-2xl"
                style={{ backgroundColor: colors.accent }}>
                <ArrowRight size={28} color={isDark ? '#0f172a' : 'white'} />
              </View>
            </View>
          </View>
        </Pressable>

        {/* --- RECENT ACTIVITY SECTION --- */}
        <View className="mt-8">
          <View className="mb-4 flex-row items-center justify-between">
            <Text className="text-lg font-bold" style={{ color: colors.text }}>
              {copy.sectionTitle}
            </Text>
            <Pressable onPress={() => router.push('/(tabs)/demande')}>
              <Text className="text-xs font-bold" style={{ color: colors.accent }}>
                {copy.viewAll}
              </Text>
            </Pressable>
          </View>

          {loading ? (
            <ActivityIndicator color="#9322e2" />
          ) : demands.length > 0 ? (
            demands.slice(0, 3).map((item: any) => (
              <View
                key={item.id_demande_reservation}
                style={[shadowStyle, { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }]}
                className="mb-3 flex-row items-center rounded-3xl p-5">
                <View
                  className="h-14 w-14 items-center justify-center rounded-2xl"
                  style={{ backgroundColor: isDark ? colors.border : '#f3e8ff' }}>
                  <Sparkles size={20} color={colors.accent} />
                </View>

                <View className="ml-4 flex-1">
                  <Text className="font-bold" numberOfLines={1} style={{ color: colors.text }}>
                    {item.libelle_service}
                  </Text>
                  <View className="mt-1 flex-row items-center">
                    <Calendar size={12} color={colors.subtext} />
                    <Text className="ml-1 text-[11px]" style={{ color: colors.subtext }}>
                      {formatShortDate(item.date_demande_reservation)}
                    </Text>
                  </View>
                </View>

                <View className="items-end">
                  <Text className="font-black" style={{ color: colors.accent }}>
                    {parseFloat(item.prix_service || 0).toFixed(0)} DH
                  </Text>
                  <View
                    className="mt-1 rounded-md px-2 py-0.5"
                    style={{ backgroundColor: item.id_status_demande === 2 ? '#d1fae5' : '#ffedd5' }}>
                    <Text
                      className="text-[8px] font-bold"
                      style={{ color: item.id_status_demande === 2 ? '#15803d' : '#c2410c' }}>
                      {item.id_status_demande === 2 ? copy.statusConfirmed : copy.statusPending}
                    </Text>
                  </View>
                </View>
              </View>
            ))
          ) : (
            <View className="items-center rounded-3xl border border-dashed border-gray-200 p-8">
              <CalendarDays size={40} color={colors.subtext} />
              <Text className="mt-2 text-sm font-medium" style={{ color: colors.subtext }}>
                {copy.emptyTitle}
              </Text>
            </View>
          )}
        </View>

        <View className="h-24" />
      </ScrollView>
    </SafeAreaView>
  );
}
