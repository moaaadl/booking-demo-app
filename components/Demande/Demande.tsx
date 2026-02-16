import React, { useState, useEffect, useRef, useCallback } from 'react';
import { View, Text, ScrollView, Pressable, ActivityIndicator, RefreshControl, Alert, Dimensions, DeviceEventEmitter,} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import axios from 'axios';
import { BASE_URL } from 'env';
import { BackgroundOrbs } from 'components/BackgroundOrbs';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// ─── Styles statiques ──────────────────────────────────────────────
const shadowStyle = {
  elevation: 2,
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 1 },
  shadowOpacity: 0.1,
  shadowRadius: 2,
};

// ─── Types ─────────────────────────────────────────────────────────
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

// ─── Traductions ───────────────────────────────────────────────────
const translations = {
  Français: {
    my: 'Mes',
    demands: 'Demandes',
    reservations: 'Réservations',
    noData: 'Aucune donnée trouvée.',
    cancel: 'Annuler',
    confirmed: 'CONFIRMÉ',
    refused: 'REFUSÉE',
    cancelled: 'ANNULÉE',
    pending: 'EN ATTENTE',
    confirmCancel: 'Confirmation',
    cancelQuestion: 'Voulez-vous vraiment annuler ?',
    no: 'Non',
    yesCancel: 'Oui, Annuler',
    error: 'Erreur',
    cancelFailed: "Echec de l'annulation.",
    fetchError: 'Impossible de récupérer les données.',
  },
  English: {
    my: 'My',
    demands: 'Requests',
    reservations: 'Reservations',
    noData: 'No data found.',
    cancel: 'Cancel',
    confirmed: 'CONFIRMED',
    refused: 'REFUSED',
    cancelled: 'CANCELLED',
    pending: 'PENDING',
    confirmCancel: 'Confirmation',
    cancelQuestion: 'Do you really want to cancel?',
    no: 'No',
    yesCancel: 'Yes, Cancel',
    error: 'Error',
    cancelFailed: 'Cancellation failed.',
    fetchError: 'Unable to fetch data.',
  },
};

