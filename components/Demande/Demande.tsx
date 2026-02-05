import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import { BASE_URL } from 'env';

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
      console.error('Erreur API:', error);
      Alert.alert('Erreur', 'Impossible de récupérer les données du serveur.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const handleAnnulerPress = async (id: number) => {
    Alert.alert('Confirmation', 'Voulez-vous vraiment annuler cette demande ?', [
      { text: 'Non', style: 'cancel' },
      {
        text: 'Oui, Annuler',
        style: 'destructive',
        onPress: async () => {
          try {
            await axios.put(`${BASE_URL}/api/demands/${id}`, {
              id_status_demande: 4,
            });

            setRequests((prev) =>
              prev.map((item) =>
                item.id_demande_reservation === id ? { ...item, id_status_demande: 4 } : item
              )
            );
          } catch (error) {
            Alert.alert('Erreur', 'Impossible de modifier le statut.');
          }
        },
      },
    ]);
  };

  const filteredData = requests.filter((item) => {
    if (activeTab === 'demands') {
      return (
        item.id_status_demande === 1 || item.id_status_demande === 4 || item.id_status_demande === 3
      );
    }
    if (activeTab === 'reservations') {
      return item.id_status_demande === 2;
    }
    return false;
  });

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

  return (
    <View className="flex-1 bg-gray-50 pt-14">
      {/* Tab Switcher */}
      <View className="mb-4 px-4">
        <View className="flex-row rounded-full bg-gray-200 p-1">
          <Pressable
            onPress={() => setActiveTab('demands')}
            className={`flex-1 items-center rounded-full py-3 ${activeTab === 'demands' ? 'bg-[#9322e2]' : ''}`}>
            <Text
              className={`text-sm font-semibold ${activeTab === 'demands' ? 'text-white' : 'text-gray-500'}`}>
              Demandes
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setActiveTab('reservations')}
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
          contentContainerStyle={{ padding: 16 }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#9322e2']} />
          }>
          {filteredData.length > 0 ? (
            filteredData.map((item) => {
              const status = getStatusInfo(item.id_status_demande);
              const isCanceled = item.id_status_demande === 4;

              return (
                <View
                  key={item.id_demande_reservation}
                  style={[shadowStyle, isCanceled && { opacity: 0.6 }]}
                  className="mb-4 rounded-2xl bg-white p-4">
                  <View className="mb-1 flex-row items-center justify-between">
                    <Text className="flex-1 text-lg font-bold text-gray-900">
                      {item.libelle_service}
                    </Text>
                    <Text
                      className={`text-lg font-bold ${isCanceled ? 'text-gray-400' : 'text-[#9322e2]'}`}>
                      {parseFloat(item.prix_service?.toString() || '0').toFixed(0)} DH
                    </Text>
                  </View>

                  <View className="mb-3 flex-row items-center">
                    <Text className="text-sm font-medium text-gray-500">
                      Par: {item.prenom_client_demande_reservation}{' '}
                      {item.nom_client_demande_reservation}
                    </Text>
                    <View className="mx-2 h-3 w-[1px] bg-gray-300" />
                    <Text className="font-mono text-[10px] text-gray-400">
                      {item.code_demande_reservation}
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
                    <View className={`flex-row items-center rounded-full px-3 py-1 ${status.bg}`}>
                      <View className={`mr-2 h-1.5 w-1.5 rounded-full ${status.dot}`} />
                      <Text className={`text-[10px] font-bold ${status.text}`}>{status.label}</Text>
                    </View>

                    <Pressable
                      disabled={isCanceled}
                      onPress={() => handleAnnulerPress(item.id_demande_reservation)}
                      style={({ pressed }) => [
                        {
                          transform: [{ scale: pressed && !isCanceled ? 0.96 : 1 }],
                          opacity: pressed && !isCanceled ? 0.8 : 1,
                        },
                      ]}
                      className={`rounded-full border px-6 py-2 ${
                        isCanceled ? 'border-gray-200 bg-gray-50' : 'border-red-100 bg-red-50'
                      }`}>
                      <Text
                        className={`text-xs font-bold ${isCanceled ? 'text-gray-400' : 'text-red-500'}`}>
                        {isCanceled ? 'Annulée' : 'Annuler'}
                      </Text>
                    </Pressable>
                  </View>
                </View>
              );
            })
          ) : (
            <View className="items-center py-20">
              <Ionicons name="file-tray-outline" size={50} color="#D1D5DB" />
              <Text className="mt-4 text-gray-400">Aucune donnée trouvée.</Text>
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
};

export default Demande;
