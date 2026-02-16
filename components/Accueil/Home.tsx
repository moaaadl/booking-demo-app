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
import {
  Bell,
  Calendar,
  Sparkles,
  ArrowRight,
  CalendarDays,
  Clock,
  CheckCircle2,
  Timer,
  Star,
} from 'lucide-react-native';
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
    nextAppointment: 'Prochain rendez-vous',
    in: 'dans',
    days: 'jours',
    day: 'jour',
    today: "Aujourd'hui",
    tomorrow: 'Demain',
    at: 'à',
    ourServices: 'Nos Services',
    bookNow: 'Réserver',
    dh: 'DH',
    quickStats: 'Aperçu',
    totalSessions: 'Séances',
    upcomingLabel: 'À venir',
    completedLabel: 'Terminées',
    noUpcoming: 'Aucun rendez-vous à venir',
    bookFirst: 'Réservez votre première séance !',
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
    nextAppointment: 'Next appointment',
    in: 'in',
    days: 'days',
    day: 'day',
    today: 'Today',
    tomorrow: 'Tomorrow',
    at: 'at',
    ourServices: 'Our Services',
    bookNow: 'Book',
    dh: 'DH',
    quickStats: 'Overview',
    totalSessions: 'Sessions',
    upcomingLabel: 'Upcoming',
    completedLabel: 'Completed',
    noUpcoming: 'No upcoming appointments',
    bookFirst: 'Book your first session!',
  },
};

// Service icon colors for the carousel
const SERVICE_COLORS = [
  { bg: '#8B5CF620', accent: '#8B5CF6' },
  { bg: '#EC489920', accent: '#EC4899' },
  { bg: '#06B6D420', accent: '#06B6D4' },
  { bg: '#F59E0B20', accent: '#F59E0B' },
  { bg: '#10B98120', accent: '#10B981' },
  { bg: '#6366F120', accent: '#6366F1' },
];

