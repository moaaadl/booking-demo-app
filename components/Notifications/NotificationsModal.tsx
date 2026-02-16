import React, { useEffect, useState } from 'react';
import { View, Text, Modal, TouchableOpacity, FlatList, TouchableWithoutFeedback, ActivityIndicator, } from 'react-native';
import { X, Bell, CheckCircle, XCircle, AlertTriangle, BellRing } from 'lucide-react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { BASE_URL } from '../../env';

// ─── Types ─────────────────────────────────────────────────────────
interface NotificationItem {
  id: number;
  title: string;
  title_en: string | null;
  message: string;
  message_en: string | null;
  date: string;
  time: string;
  read: boolean;
  type: string | null;
  color: string | null;
}

interface NotificationsModalProps {
  visible: boolean;
  onClose: () => void;
  onUnreadCountChange?: (count: number) => void;
}

// ─── Traductions ───────────────────────────────────────────────────
const translations = {
  Français: {
    title: 'Notifications',
    empty: 'Aucune notification pour le moment',
    loading: 'Chargement...',
    yesterday: 'Hier',
  },
  English: {
    title: 'Notifications',
    empty: 'No notifications at the moment',
    loading: 'Loading...',
    yesterday: 'Yesterday',
  },
};

// ─── Icône selon le type de notification ───────────────────────────
const getIconForType = (type: string | null) => {
  switch (type) {
    case 'Demande confirmée':
      return { Icon: CheckCircle, color: '#4CAF50', bg: '#4CAF5015' };
    case 'Demande refusée':
      return { Icon: XCircle, color: '#F44336', bg: '#F4433615' };
    case 'Demande annulée par admin':
    case 'Demande annulée par client':
      return { Icon: AlertTriangle, color: '#FF9800', bg: '#FF980015' };
    case 'Réservation annulée':
      return { Icon: XCircle, color: '#E91E63', bg: '#E91E6315' };
    case 'Rappel de réservation':
      return { Icon: BellRing, color: '#00BCD4', bg: '#00BCD415' };
    default:
      return { Icon: Bell, color: '#2196F3', bg: '#2196F315' };
  }
};

