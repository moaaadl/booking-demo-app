import React from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  FlatList,
  TouchableWithoutFeedback,
} from 'react-native';
import { X, Bell, Calendar, Info, AlertTriangle, CheckCircle } from 'lucide-react-native';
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
  const { isDark } = useTheme();
  const { language } = useLanguage();
  const t = translations[language];
  return (
    <Modal animationType="fade" transparent={true} visible={visible} onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={onClose}>
        <View className="flex-1 justify-end bg-black/50">
          <TouchableWithoutFeedback>
            <View
              className={`h-[70%] rounded-t-3xl ${isDark ? 'bg-slate-900' : 'bg-white'} shadow-2xl dark:bg-slate-900`}>
              {/* Header */}
              <View
                className={`flex-row items-center justify-between border-b px-6 py-5 ${isDark ? 'border-gray-800' : 'border-gray-100'}`}>
                <View className="flex-row items-center gap-3">
                  <View
                    className={`h-10 w-10 items-center justify-center rounded-full ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}>
                    <Bell size={20} color={isDark ? '#94a3b8' : '#64748b'} />
                  </View>
                  <View>
                    <Text
                      className={`text-xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      {t.title}
                    </Text>
                    <Text className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      {t.subtitle}
                    </Text>
                  </View>
                </View>
                <TouchableOpacity
                  onPress={onClose}
                  className={`h-8 w-8 items-center justify-center rounded-full ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}>
                  <X size={18} color={isDark ? '#94a3b8' : '#64748b'} />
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
                    className={`mb-4 rounded-xl border p-4 ${item.read ? (isDark ? 'border-gray-800 bg-transparent' : 'border-gray-100 bg-transparent') : isDark ? 'border-slate-700 bg-slate-800' : 'border-gray-200 bg-white shadow-sm'}`}>
                    <View className="flex-row gap-4">
                      <View
                        className={`h-10 w-10 items-center justify-center rounded-full ${isDark ? 'bg-blue-900/30' : 'bg-blue-100'}`}>
                        <Info size={20} color="#3b82f6" />
                      </View>

                      <View className="flex-1">
                        <View className="flex-row items-start justify-between">
                          <Text
                            className={`text-base font-semibold ${item.read ? (isDark ? 'text-slate-500' : 'text-slate-600') : isDark ? 'text-white' : 'text-slate-900'}`}>
                            {item.title}
                          </Text>
                          <Text className="mt-1 text-xs text-slate-400">{item.time}</Text>
                        </View>

                        <Text
                          className={`mt-1 text-sm ${item.read ? 'text-slate-400' : isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                          {item.message}
                        </Text>

                        {!item.read && (
                          <View className="mt-2 flex-row items-center gap-1">
                            <View className="h-2 w-2 rounded-full bg-red-400" />
                            <Text className="text-[10px] font-medium text-red-400">{t.new}</Text>
                          </View>
                        )}
                      </View>
                    </View>
                  </TouchableOpacity>
                )}
                ListEmptyComponent={
                  <View className="items-center justify-center py-10">
                    <Bell size={48} color={isDark ? '#475569' : '#cbd5e1'} />
                    <Text className="mt-4 text-center text-slate-400">{t.empty}</Text>
                  </View>
                }
              />

              {/* Footer Button (Optional) */}
              <View
                className={`border-t p-6 pt-2 ${isDark ? 'border-gray-800' : 'border-gray-100'}`}>
                <TouchableOpacity
                  onPress={onClose}
                  className={`w-full items-center rounded-2xl py-4 ${isDark ? 'bg-slate-700' : 'bg-slate-900'}`}>
                  <Text className="font-bold text-white">{t.markAllRead}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}