// ─── Composant Demande ─────────────────────────────────────────────
const Demande = () => {
  const { isDark, colors } = useTheme();
  const { language } = useLanguage();
  const t = translations[language];
  const [activeTab, setActiveTab] = useState('demands');
  const [requests, setRequests] = useState<RequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const horizontalScrollRef = useRef<ScrollView>(null);

  // ─── Helpers ─────────────────────────────────────────────────────
  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    try {
      return new Date(dateString).toLocaleDateString(language === 'Français' ? 'fr-FR' : 'en-US', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
    } catch (_) {
      return dateString;
    }
  };

  const getStatusInfo = (statusId: number) => {
    switch (statusId) {
      case 2:
        return {
          label: t.confirmed,
          bgColor: isDark ? '#06543220' : '#dcfce7',
          textColor: isDark ? '#4ade80' : '#15803d',
        };
      case 3:
        return {
          label: t.refused,
          bgColor: isDark ? '#ef444420' : '#fee2e2',
          textColor: isDark ? '#f87171' : '#b91c1c',
        };
      case 4:
        return {
          label: t.cancelled,
          bgColor: isDark ? '#1f1f1f' : '#f3f4f6',
          textColor: isDark ? '#6b6b6b' : '#6b7280',
        };
      default:
        return {
          label: t.pending,
          bgColor: isDark ? '#f59e0b20' : '#fff7ed',
          textColor: isDark ? '#fbbf24' : '#c2410c',
        };
    }
  };

  // ─── Chargement des données ──────────────────────────────────────
  const fetchData = useCallback(async () => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      const response = await axios.get(`${BASE_URL}/api/demands`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setRequests(response.data);
    } catch (_) {
      if (t) Alert.alert(t.error, t.fetchError);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [t]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);
  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [fetchData])
  );

  useEffect(() => {
    const sub = DeviceEventEmitter.addListener('demands:changed', fetchData);
    const interval = setInterval(fetchData, 30000);
    return () => {
      clearInterval(interval);
      sub.remove();
    };
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  // ─── Actions ─────────────────────────────────────────────────────
  const handleAnnulerPress = async (id: number) => {
    Alert.alert(t.confirmCancel, t.cancelQuestion, [
      { text: t.no, style: 'cancel' },
      {
        text: t.yesCancel,
        style: 'destructive',
        onPress: async () => {
          try {
            const token = await AsyncStorage.getItem('userToken');
            await axios.put(
              `${BASE_URL}/api/demands/${id}`,
              { id_status_demande: 4 },
              { headers: { Authorization: `Bearer ${token}` } }
            );
            setRequests((prev) =>
              prev.map((item) =>
                item.id_demande_reservation === id ? { ...item, id_status_demande: 4 } : item
              )
            );
            DeviceEventEmitter.emit('demands:changed');
          } catch (_) {
            Alert.alert(t.error, t.cancelFailed);
          }
        },
      },
    ]);
  };

  const scrollToTab = (tab: 'demands' | 'reservations') => {
    const index = tab === 'demands' ? 0 : 1;
    horizontalScrollRef.current?.scrollTo({ x: index * SCREEN_WIDTH, animated: true });
    setActiveTab(tab);
  };

  // ─── Rendu du contenu ────────────────────────────────────────────
  const renderContent = (type: 'demands' | 'reservations') => {
    const data = requests
      .filter((item) =>
        type === 'demands'
          ? [1, 3, 4].includes(item.id_status_demande)
          : item.id_status_demande === 2
      )
      .sort((a, b) => {
        if (a.id_status_demande === 4 && b.id_status_demande !== 4) return 1;
        if (a.id_status_demande !== 4 && b.id_status_demande === 4) return -1;
        return `${b.date_demande_reservation} ${b.horaire_debut_demande_reservation}`.localeCompare(
          `${a.date_demande_reservation} ${a.horaire_debut_demande_reservation}`
        );
      });

    if (data.length === 0) {
      return (
        <View
          style={{
            width: SCREEN_WIDTH,
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            paddingTop: 80,
          }}>
          <Ionicons name="file-tray-outline" size={65} color={colors.muted} />
          <Text style={{ marginTop: 16, fontSize: 18, color: colors.muted }}>{t.noData}</Text>
        </View>
      );
    }

    return (
      <View style={{ width: SCREEN_WIDTH }}>
        <BackgroundOrbs />
        <ScrollView
          contentContainerStyle={{ padding: 16 }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[colors.accent]}
            />
          }>
          {data.map((item) => {
            const status = getStatusInfo(item.id_status_demande);
            const isCanceled = item.id_status_demande === 4;
            return (
              <View
                key={item.id_demande_reservation}
                style={[
                  shadowStyle,
                  {
                    backgroundColor: colors.card,
                    borderRadius: 16,
                    padding: 16,
                    marginBottom: 16,
                    borderWidth: 1,
                    borderColor: colors.border,
                    opacity: isCanceled ? 0.6 : 1,
                  },
                ]}>
                {/* En-tête Carte */}
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 4,
                  }}>
                  <Text style={{ flex: 1, fontSize: 18, fontWeight: '800', color: colors.text }}>
                    {item.libelle_service.toUpperCase()}
                  </Text>
                  <Text
                    style={{
                      fontSize: 18,
                      fontWeight: '800',
                      color: isCanceled ? colors.muted : '#36795c',
                    }}>
                    {parseFloat(item.prix_service?.toString() || '0').toFixed(0)} DH
                  </Text>
                </View>

                {/* Client info */}
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                  <Ionicons name="person-circle-outline" size={12} color={colors.subtext} />
                  <Text
                    style={{
                      fontSize: 13,
                      fontWeight: '500',
                      color: colors.subtext,
                      marginLeft: 4,
                    }}>
                    {item.prenom_client_demande_reservation} {item.nom_client_demande_reservation}
                  </Text>
                </View>

                {/* Date et Heure */}
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    borderRadius: 12,
                    borderWidth: 1,
                    borderColor: colors.border,
                    backgroundColor: colors.surface,
                    padding: 12,
                    marginBottom: 16,
                  }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginRight: 24 }}>
                    <Ionicons
                      name="calendar"
                      size={14}
                      color={isCanceled ? colors.muted : colors.accent}
                    />
                    <Text
                      style={{
                        marginLeft: 8,
                        fontSize: 12,
                        fontWeight: '600',
                        color: colors.subtext,
                      }}>
                      {formatDate(item.date_demande_reservation)}
                    </Text>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Ionicons
                      name="time"
                      size={14}
                      color={isCanceled ? colors.muted : colors.accent}
                    />
                    <Text
                      style={{
                        marginLeft: 8,
                        fontSize: 12,
                        fontWeight: '600',
                        color: colors.subtext,
                      }}>
                      {item.horaire_debut_demande_reservation.substring(11, 16)} -{' '}
                      {item.horaire_fin_demande_reservation.substring(11, 16)}
                    </Text>
                  </View>
                </View>

                {/* Statut et Actions */}
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    borderTopWidth: 1,
                    borderTopColor: colors.border,
                    paddingTop: 12,
                  }}>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      paddingHorizontal: 12,
                      paddingVertical: 6,
                      borderRadius: 10,
                      backgroundColor: status.bgColor,
                    }}>
                    <Text style={{ fontSize: 10, fontWeight: '700', color: status.textColor }}>
                      {status.label}
                    </Text>
                  </View>
                  {!isCanceled && status.label !== t.refused && status.label !== t.confirmed && (
                    <Pressable
                      onPress={() => handleAnnulerPress(item.id_demande_reservation)}
                      style={{
                        borderRadius: 10,
                        borderWidth: 1,
                        borderColor: isDark ? '#7f1d1d' : '#fee2e2',
                        backgroundColor: isDark ? '#7f1d1d20' : '#fef2f2',
                        paddingHorizontal: 24,
                        paddingVertical: 8,
                      }}>
                      <Text style={{ fontSize: 12, fontWeight: '700', color: '#ef4444' }}>
                        {t.cancel}
                      </Text>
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

  // ─── Rendu Principal ───────────────────────────────────────────────
  return (
    <View style={{ flex: 1, paddingTop: 56, backgroundColor: colors.background }}>
      <View style={{ paddingHorizontal: 24, paddingVertical: 16 }}>
        <Text
          style={{
            fontSize: 11,
            fontWeight: '700',
            letterSpacing: 1.5,
            textTransform: 'uppercase',
            color: colors.muted,
          }}>
          {t.my}
        </Text>
        <Text style={{ fontSize: 36, fontWeight: '900', color: colors.text }}>
          {activeTab === 'demands' ? t.demands : t.reservations}
        </Text>
      </View>

      {/* Selecteur d'onglets */}
      <View style={{ marginBottom: 16, paddingHorizontal: 16 }}>
        <View
          style={{
            flexDirection: 'row',
            borderRadius: 999,
            padding: 4,
            backgroundColor: colors.card,
          }}>
          {['demands', 'reservations'].map((tab) => (
            <Pressable
              key={tab}
              onPress={() => scrollToTab(tab as any)}
              style={{
                flex: 1,
                alignItems: 'center',
                borderRadius: 999,
                paddingVertical: 12,
                backgroundColor: activeTab === tab ? colors.accent : 'transparent',
              }}>
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: '600',
                  color: activeTab === tab ? '#fff' : colors.muted,
                }}>
                {tab === 'demands' ? t.demands : t.reservations}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Contenu avec loader */}
      {loading ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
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
