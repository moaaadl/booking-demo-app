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
  DeviceEventEmitter,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import axios from 'axios';
import { BASE_URL } from 'env';
import { BackgroundOrbs } from 'components/BackgroundOrbs';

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

const Demande = () => {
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
      return date.toLocaleDateString('fr-FR', {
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
      setRequests(response.data);
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de récupérer les données.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

               

  // bdl dakchi ta3 moaad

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

  const handleAnnulerPress = async (id: number) => {
    Alert.alert('Confirmation', 'Voulez-vous vraiment annuler ?', [
      { text: 'Non', style: 'cancel' },
      {
        text: 'Oui, Annuler',
        style: 'destructive',
        onPress: async () => {
          try {
            await axios.put(`${BASE_URL}/api/demands/${id}`, { id_status_demande: 4 });
            setRequests((prev) =>
              prev.map((item) =>
                item.id_demande_reservation === id ? { ...item, id_status_demande: 4 } : item
              )
            );
            DeviceEventEmitter.emit('demands:changed');
          } catch (error) {
            Alert.alert('Erreur', "Echec de l'annulation.");
          }
        },
      },
    ]);
  };

  const getStatusInfo = (statusId: number) => {
    switch (statusId) {
      case 2:
        return {
          label: 'CONFIRMÉ',
          bg: 'bg-green-100',
          text: 'text-green-700',
          dot: 'bg-green-500',
        };
      case 3:
        return { label: 'REFUSÉE', bg: 'bg-red-100', text: 'text-red-700', dot: 'bg-red-500' };
      case 4:
        return { label: 'ANNULÉE', bg: 'bg-gray-100', text: 'text-gray-500', dot: 'bg-gray-400' };
      default:
        return {
          label: 'EN ATTENTE',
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
      .sort((a, b) => {
        const isACanceled = a.id_status_demande === 4;
        const isBCanceled = b.id_status_demande === 4;

        if (isACanceled && !isBCanceled) return 1;
        if (!isACanceled && isBCanceled) return -1;
        const dateTimeA = `${a.date_demande_reservation} ${a.horaire_debut_demande_reservation}`;
        const dateTimeB = `${b.date_demande_reservation} ${b.horaire_debut_demande_reservation}`;

        return dateTimeA.localeCompare(dateTimeB);
      });

    if (data.length === 0) {
      return (
        <View className="flex-1 items-center justify-center pt-20" style={{ width: SCREEN_WIDTH }}>
          <Ionicons name="file-tray-outline" size={65} color="#D1D5DB" />
          <Text className="mt-4 text-xl text-gray-400">Aucune donnée trouvée.</Text>
        </View>
      );
    }

    return (
      <View style={{ width: SCREEN_WIDTH }}>
        <BackgroundOrbs />
        <ScrollView
          contentContainerStyle={{ padding: 16 }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#9322e2']} />
          }>
          {data.map((item) => {
            const status = getStatusInfo(item.id_status_demande);
            const isCanceled = item.id_status_demande === 4;
            return (
              <View
                key={item.id_demande_reservation}
                style={[shadowStyle, isCanceled && { opacity: 0.6 }]}
                className="mb-4 rounded-2xl bg-white p-4">
                <View className="mb-1 flex-row items-center justify-between">
                  <Text className="flex-1 text-xl font-bold text-gray-900">
                    {item.libelle_service.toUpperCase()}
                  </Text>
                  <Text
                    className={`text-xl font-bold ${isCanceled ? 'text-gray-400' : 'text-[#36795cff]'}`}>
                    {parseFloat(item.prix_service?.toString() || '0').toFixed(0)} DH
                  </Text>
                </View>
                <View className="mb-3 flex-row items-center">
                  <Text className="text-sm font-medium text-gray-500">
                    <Ionicons name="person-circle-outline" size={12} />{' '}
                    {item.prenom_client_demande_reservation} {item.nom_client_demande_reservation}
                  </Text>
                </View>
                <View className="mb-4 flex-row items-center rounded-xl border border-slate-100 bg-slate-50 p-3">
                  <View className="mr-6 flex-row items-center">
                    <Ionicons
                      name="calendar"
                      size={14}
                      color={isCanceled ? '#9ca3af' : '#9322e2'}
                    />
                    <Text className="ml-2 text-xs font-semibold text-gray-700">
                      {formatFrenchDate(item.date_demande_reservation)}
                    </Text>
                  </View>
                  <View className="flex-row items-center">
                    <Ionicons name="time" size={14} color={isCanceled ? '#9ca3af' : '#9322e2'} />
                    <Text className="ml-2 text-xs font-semibold text-gray-700">
                      {item.horaire_debut_demande_reservation.substring(0, 5)}
                    </Text>
                  </View>
                </View>
                <View className="flex-row items-center justify-between border-t border-gray-50 pt-3">
                  <View
                    style={{ borderRadius: 10 }}
                    className={`flex-row items-center px-3 py-2 ${status.bg}`}>
                    <Text className={`text-[10px] font-bold ${status.text}`}>{status.label}</Text>
                  </View>
                  {!isCanceled && status.label !== 'REFUSÉE' && (
                    <Pressable
                      onPress={() => handleAnnulerPress(item.id_demande_reservation)}
                      style={{ borderRadius: 10 }}
                      className="border border-red-100 bg-red-50 px-6 py-2">
                      <Text className="text-xs font-bold text-red-500">Annuler</Text>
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
    <View className="flex-1 bg-gray-50 pt-14">
      <View className="px-6 py-4">
        <View>
          <Text className="text-xs font-bold uppercase tracking-widest text-gray-400">Mes</Text>
          <Text className="text-4xl font-black text-gray-900">
            {activeTab === 'demands' ? 'Demandes' : 'Réservations'}
          </Text>
        </View>
      </View>

      {/* Tab Switcher Header */}
      <View className="mb-4 px-4">
        <View className="flex-row rounded-full bg-gray-200 p-1">
          <Pressable
            onPress={() => scrollToTab('demands')}
            className={`flex-1 items-center rounded-full py-3 ${activeTab === 'demands' ? 'bg-[#9322e2]' : ''}`}>
            <Text
              className={`text-sm font-semibold ${activeTab === 'demands' ? 'text-white' : 'text-gray-500'}`}>
              Demandes
            </Text>
          </Pressable>
          <Pressable
            onPress={() => scrollToTab('reservations')}
            className={`flex-1 items-center rounded-full py-3 ${activeTab === 'reservations' ? 'bg-[#9322e2]' : ''}`}>
            <Text
              className={`text-sm font-semibold ${activeTab === 'reservations' ? 'text-white' : 'text-gray-500'}`}>
              Réservations
            </Text>
          </Pressable>
        </View>
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#9322e2" />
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
