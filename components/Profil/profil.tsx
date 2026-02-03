import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { styles, COLORS } from './profil.styles';
import { BASE_URL } from 'env';
import { useLanguage } from '../../contexts/LanguageContext';

type Profile = {
  firstName: string;
  lastName: string;
  phone: string;
};

const translations = {
  Français: {
    prefs: 'Préférences',
    pushTitle: 'Notifications push',
    pushSub: 'Rappels, mises à jour et alertes',
    experience: 'Expérience',
    changePassword: 'Modifier le mot de passe',
    language: 'Langue',
    themeLabel: 'Thème',
    logout: 'Se déconnecter',
    viewDetails: 'Voir les informations',
    modalTitle: 'Informations du profil',
    lastName: 'Nom',
    firstName: 'Prénom',
    phone: 'Téléphone',
  },
  English: {
    prefs: 'Preferences',
    pushTitle: 'Push notifications',
    pushSub: 'Reminders, updates, and alerts',
    experience: 'Experience',
    changePassword: 'Change password',
    language: 'Language',
    themeLabel: 'Theme',
    logout: 'Logout',
    viewDetails: 'View profile details',
    modalTitle: 'Profile information',
    lastName: 'Last name',
    firstName: 'First name',
    phone: 'Phone',
  },
} as const;

