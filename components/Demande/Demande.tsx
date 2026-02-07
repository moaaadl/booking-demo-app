import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  ActivityIndicator,
  RefreshControl,
  Alert,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import axios from 'axios';
import { BASE_URL } from 'env';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const shadowStyle = {
  elevation: 2,
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 1 },
  shadowOpacity: 0.1,
  shadowRadius: 2,
};

interface RequestItem {
  id_demande_reservation: number;
  id_status_demande: number;
  libelle_service: string;
  prix_demande_reservation?: number;
  prix_service?: number;
  prenom_client_demande_reservation: string;
  nom_client_demande_reservation: string;
  code_demande_reservation: string;
  date_demande_reservation: string;
  horaire_debut_demande_reservation: string;
  horaire_fin_demande_reservation: string;
}

const translations = {
  Français: {
    demandsTab: 'Demandes',
    reservationsTab: 'Réservations',
    empty: 'Aucune donnée trouvée.',
    by: 'Par',
    confirmTitle: 'Confirmation',
    confirmMessage: 'Voulez-vous vraiment annuler ?',
    confirmYes: 'Oui, Annuler',
    confirmNo: 'Non',
    alertError: 'Erreur',
    alertFetch: 'Impossible de récupérer les données.',
    alertCancelFail: "Echec de l'annulation.",
    statusConfirmed: 'CONFIRMÉE',
    statusRefused: 'REFUSÉE',
    statusCancelled: 'ANNULÉE',
    statusPending: 'EN ATTENTE',
    cancel: 'Annuler',
  },
  English: {
    demandsTab: 'Requests',
    reservationsTab: 'Reservations',
    empty: 'No data found.',
    by: 'By',
    confirmTitle: 'Confirmation',
    confirmMessage: 'Do you really want to cancel?',
    confirmYes: 'Yes, cancel',
    confirmNo: 'No',
    alertError: 'Error',
    alertFetch: 'Unable to fetch data.',
    alertCancelFail: 'Cancellation failed.',
    statusConfirmed: 'CONFIRMED',
    statusRefused: 'REFUSED',
    statusCancelled: 'CANCELLED',
    statusPending: 'PENDING',
    cancel: 'Cancel',
  },
} as const;

