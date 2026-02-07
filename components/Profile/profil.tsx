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
  TextInput,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { styles, COLORS } from './profil.styles';
import { BASE_URL } from 'env';
import { useLanguage } from '../../contexts/LanguageContext';
import { useTheme } from '../../contexts/ThemeContext';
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
    changePasswordTitle: 'Changer le mot de passe',
    currentPassword: 'Mot de passe actuel',
    newPassword: 'Nouveau mot de passe',
    confirmPassword: 'Confirmer le mot de passe',
    save: 'Enregistrer',
    cancel: 'Annuler',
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
    changePasswordTitle: 'Change password',
    currentPassword: 'Current password',
    newPassword: 'New password',
    confirmPassword: 'Confirm password',
    save: 'Save',
    cancel: 'Cancel',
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
  const router = useRouter();
  const { theme, isDark, colors, setTheme } = useTheme();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [detailsVisible, setDetailsVisible] = useState(false);
  const [changePassVisible, setChangePassVisible] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);
  const [changePassError, setChangePassError] = useState<string | null>(null);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { language, setLanguage } = useLanguage();

  const copy = translations[language];

  useEffect(() => {
    const fetchProfile = async () => {
      setIsLoading(true);
      setLoadError(null);
      try {
        const token = await AsyncStorage.getItem('userToken');
        if (!token) {
          setLoadError(
            language === 'Français'
              ? 'Token manquant: connectez-vous.'
              : 'Missing token: please log in.'
          );
          return;
        }

        const res = await axios.get(`${BASE_URL}/api/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const data = res.data?.data ?? res.data ?? {};
        setProfile({
          firstName: data.first_name || data.firstName || '',
          lastName: data.last_name || data.lastName || '',
          phone: data.phone || data.telephone || '',
        });
      } catch (err) {
        setLoadError(
          language === 'Français' ? 'Impossible de charger le profil' : 'Unable to load profile'
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [language]);

  const themeStyles = useMemo(
    () => ({
      screen: { backgroundColor: colors.background },
      container: { backgroundColor: colors.surface },
      card: {
        backgroundColor: colors.card,
        borderWidth: 1,
        borderColor: colors.border,
      },
      titleText: { color: colors.text },
      subText: { color: colors.subtext },
      bodyText: { color: colors.text },
      rowBorder: { borderColor: colors.border },
      chip: {
        backgroundColor: colors.card,
        borderColor: colors.border,
      },
      chipText: { color: colors.subtext },
      modalCard: { backgroundColor: colors.card },
      modalTitle: { color: colors.text },
      infoLabel: { color: colors.subtext },
      infoValue: { color: colors.text },
    }),
    [colors]
  );

  const initials = useMemo(() => {
    const firstInitial = profile?.firstName?.[0] ?? '';
    const lastInitial = profile?.lastName?.[0] ?? '';
    return `${firstInitial}${lastInitial}`.toUpperCase();
  }, [profile?.firstName, profile?.lastName]);

  const handleLogout = async () => {
    await AsyncStorage.removeItem('userToken');
    await AsyncStorage.removeItem('token');
    router.replace('/');
  };

  const closeChangePassword = () => {
    setChangePassVisible(false);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setChangePassError(null);
    setShowCurrentPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      setChangePassError(
        language === 'Français' ? 'Tous les champs sont requis' : 'All fields are required'
      );
      return;
    }
    if (newPassword !== confirmPassword) {
      setChangePassError(
        language === 'Français'
          ? 'Les mots de passe ne correspondent pas'
          : 'Passwords do not match'
      );
      return;
    }

    setChangingPassword(true);
    setChangePassError(null);
    try {
      const token = await AsyncStorage.getItem('userToken');
      await axios.post(
        `${BASE_URL}/api/change-password`,
        {
          current_password: currentPassword,
          new_password: newPassword,
          new_password_confirmation: confirmPassword,
        },
        {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        }
      );

      Alert.alert(
        copy.changePasswordTitle,
        language === 'Français' ? 'Mot de passe mis à jour' : 'Password updated'
      );
      closeChangePassword();
    } catch (err: any) {
      const serverMessage = err?.response?.data?.message;
      setChangePassError(
        serverMessage || (language === 'Français' ? 'Échec de la mise à jour' : 'Update failed')
      );
    } finally {
      setChangingPassword(false);
    }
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
            <Text
              style={[
                styles.nameText,
                themeStyles.titleText,
              ]}>{`${profile?.firstName ?? ''} ${profile?.lastName ?? ''}`}</Text>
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
          <TouchableOpacity
            style={[styles.linkRow, themeStyles.rowBorder]}
            activeOpacity={0.85}
            onPress={() => setChangePassVisible(true)}>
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
              {(['Français', 'English'] as const).map((option) => (
                <TouchableOpacity
                  key={option}
                  style={[
                    styles.chip,
                    themeStyles.chip,
                    option === language && {
                      backgroundColor: COLORS.violet + '1a',
                      borderColor: COLORS.violet,
                    },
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
              <View
                style={[
                  styles.linkIcon,
                  { backgroundColor: isDark ? '#1e293b' : COLORS.green1 + '1a' },
                ]}>
                <Ionicons
                  name={theme === 'dark' ? 'moon' : 'sunny'}
                  size={18}
                  color={COLORS.green1}
                />
              </View>
              <Text style={[styles.linkText, themeStyles.bodyText]}>{copy.themeLabel}</Text>
            </View>
            <View style={styles.themeToggleRow}>
              <Text style={styles.themeLabel}>{theme === 'dark' ? 'Dark' : 'Light'}</Text>
              <Switch
                value={theme === 'dark'}
                onValueChange={(val) => setTheme(val ? 'dark' : 'light')}
                thumbColor={theme === 'dark' ? colors.accent : '#f4f4f5'}
                trackColor={{ false: colors.border, true: colors.accent + '80' }}
              />
            </View>
          </View>
          <TouchableOpacity
            style={[styles.linkRow, themeStyles.rowBorder]}
            activeOpacity={0.85}
            onPress={handleLogout}>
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

      <Modal
        visible={detailsVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setDetailsVisible(false)}>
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
              <Text style={[styles.infoValue, themeStyles.infoValue]}>
                {profile?.lastName ?? ''}
              </Text>
            </View>
            <View style={[styles.infoRow, themeStyles.rowBorder]}>
              <Text style={[styles.infoLabel, themeStyles.infoLabel]}>{copy.firstName}</Text>
              <Text style={[styles.infoValue, themeStyles.infoValue]}>
                {profile?.firstName ?? ''}
              </Text>
            </View>
            <View style={[styles.infoRow, themeStyles.rowBorder]}>
              <Text style={[styles.infoLabel, themeStyles.infoLabel]}>{copy.phone}</Text>
              <Text style={[styles.infoValue, themeStyles.infoValue]}>{profile?.phone ?? ''}</Text>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={changePassVisible}
        transparent
        animationType="slide"
        onRequestClose={closeChangePassword}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, themeStyles.modalCard]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, themeStyles.modalTitle]}>
                {copy.changePasswordTitle}
              </Text>
              <TouchableOpacity onPress={closeChangePassword}>
                <Ionicons name="close" size={22} color={COLORS.slate} />
              </TouchableOpacity>
            </View>

            {changePassError && (
              <View style={[styles.errorRow, { marginBottom: 12 }]}>
                <Ionicons name="alert-circle" size={18} color="#dc2626" />
                <Text style={[styles.prefSubtitle, { color: '#dc2626', marginLeft: 6 }]}>
                  {changePassError}
                </Text>
              </View>
            )}

            <View style={{ gap: 12 }}>
              <View>
                <Text style={[styles.infoLabel, themeStyles.infoLabel]}>
                  {copy.currentPassword}
                </Text>
                <View
                  style={{
                    borderWidth: 1,
                    borderColor: themeStyles.rowBorder.borderColor,
                    borderRadius: 10,
                    paddingHorizontal: 8,
                    paddingVertical: 4,
                    flexDirection: 'row',
                    alignItems: 'center',
                  }}>
                  <TextInput
                    style={[
                      styles.infoValue,
                      { flex: 1, paddingHorizontal: 4, paddingVertical: 6, color: colors.text },
                    ]}
                    placeholder="••••••••"
                    placeholderTextColor={colors.muted}
                    secureTextEntry={!showCurrentPassword}
                    value={currentPassword}
                    onChangeText={setCurrentPassword}
                  />
                  <TouchableOpacity onPress={() => setShowCurrentPassword((prev) => !prev)}>
                    <Ionicons
                      name={showCurrentPassword ? 'eye-off' : 'eye'}
                      size={20}
                      color={COLORS.slate}
                    />
                  </TouchableOpacity>
                </View>
              </View>
              <View>
                <Text style={[styles.infoLabel, themeStyles.infoLabel]}>{copy.newPassword}</Text>
                <View
                  style={{
                    borderWidth: 1,
                    borderColor: themeStyles.rowBorder.borderColor,
                    borderRadius: 10,
                    paddingHorizontal: 8,
                    paddingVertical: 4,
                    flexDirection: 'row',
                    alignItems: 'center',
                  }}>
                  <TextInput
                    style={[
                      styles.infoValue,
                      { flex: 1, paddingHorizontal: 4, paddingVertical: 6, color: colors.text },
                    ]}
                    placeholder="••••••••"
                    placeholderTextColor={colors.muted}
                    secureTextEntry={!showNewPassword}
                    value={newPassword}
                    onChangeText={setNewPassword}
                  />
                  <TouchableOpacity onPress={() => setShowNewPassword((prev) => !prev)}>
                    <Ionicons
                      name={showNewPassword ? 'eye-off' : 'eye'}
                      size={20}
                      color={COLORS.slate}
                    />
                  </TouchableOpacity>
                </View>
              </View>
              <View>
                <Text style={[styles.infoLabel, themeStyles.infoLabel]}>
                  {copy.confirmPassword}
                </Text>
                <View
                  style={{
                    borderWidth: 1,
                    borderColor: themeStyles.rowBorder.borderColor,
                    borderRadius: 10,
                    paddingHorizontal: 8,
                    paddingVertical: 4,
                    flexDirection: 'row',
                    alignItems: 'center',
                  }}>
                  <TextInput
                    style={[
                      styles.infoValue,
                      { flex: 1, paddingHorizontal: 4, paddingVertical: 6, color: colors.text },
                    ]}
                    placeholder="••••••••"
                    placeholderTextColor={colors.muted}
                    secureTextEntry={!showConfirmPassword}
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                  />
                  <TouchableOpacity onPress={() => setShowConfirmPassword((prev) => !prev)}>
                    <Ionicons
                      name={showConfirmPassword ? 'eye-off' : 'eye'}
                      size={20}
                      color={COLORS.slate}
                    />
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            <View
              style={{ flexDirection: 'row', justifyContent: 'flex-end', marginTop: 18, gap: 12 }}>
              <TouchableOpacity
                style={[
                  styles.chip,
                  themeStyles.chip,
                  { paddingHorizontal: 14, paddingVertical: 10 },
                ]}
                onPress={closeChangePassword}
                disabled={changingPassword}>
                <Text style={[styles.chipText, themeStyles.chipText]}>{copy.cancel}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.linkRow,
                  {
                    paddingHorizontal: 14,
                    paddingVertical: 10,
                    borderRadius: 12,
                    backgroundColor: COLORS.violet,
                    borderWidth: 0,
                  },
                ]}
                onPress={handleChangePassword}
                activeOpacity={0.85}
                disabled={changingPassword}>
                {changingPassword ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <Text style={{ color: '#fff', fontWeight: '700' }}>{copy.save}</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