export default function Home() {
  const { isDark, colors } = useTheme();
  const { language } = useLanguage();
  const t = translations[language];
  const router = useRouter();
  const [firstName, setFirstName] = useState('Invité');
  const [isNotificationsVisible, setIsNotificationsVisible] = useState(false);
  const [demands, setDemands] = useState([]);
  const [services, setServices] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchData = async () => {
    try {
      const savedName = await AsyncStorage.getItem('userName');
      if (savedName) setFirstName(savedName);

      const token = await AsyncStorage.getItem('userToken');
      const headers = { Authorization: `Bearer ${token}` };
      const [userRes, demandsRes, notifsRes, servicesRes, bookingsRes] = await Promise.all([
        axios.get(`${BASE_URL}/api/user`, { headers }),
        axios.get(`${BASE_URL}/api/demands`, { headers }),
        axios.get(`${BASE_URL}/api/notifications`, { headers }),
        axios.get(`${BASE_URL}/api/services`).catch(() => ({ data: [] })),
        axios.get(`${BASE_URL}/api/my-bookings`, { headers }).catch(() => ({ data: [] })),
      ]);

      if (userRes.data?.first_name) {
        setFirstName(userRes.data.first_name);
        await AsyncStorage.setItem('userName', userRes.data.first_name);
      }
      setDemands(demandsRes.data || []);
      setUnreadCount(notifsRes.data?.unread_count || 0);
      setServices(servicesRes.data || []);
      setBookings(bookingsRes.data || []);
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

  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
  };

  // Compute next upcoming confirmed booking
  const todayStr = new Date().toISOString().split('T')[0];
  const upcomingBookings = bookings
    .filter((b: any) => b.date >= todayStr && b.status === 2)
    .sort((a: any, b: any) => a.date.localeCompare(b.date));
  const nextBooking = upcomingBookings.length > 0 ? upcomingBookings[0] : null;

  const getCountdownLabel = (dateStr: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(dateStr.split('T')[0]);
    target.setHours(0, 0, 0, 0);
    const diffDays = Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return t.today;
    if (diffDays === 1) return t.tomorrow;
    return `${t.in} ${diffDays} ${diffDays > 1 ? t.days : t.day}`;
  };

  // Stats
  const confirmedCount = demands.filter((d: any) => d.id_status_demande === 2).length;
  const pendingCount = demands.filter(
    (d: any) => d.id_status_demande === 1 || d.id_status_demande === 3
  ).length;
  const completedCount = demands.filter((d: any) => d.id_status_demande === 4).length;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <BackgroundOrbs />
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      {/* ─── HEADER ────────────────────────── */}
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
          {unreadCount > 0 && (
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
          )}
        </Pressable>
      </View>

      <NotificationsModal
        visible={isNotificationsVisible}
        onClose={() => setIsNotificationsVisible(false)}
        onUnreadCountChange={setUnreadCount}
      />

      <ScrollView
        style={{ flex: 1, paddingHorizontal: 24 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.accent]} />
        }>
        {/* ─── MAIN ACTION CARD ─────────────── */}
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

        {/* ─── NEXT APPOINTMENT ─────────────── */}
        {nextBooking && (
          <View style={{ marginTop: 24 }}>
            <Text
              style={{
                fontSize: 18,
                fontWeight: '700',
                color: colors.text,
                marginBottom: 12,
              }}>
              {t.nextAppointment}
            </Text>
            <LinearGradient
              colors={isDark ? ['#1a2e1a', '#0f1f0f'] : ['#f0fdf4', '#dcfce7']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[
                shadowStyle,
                {
                  borderRadius: 24,
                  padding: 20,
                  borderWidth: 1,
                  borderColor: isDark ? '#22c55e20' : '#bbf7d0',
                },
              ]}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View
                  style={{
                    height: 56,
                    width: 56,
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: 16,
                    backgroundColor: isDark ? '#22c55e20' : '#bbf7d080',
                  }}>
                  <CheckCircle2 size={24} color="#22c55e" />
                </View>
                <View style={{ marginLeft: 16, flex: 1 }}>
                  <Text
                    style={{
                      fontSize: 16,
                      fontWeight: '800',
                      color: isDark ? '#86efac' : '#15803d',
                    }}
                    numberOfLines={1}>
                    {nextBooking.service_name || nextBooking.libelle_service || 'Session'}
                  </Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
                    <Calendar size={12} color={isDark ? '#4ade80' : '#16a34a'} />
                    <Text
                      style={{
                        marginLeft: 4,
                        fontSize: 12,
                        color: isDark ? '#4ade80' : '#16a34a',
                      }}>
                      {formatDate(nextBooking.date)}
                    </Text>
                    {nextBooking.heure_debut !== undefined && (
                      <>
                        <Clock
                          size={12}
                          color={isDark ? '#4ade80' : '#16a34a'}
                          style={{ marginLeft: 12 }}
                        />
                        <Text
                          style={{
                            marginLeft: 4,
                            fontSize: 12,
                            color: isDark ? '#4ade80' : '#16a34a',
                          }}>
                          {t.at} {formatTime(nextBooking.heure_debut)}
                        </Text>
                      </>
                    )}
                  </View>
                </View>
                <View
                  style={{
                    backgroundColor: isDark ? '#22c55e25' : '#dcfce7',
                    borderRadius: 12,
                    paddingHorizontal: 12,
                    paddingVertical: 6,
                  }}>
                  <Text
                    style={{
                      fontSize: 11,
                      fontWeight: '800',
                      color: '#22c55e',
                    }}>
                    {getCountdownLabel(nextBooking.date)}
                  </Text>
                </View>
              </View>
            </LinearGradient>
          </View>
        )}

        {/* ─── QUICK STATS ─────────────────── */}
        {!loading && demands.length > 0 && (
          <View style={{ marginTop: 24 }}>
            <Text
              style={{
                fontSize: 18,
                fontWeight: '700',
                color: colors.text,
                marginBottom: 12,
              }}>
              {t.quickStats}
            </Text>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              {/* Total sessions */}
              <View
                style={[
                  shadowStyle,
                  {
                    flex: 1,
                    borderRadius: 20,
                    padding: 16,
                    borderWidth: 1,
                    borderColor: colors.border,
                    backgroundColor: colors.card,
                    alignItems: 'center',
                  },
                ]}>
                <View
                  style={{
                    height: 40,
                    width: 40,
                    borderRadius: 12,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: '#8B5CF620',
                    marginBottom: 8,
                  }}>
                  <Star size={18} color="#8B5CF6" />
                </View>
                <Text style={{ fontSize: 22, fontWeight: '900', color: colors.text }}>
                  {demands.length}
                </Text>
                <Text
                  style={{ fontSize: 10, fontWeight: '600', color: colors.muted, marginTop: 2 }}>
                  {t.totalSessions}
                </Text>
              </View>

              {/* Upcoming */}
              <View
                style={[
                  shadowStyle,
                  {
                    flex: 1,
                    borderRadius: 20,
                    padding: 16,
                    borderWidth: 1,
                    borderColor: colors.border,
                    backgroundColor: colors.card,
                    alignItems: 'center',
                  },
                ]}>
                <View
                  style={{
                    height: 40,
                    width: 40,
                    borderRadius: 12,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: '#F59E0B20',
                    marginBottom: 8,
                  }}>
                  <Timer size={18} color="#F59E0B" />
                </View>
                <Text style={{ fontSize: 22, fontWeight: '900', color: colors.text }}>
                  {confirmedCount + pendingCount}
                </Text>
                <Text
                  style={{ fontSize: 10, fontWeight: '600', color: colors.muted, marginTop: 2 }}>
                  {t.upcomingLabel}
                </Text>
              </View>

              {/* Completed */}
              <View
                style={[
                  shadowStyle,
                  {
                    flex: 1,
                    borderRadius: 20,
                    padding: 16,
                    borderWidth: 1,
                    borderColor: colors.border,
                    backgroundColor: colors.card,
                    alignItems: 'center',
                  },
                ]}>
                <View
                  style={{
                    height: 40,
                    width: 40,
                    borderRadius: 12,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: '#10B98120',
                    marginBottom: 8,
                  }}>
                  <CheckCircle2 size={18} color="#10B981" />
                </View>
                <Text style={{ fontSize: 22, fontWeight: '900', color: colors.text }}>
                  {completedCount}
                </Text>
                <Text
                  style={{ fontSize: 10, fontWeight: '600', color: colors.muted, marginTop: 2 }}>
                  {t.completedLabel}
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* ─── SERVICES CAROUSEL ───────────── */}
        {services.length > 0 && (
          <View style={{ marginTop: 24 }}>
            <Text
              style={{
                fontSize: 18,
                fontWeight: '700',
                color: colors.text,
                marginBottom: 12,
              }}>
              {t.ourServices}
            </Text>
            <View style={{ marginHorizontal: -24 }}>
              <ScrollView
                horizontal={true}
                nestedScrollEnabled={true}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: 24 }}>
                {services.map((service: any, index: number) => {
                  const colorSet = SERVICE_COLORS[index % SERVICE_COLORS.length];
                  return (
                    <Pressable
                      key={service.id_service}
                      onPress={() => router.push('/(tabs)/reserver')}>
                      <View
                        style={{
                          width: 155,
                          marginRight: 12,
                          borderRadius: 20,
                          borderWidth: 1,
                          borderColor: colors.border,
                          backgroundColor: colors.card,
                          padding: 16,
                          elevation: 4,
                          shadowOffset: { width: 0, height: 4 },
                          shadowOpacity: 0.1,
                          shadowRadius: 8,
                        }}>
                        <View
                          style={{
                            height: 44,
                            width: 44,
                            borderRadius: 14,
                            alignItems: 'center',
                            justifyContent: 'center',
                            backgroundColor: colorSet.bg,
                            marginBottom: 12,
                          }}>
                          <Sparkles size={20} color={colorSet.accent} />
                        </View>
                        <Text
                          style={{
                            fontSize: 14,
                            fontWeight: '700',
                            color: colors.text,
                            marginBottom: 4,
                          }}
                          numberOfLines={2}>
                          {service.libelle_service}
                        </Text>
                        {service.prix_service && (
                          <Text
                            style={{
                              fontSize: 12,
                              fontWeight: '800',
                              color: colorSet.accent,
                            }}>
                            {parseFloat(service.prix_service).toFixed(0)} {t.dh}
                          </Text>
                        )}
                        <View
                          style={{
                            marginTop: 10,
                            borderRadius: 10,
                            backgroundColor: colorSet.bg,
                            paddingVertical: 6,
                            alignItems: 'center',
                          }}>
                          <Text
                            style={{
                              fontSize: 11,
                              fontWeight: '700',
                              color: colorSet.accent,
                            }}>
                            {t.bookNow}
                          </Text>
                        </View>
                      </View>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>
          </View>
        )}

        {/* ─── MY DEMANDS ──────────────────── */}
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