export default function Profil() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [detailsVisible, setDetailsVisible] = useState(false);
  const { language, setLanguage } = useLanguage();

  const isDark = theme === 'dark';
  const copy = translations[language];

  useEffect(() => {
    const fetchProfile = async () => {
      setIsLoading(true);
      setLoadError(null);
      try {
        const token = await AsyncStorage.getItem('token');
        const res = await axios.get(`${BASE_URL}/api/profile`, {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        });

        const data = res.data?.data ?? res.data ?? {};
        setProfile({
          firstName: data.first_name || data.firstName || '',
          lastName: data.last_name || data.lastName || '',
          phone: data.phone || data.telephone || '',
        });
      } catch (err) {
        setLoadError(language === 'Français' ? 'Impossible de charger le profil' : 'Unable to load profile');
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [language]);

  const themeStyles = useMemo(
    () => ({
      screen: { backgroundColor: isDark ? '#0b1220' : '#fff' },
      container: { backgroundColor: isDark ? '#0f172a' : COLORS.surface },
      card: {
        backgroundColor: isDark ? '#0f172a' : '#fff',
        borderWidth: isDark ? 1 : 0,
        borderColor: isDark ? '#1f2937' : COLORS.border,
      },
      titleText: { color: isDark ? '#f8fafc' : COLORS.ink },
      subText: { color: isDark ? '#cbd5e1' : COLORS.slate },
      bodyText: { color: isDark ? '#e5e7eb' : COLORS.ink },
      rowBorder: { borderColor: isDark ? '#1f2937' : COLORS.border },
      chip: {
        backgroundColor: isDark ? '#0f172a' : '#fff',
        borderColor: isDark ? '#1f2937' : COLORS.border,
      },
      chipText: { color: isDark ? '#e2e8f0' : COLORS.slate },
      modalCard: { backgroundColor: isDark ? '#111827' : '#fff' },
      modalTitle: { color: isDark ? '#f8fafc' : COLORS.ink },
      infoLabel: { color: isDark ? '#cbd5e1' : COLORS.slate },
      infoValue: { color: isDark ? '#f8fafc' : COLORS.ink },
    }),
    [isDark]
  );

  const initials = useMemo(() => {
    const firstInitial = profile?.firstName?.[0] ?? '';
    const lastInitial = profile?.lastName?.[0] ?? '';
    return `${firstInitial}${lastInitial}`.toUpperCase();
  }, [profile?.firstName, profile?.lastName]);

  const handleLogout = () => {
    Alert.alert('Logout', 'You have been logged out.');
  };

  return (
    <View style={[styles.screen, themeStyles.screen]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />

      <ScrollView
        contentContainerStyle={[styles.container, themeStyles.container]}
        showsVerticalScrollIndicator={false}>
        {isLoading && (
          <View style={styles.loadingRow}>
            <ActivityIndicator color={COLORS.violet} size="small" />
            <Text style={[styles.prefSubtitle, themeStyles.subText]}>
              {language === 'Français' ? 'Chargement...' : 'Loading...'}
            </Text>
          </View>
        )}
        {loadError && !isLoading && (
          <View style={styles.errorRow}>
            <Ionicons name="alert-circle" size={18} color="#dc2626" />
            <Text style={[styles.prefSubtitle, { color: '#dc2626' }]}>{loadError}</Text>
            <TouchableOpacity onPress={() => setLoadError(null)}>
              <Text style={[styles.prefSubtitle, { color: COLORS.violet, fontWeight: '700' }]}>
                {language === 'Français' ? 'Réessayer' : 'Retry'}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        <TouchableOpacity
          style={[styles.headerCard, themeStyles.card]}
          activeOpacity={0.9}
          onPress={() => setDetailsVisible(true)}>
          <View style={styles.avatarWrap}>
            <View style={styles.avatarBadge} />
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
          </View>
          <View style={styles.headerTextWrap}>
            <Text style={[styles.nameText, themeStyles.titleText]}>{`${profile?.firstName ?? ''} ${
              profile?.lastName ?? ''
            }`}</Text>
          </View>
          <View style={styles.tagsRow}>
            <View style={[styles.tagPill, { backgroundColor: COLORS.green3 + '26' }]}>
              <Ionicons name="shield-checkmark" size={14} color={COLORS.green2} />
              <Text style={[styles.tagText, { color: COLORS.green2 }]}>Verified</Text>
            </View>
          </View>
          <View style={styles.viewProfileRow}>
            <Text style={styles.viewProfileText}>{copy.viewDetails}</Text>
            <Ionicons name="chevron-forward" size={18} color={COLORS.slate} />
          </View>
        </TouchableOpacity>

        <View style={[styles.sectionCard, themeStyles.card]}>
          <Text style={[styles.sectionTitle, themeStyles.titleText]}>{copy.prefs}</Text>
          <View style={[styles.prefRow, themeStyles.rowBorder]}>
            <View>
              <Text style={[styles.prefTitle, themeStyles.bodyText]}>{copy.pushTitle}</Text>
              <Text style={[styles.prefSubtitle, themeStyles.subText]}>{copy.pushSub}</Text>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              thumbColor={notificationsEnabled ? COLORS.violet : '#f4f4f5'}
              trackColor={{ false: '#d1d5db', true: COLORS.violet + '80' }}
            />
          </View>
        </View>

        <View style={[styles.sectionCard, themeStyles.card]}>
          <Text style={[styles.sectionTitle, themeStyles.titleText]}>{copy.experience}</Text>
          <TouchableOpacity style={[styles.linkRow, themeStyles.rowBorder]} activeOpacity={0.85}>
            <View style={styles.linkLeft}>
              <View style={[styles.linkIcon, { backgroundColor: COLORS.violet + '1a' }]}> 
                <Ionicons name="key" size={18} color={COLORS.violet} />
              </View>
              <Text style={[styles.linkText, themeStyles.bodyText]}>{copy.changePassword}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.slate} />
          </TouchableOpacity>
          <View style={[styles.linkRow, themeStyles.rowBorder]}>
            <View style={styles.linkLeft}>
              <View style={[styles.linkIcon, { backgroundColor: COLORS.green3 + '1a' }]}> 
                <Ionicons name="language" size={18} color={COLORS.green4} />
              </View>
              <Text style={[styles.linkText, themeStyles.bodyText]}>{copy.language}</Text>
            </View>
            <View style={styles.chipRow}>
              {(['Français', 'English'] as const).map(option => (
                <TouchableOpacity
                  key={option}
                  style={[
                    styles.chip,
                    themeStyles.chip,
                    option === language && { backgroundColor: COLORS.violet + '1a', borderColor: COLORS.violet },
                  ]}
                  onPress={() => setLanguage(option)}
                  activeOpacity={0.85}>
                  <Text
                    style={[
                      styles.chipText,
                      themeStyles.chipText,
                      option === language && { color: COLORS.violet },
                    ]}>
                    {option}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          <View style={[styles.linkRow, themeStyles.rowBorder]}>
            <View style={styles.linkLeft}>
              <View style={[styles.linkIcon, { backgroundColor: COLORS.green1 + '1a' }]}> 
                <Ionicons name={theme === 'dark' ? 'moon' : 'sunny'} size={18} color={COLORS.green1} />
              </View>
              <Text style={[styles.linkText, themeStyles.bodyText]}>{copy.themeLabel}</Text>
            </View>
            <View style={styles.themeToggleRow}>
              <Text style={styles.themeLabel}>{theme === 'dark' ? 'Dark' : 'Light'}</Text>
              <Switch
                value={theme === 'dark'}
                onValueChange={val => setTheme(val ? 'dark' : 'light')}
                thumbColor={theme === 'dark' ? COLORS.violet : '#f4f4f5'}
                trackColor={{ false: '#d1d5db', true: COLORS.violet + '80' }}
              />
            </View>
          </View>
          <TouchableOpacity style={styles.linkRow} activeOpacity={0.85} onPress={handleLogout}>
            <View style={styles.linkLeft}>
              <View style={[styles.linkIcon, { backgroundColor: '#fee2e2' }]}> 
                <Ionicons name="log-out" size={18} color="#dc2626" />
              </View>
              <Text style={[styles.linkText, { color: '#dc2626' }]}>{copy.logout}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.slate} />
          </TouchableOpacity>
        </View>
      </ScrollView>

      <Modal visible={detailsVisible} transparent animationType="slide" onRequestClose={() => setDetailsVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, themeStyles.modalCard]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, themeStyles.modalTitle]}>{copy.modalTitle}</Text>
              <TouchableOpacity onPress={() => setDetailsVisible(false)}>
                <Ionicons name="close" size={22} color={COLORS.slate} />
              </TouchableOpacity>
            </View>
            <View style={[styles.infoRow, themeStyles.rowBorder]}>
              <Text style={[styles.infoLabel, themeStyles.infoLabel]}>{copy.lastName}</Text>
              <Text style={[styles.infoValue, themeStyles.infoValue]}>{profile?.lastName ?? ''}</Text>
            </View>
            <View style={[styles.infoRow, themeStyles.rowBorder]}>
              <Text style={[styles.infoLabel, themeStyles.infoLabel]}>{copy.firstName}</Text>
              <Text style={[styles.infoValue, themeStyles.infoValue]}>{profile?.firstName ?? ''}</Text>
            </View>
            <View style={[styles.infoRow, themeStyles.rowBorder]}>
              <Text style={[styles.infoLabel, themeStyles.infoLabel]}>{copy.phone}</Text>
              <Text style={[styles.infoValue, themeStyles.infoValue]}>{profile?.phone ?? ''}</Text>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