// ─── Composant principal ───────────────────────────────────────────
// Modal qui affiche la liste des notifications de l'utilisateur
// Les notifications non lues sont marquées comme lues à la fermeture
export default function NotificationsModal({
  visible,
  onClose,
  onUnreadCountChange,
}: NotificationsModalProps) {
  const { colors } = useTheme();
  const { language } = useLanguage();
  const t = translations[language];

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [hadUnread, setHadUnread] = useState(false);

  // Charger les notifications à l'ouverture du modal
  useEffect(() => {
    if (visible) fetchNotifications();
  }, [visible]);

  // Récupération des notifications depuis l'API
  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('userToken');
      const res = await axios.get(`${BASE_URL}/api/notifications`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotifications(res.data.notifications || []);
      const unread = res.data.unread_count || 0;
      setHadUnread(unread > 0);
      onUnreadCountChange?.(unread);
    } catch (_) {
    } finally {
      setLoading(false);
    }
  };

  // Fermeture du modal et marquage des notifications comme lues
  const handleClose = async () => {
    if (hadUnread) {
      try {
        const token = await AsyncStorage.getItem('userToken');
        await axios.post(
          `${BASE_URL}/api/notifications/mark-read`,
          {},
          { headers: { Authorization: `Bearer ${token}` } }
        );
        onUnreadCountChange?.(0);
        setHadUnread(false);
      } catch (_) {}
    }
    onClose();
  };

  // Formatage du temps relatif (ex: "Il y a 5 min")
  const formatTimeAgo = (date: string, time: string) => {
    const diffMs = Date.now() - new Date(`${date}T${time}`).getTime();
    const diffMin = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMin < 1) return language === 'Français' ? "À l'instant" : 'Just now';
    if (diffMin < 60) return language === 'Français' ? `Il y a ${diffMin} min` : `${diffMin}m ago`;
    if (diffHours < 24)
      return language === 'Français' ? `Il y a ${diffHours}h` : `${diffHours}h ago`;
    if (diffDays === 1) return t.yesterday;
    return language === 'Français' ? `Il y a ${diffDays}j` : `${diffDays}d ago`;
  };

  // ─── Rendu ─────────────────────────────────────────────────────
  return (
    <Modal animationType="fade" transparent visible={visible} onRequestClose={handleClose}>
      <TouchableWithoutFeedback onPress={handleClose}>
        <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <View
            onStartShouldSetResponder={() => true}
            style={{
              height: '75%',
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              backgroundColor: colors.background,
            }}>
            {/* En-tête du modal */}
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderBottomWidth: 1,
                borderBottomColor: colors.border,
                paddingHorizontal: 24,
                paddingVertical: 20,
              }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <View
                  style={{
                    height: 40,
                    width: 40,
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: 20,
                    backgroundColor: colors.card,
                  }}>
                  <Bell size={20} color={colors.muted} />
                </View>
                <Text style={{ fontSize: 20, fontWeight: '700', color: colors.text }}>
                  {t.title}
                </Text>
              </View>
              <TouchableOpacity
                onPress={handleClose}
                style={{
                  height: 32,
                  width: 32,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: 16,
                  backgroundColor: colors.card,
                }}>
                <X size={18} color={colors.muted} />
              </TouchableOpacity>
            </View>

            {/* Liste des notifications */}
            {loading ? (
              <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                <ActivityIndicator size="large" color={colors.accent} />
                <Text style={{ marginTop: 12, color: colors.muted }}>{t.loading}</Text>
              </View>
            ) : (
              <FlatList
                data={notifications}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => {
                  const { Icon, color, bg } = getIconForType(item.type);
                  const displayTitle =
                    language === 'English' && item.title_en ? item.title_en : item.title;
                  const displayMessage =
                    language === 'English' && item.message_en ? item.message_en : item.message;

                  return (
                    <View
                      style={{
                        marginBottom: 12,
                        borderRadius: 16,
                        borderWidth: 1,
                        padding: 16,
                        borderColor: colors.border,
                        backgroundColor: item.read ? 'transparent' : colors.card,
                      }}>
                      <View style={{ flexDirection: 'row', gap: 14 }}>
                        <View
                          style={{
                            height: 40,
                            width: 40,
                            alignItems: 'center',
                            justifyContent: 'center',
                            borderRadius: 20,
                            backgroundColor: bg,
                          }}>
                          <Icon size={20} color={color} />
                        </View>
                        <View style={{ flex: 1 }}>
                          <View
                            style={{
                              flexDirection: 'row',
                              alignItems: 'flex-start',
                              justifyContent: 'space-between',
                            }}>
                            <Text
                              style={{
                                flex: 1,
                                fontSize: 14,
                                fontWeight: '600',
                                color: item.read ? colors.muted : colors.text,
                              }}>
                              {displayTitle}
                            </Text>
                            <Text style={{ marginLeft: 8, fontSize: 11, color: colors.muted }}>
                              {formatTimeAgo(item.date, item.time)}
                            </Text>
                          </View>
                          <Text
                            style={{
                              marginTop: 4,
                              fontSize: 13,
                              lineHeight: 18,
                              color: item.read ? colors.muted : colors.subtext,
                            }}>
                            {displayMessage}
                          </Text>
                        </View>
                      </View>
                    </View>
                  );
                }}
                ListEmptyComponent={
                  <View
                    style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: 60 }}>
                    <Bell size={48} color={colors.muted} />
                    <Text
                      style={{
                        marginTop: 16,
                        textAlign: 'center',
                        fontSize: 15,
                        color: colors.muted,
                      }}>
                      {t.empty}
                    </Text>
                  </View>
                }
              />
            )}
          </View>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}