const Demande = () => {
  const { colors } = useTheme();
  const { language } = useLanguage();
  const copy = translations[language];
  const [activeTab, setActiveTab] = useState('demands');
  const [requests, setRequests] = useState<RequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Ref to allow the buttons to scroll the view
  const horizontalScrollRef = useRef<ScrollView>(null);

  const formatFrenchDate = (dateString: string) => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      const locale = language === 'Français' ? 'fr-FR' : 'en-US';
      return date.toLocaleDateString(locale, {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
    } catch (e) {
      return dateString;
    }
  };

  const fetchData = async () => {
    try {
      const response = await axios.get(`${BASE_URL}/api/demands`);
      const normalized = (response.data || []).map((item: any) => ({
        ...item,
        id_status_demande: Number(item.id_status_demande),
      }));
      setRequests(normalized);
    } catch (error) {
      Alert.alert(copy.alertError, copy.alertFetch);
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
    }, [language])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const handleAnnulerPress = async (id: number) => {
    Alert.alert(copy.confirmTitle, copy.confirmMessage, [
      { text: copy.confirmNo, style: 'cancel' },
      {
        text: copy.confirmYes,
        style: 'destructive',
        onPress: async () => {
          try {
            await axios.put(`${BASE_URL}/api/demands/${id}`, { id_status_demande: 4 });
            setRequests((prev) =>
              prev.map((item) =>
                item.id_demande_reservation === id ? { ...item, id_status_demande: 4 } : item
              )
            );
          } catch (error) {
            Alert.alert(copy.alertError, copy.alertCancelFail);
          }
        },
      },
    ]);
  };

  const getStatusInfo = (statusId: number) => {
    switch (statusId) {
      case 2:
        return {
          label: copy.statusConfirmed,
          bg: 'bg-green-100',
          text: 'text-green-700',
          dot: 'bg-green-500',
        };
      case 3:
        return { label: copy.statusRefused, bg: 'bg-red-100', text: 'text-red-700', dot: 'bg-red-500' };
      case 4:
        return { label: copy.statusCancelled, bg: 'bg-gray-100', text: 'text-gray-500', dot: 'bg-gray-400' };
      default:
        return {
          label: copy.statusPending,
          bg: 'bg-orange-100',
          text: 'text-orange-700',
          dot: 'bg-orange-500',
        };
    }
  };

  const scrollToTab = (tab: 'demands' | 'reservations') => {
    const index = tab === 'demands' ? 0 : 1;
    horizontalScrollRef.current?.scrollTo({ x: index * SCREEN_WIDTH, animated: true });
    setActiveTab(tab);
  };

  const renderContent = (type: 'demands' | 'reservations') => {
    const data = requests
      .filter((item) => {
        if (type === 'demands') return [1, 3, 4].includes(item.id_status_demande);
        return item.id_status_demande === 2;
      })
      .sort((a, b) => (a.id_status_demande === 4 ? 1 : 0) - (b.id_status_demande === 4 ? 1 : 0));

    if (data.length === 0) {
      return (
        <View className="flex-1 items-center justify-center pt-20" style={{ width: SCREEN_WIDTH }}>
          <Ionicons name="file-tray-outline" size={65} color="#D1D5DB" />
          <Text className="mt-4 text-xl" style={{ color: colors.subtext }}>
            {copy.empty}
          </Text>
        </View>
      );
    }

    return (
      <View style={{ width: SCREEN_WIDTH }}>
        <ScrollView
          contentContainerStyle={{ padding: 16 }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.accent]} />
          }>
          {data.map((item) => {
            const status = getStatusInfo(item.id_status_demande);
            const isCanceled = item.id_status_demande === 4;
            return (
              <View
                key={item.id_demande_reservation}
                style={[shadowStyle, isCanceled && { opacity: 0.6 }, { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border }]}
                className="mb-4 rounded-2xl p-4">
                <View className="mb-1 flex-row items-center justify-between">
                  <Text className="flex-1 text-lg font-bold" style={{ color: colors.text }}>
                    {item.libelle_service.toUpperCase()}
                  </Text>
                  <Text
                    className={`text-lg font-bold ${isCanceled ? 'text-gray-400' : ''}`}
                    style={{ color: isCanceled ? colors.subtext : colors.accent }}>
                    {parseFloat(item.prix_service?.toString() || '0').toFixed(0)} DH
                  </Text>
                </View>
                <View className="mb-3 flex-row items-center">
                  <Text className="text-sm font-medium" style={{ color: colors.subtext }}>
                    {copy.by}: {item.prenom_client_demande_reservation}{' '}
                    {item.nom_client_demande_reservation}
                  </Text>
                  <View className="mx-2 h-3 w-[1px] bg-gray-300" />
                  <Text className="font-mono text-[10px] text-gray-400">
                    {item.code_demande_reservation}
                  </Text>
                </View>
                <View
                  className="mb-4 flex-row items-center rounded-xl border p-3"
                  style={{ borderColor: colors.border, backgroundColor: colors.surface }}>
                  <View className="mr-6 flex-row items-center">
                    <Ionicons
                      name="calendar"
                      size={14}
                      color={isCanceled ? colors.subtext : colors.accent}
                    />
                    <Text className="ml-2 text-xs font-semibold" style={{ color: colors.text }}>
                      {formatFrenchDate(item.date_demande_reservation)}
                    </Text>
                  </View>
                  <View className="flex-row items-center">
                    <Ionicons name="time" size={14} color={isCanceled ? colors.subtext : colors.accent} />
                    <Text className="ml-2 text-xs font-semibold" style={{ color: colors.text }}>
                      {item.horaire_debut_demande_reservation.substring(0, 5)}
                    </Text>
                  </View>
                </View>
                <View
                  className="flex-row items-center justify-between border-t pt-3"
                  style={{ borderColor: colors.border }}>
                  <View className={`flex-row items-center rounded-full px-3 py-1 ${status.bg}`}>
                    <Text className={`text-[10px] font-bold ${status.text}`}>{status.label}</Text>
                  </View>
                  {!isCanceled && (
                    <Pressable
                      onPress={() => handleAnnulerPress(item.id_demande_reservation)}
                      className="rounded-full border border-red-100 bg-red-50 px-6 py-2">
                      <Text className="text-xs font-bold text-red-500">{copy.cancel}</Text>
                    </Pressable>
                  )}
                </View>
              </View>
            );
          })}
        </ScrollView>
      </View>
    );
  };

  return (
    <View className="flex-1 pt-14" style={{ backgroundColor: colors.background }}>
      {/* Tab Switcher Header */}
      <View className="mb-4 px-4">
        <View className="flex-row rounded-full p-1" style={{ backgroundColor: colors.border }}>
          <Pressable
            onPress={() => scrollToTab('demands')}
            className="flex-1 items-center rounded-full py-3"
            style={{ backgroundColor: activeTab === 'demands' ? colors.accent : 'transparent' }}>
            <Text className="text-sm font-semibold" style={{ color: activeTab === 'demands' ? '#fff' : colors.subtext }}>
              {copy.demandsTab}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => scrollToTab('reservations')}
            className="flex-1 items-center rounded-full py-3"
            style={{ backgroundColor: activeTab === 'reservations' ? colors.accent : 'transparent' }}>
            <Text className="text-sm font-semibold" style={{ color: activeTab === 'reservations' ? '#fff' : colors.subtext }}>
              {copy.reservationsTab}
            </Text>
          </Pressable>
        </View>
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.accent} />
        </View>
      ) : (
        <ScrollView
          ref={horizontalScrollRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={(e) => {
            const offset = e.nativeEvent.contentOffset.x;
            setActiveTab(offset < SCREEN_WIDTH / 2 ? 'demands' : 'reservations');
          }}>
          {renderContent('demands')}
          {renderContent('reservations')}
        </ScrollView>
      )}
    </View>
  );
};

export default Demande;
