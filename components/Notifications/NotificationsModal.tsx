import React from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  FlatList,
  TouchableWithoutFeedback,
} from 'react-native';
import { X, Bell, Info } from 'lucide-react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';

interface Notification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
}

const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: '1',
    title: 'Rappel de rendez-vous',
    message: 'Votre massage suédois commence dans 1 heure.',
    time: 'Il y a 5 min',
    read: false,
  },
  {
    id: '2',
    title: 'Réservation confirmée',
    message: 'Votre session pour demain 10h a été validée.',
    time: 'Il y a 2h',
    read: false,
  },
  {
    id: '3',
    title: 'Offre spéciale',
    message: '-20% sur tous les soins du visage ce weekend !',
    time: 'Il y a 1j',
    read: true,
  },
  {
    id: '4',
    title: 'Mise à jour requise',
    message: 'Veuillez mettre à jour vos informations de profil.',
    time: 'Il y a 2j',
    read: true,
  },
];

interface NotificationsModalProps {
  visible: boolean;
  onClose: () => void;
}

const translations = {
  Français: {
    title: 'Notifications',
    subtitle: 'Vous avez 2 nouvelles notifications',
    new: 'Nouveau',
    empty: 'Aucune notification pour le moment',
    markAllRead: 'Tout marquer comme lu',
  },
  English: {
    title: 'Notifications',
    subtitle: 'You have 2 new notifications',
    new: 'New',
    empty: 'No notifications at the moment',
    markAllRead: 'Mark all as read',
  },
};

export default function NotificationsModal({ visible, onClose }: NotificationsModalProps) {
  const { isDark, colors } = useTheme();
  const { language } = useLanguage();
  const t = translations[language];
  return (
    <Modal animationType="fade" transparent={true} visible={visible} onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <TouchableWithoutFeedback>
            <View
              style={{
                height: '70%',
                borderTopLeftRadius: 24,
                borderTopRightRadius: 24,
                backgroundColor: colors.background,
              }}>
              {/* Header */}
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
                  <View>
                    <Text style={{ fontSize: 20, fontWeight: '700', color: colors.text }}>
                      {t.title}
                    </Text>
                    <Text style={{ fontSize: 12, color: colors.muted }}>
                      {t.subtitle}
                    </Text>
                  </View>
                </View>
                <TouchableOpacity
                  onPress={onClose}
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

              {/* List */}
              <FlatList
                data={MOCK_NOTIFICATIONS}
                keyExtractor={(item) => item.id}
                contentContainerStyle={{ padding: 24, paddingBottom: 40 }}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={{
                      marginBottom: 16,
                      borderRadius: 16,
                      borderWidth: 1,
                      padding: 16,
                      borderColor: item.read ? colors.border : colors.border,
                      backgroundColor: item.read ? 'transparent' : colors.card,
                    }}>
                    <View style={{ flexDirection: 'row', gap: 16 }}>
                      <View
                        style={{
                          height: 40,
                          width: 40,
                          alignItems: 'center',
                          justifyContent: 'center',
                          borderRadius: 20,
                          backgroundColor: isDark ? '#1e3a5f30' : '#dbeafe',
                        }}>
                        <Info size={20} color="#3b82f6" />
                      </View>

                      <View style={{ flex: 1 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                          <Text
                            style={{
                              fontSize: 15,
                              fontWeight: '600',
                              color: item.read ? colors.muted : colors.text,
                            }}>
                            {item.title}
                          </Text>
                          <Text style={{ marginTop: 2, fontSize: 11, color: colors.muted }}>{item.time}</Text>
                        </View>

                        <Text
                          style={{
                            marginTop: 4,
                            fontSize: 13,
                            color: item.read ? colors.muted : colors.subtext,
                          }}>
                          {item.message}
                        </Text>

                        {!item.read && (
                          <View style={{ marginTop: 8, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                            <View style={{ height: 6, width: 6, borderRadius: 3, backgroundColor: '#f87171' }} />
                            <Text style={{ fontSize: 10, fontWeight: '500', color: '#f87171' }}>{t.new}</Text>
                          </View>
                        )}
                      </View>
                    </View>
                  </TouchableOpacity>
                )}
                ListEmptyComponent={
                  <View style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: 40 }}>
                    <Bell size={48} color={colors.muted} />
                    <Text style={{ marginTop: 16, textAlign: 'center', color: colors.muted }}>{t.empty}</Text>
                  </View>
                }
              />

              {/* Footer Button */}
              <View
                style={{
                  borderTopWidth: 1,
                  borderTopColor: colors.border,
                  padding: 24,
                  paddingTop: 8,
                }}>
                <TouchableOpacity
                  onPress={onClose}
                  style={{
                    width: '100%',
                    alignItems: 'center',
                    borderRadius: 16,
                    paddingVertical: 16,
                    backgroundColor: colors.accent,
                  }}>
                  <Text style={{ fontWeight: '700', color: '#fff' }}>{t.markAllRead}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}
