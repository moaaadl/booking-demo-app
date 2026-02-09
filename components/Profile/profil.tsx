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
  StyleSheet,
  Platform,
  KeyboardAvoidingView,
  Dimensions,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { BASE_URL } from 'env'; // Ensure this is correct
import { useLanguage } from '../../contexts/LanguageContext';
import { useTheme } from '../../contexts/ThemeContext';
import { BackgroundOrbs } from '../../components/BackgroundOrbs'; // Adjust path if needed

// --- Constants ---
const { width } = Dimensions.get('window');
const COLORS = {
  violet: '#9322e2',
  green1: '#8CC63F',
  green2: '#10B981',
  green3: '#34D399',
  slate: '#64748b',
  dark: '#0f172a',
  white: '#ffffff',
  red: '#ef4444',
  orange: '#f59e0b',
};

type Profile = {
  firstName: string;
  lastName: string;
  phone: string;
};

const translations = {
  Français: {
    prefs: 'Préférences',
    pushTitle: 'Notifications',
    pushSub: 'Alertes et rappels',
    themeLabel: 'Mode Sombre',
    changePassword: 'Mot de passe',
    logout: 'Déconnexion',
    viewDetails: 'Voir détails',
    modalTitle: 'Mon Profil',
    lastName: 'Nom',
    firstName: 'Prénom',
    phone: 'Téléphone',
    changePasswordTitle: 'Sécurité',
    currentPassword: 'Actuel',
    newPassword: 'Nouveau',
    confirmPassword: 'Confirmer',
    save: 'Enregistrer',
    cancel: 'Annuler',
  },
  English: {
    prefs: 'Preferences',
    pushTitle: 'Notifications',
    pushSub: 'Alerts & Reminders',
    themeLabel: 'Dark Mode',
    changePassword: 'Password',
    logout: 'Logout',
    viewDetails: 'View Details',
    modalTitle: 'My Profile',
    lastName: 'Last Name',
    firstName: 'First Name',
    phone: 'Phone',
    changePasswordTitle: 'Security',
    currentPassword: 'Current',
    newPassword: 'New',
    confirmPassword: 'Confirm',
    save: 'Save',
    cancel: 'Cancel',
  },
} as const;

export default function Profil() {
  const router = useRouter();
  const { theme, isDark, setTheme } = useTheme();
  const { language, setLanguage } = useLanguage();

  // State
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [detailsVisible, setDetailsVisible] = useState(false);
  const [changePassVisible, setChangePassVisible] = useState(false);

  // Password Form State
  const [passForm, setPassForm] = useState({ current: '', new: '', confirm: '' });
  const [showPass, setShowPass] = useState({ current: false, new: false, confirm: false });
  const [changingPassword, setChangingPassword] = useState(false);

  const copy = translations[language];

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setIsLoading(true);
    try {
      const token = await AsyncStorage.getItem('userToken');
      const res = await axios.get(`${BASE_URL}/api/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = res.data?.data ?? res.data ?? {};
      setProfile({
        firstName: data.first_name || data.firstName || 'User',
        lastName: data.last_name || data.lastName || '',
        phone: data.phone || data.telephone || '',
      });
    } catch (err) {
      console.log('Error fetching profile', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    Alert.alert(
      language === 'Français' ? 'Déconnexion' : 'Logout',
      language === 'Français' ? 'Voulez-vous vraiment quitter ?' : 'Are you sure?',
      [
        { text: copy.cancel, style: 'cancel' },
        {
          text: copy.logout,
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.multiRemove(['userToken', 'token']);
            router.replace('/');
          },
        },
      ]
    );
  };

  const handleChangePassword = async () => {
    if (!passForm.current || !passForm.new || !passForm.confirm) {
      Alert.alert('Erreur', 'Tous les champs sont requis');
      return;
    }
    if (passForm.new !== passForm.confirm) {
      Alert.alert('Erreur', 'Les mots de passe ne correspondent pas');
      return;
    }

    setChangingPassword(true);
    try {
      const token = await AsyncStorage.getItem('userToken');
      await axios.post(
        `${BASE_URL}/api/change-password`,
        {
          current_password: passForm.current,
          new_password: passForm.new,
          new_password_confirmation: passForm.confirm,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      Alert.alert('Succès', 'Mot de passe mis à jour');
      setChangePassVisible(false);
      setPassForm({ current: '', new: '', confirm: '' });
    } catch (err: any) {
      Alert.alert('Erreur', err.response?.data?.message || 'Erreur inconnue');
    } finally {
      setChangingPassword(false);
    }
  };

  const initials = useMemo(() => {
    return `${profile?.firstName?.[0] ?? ''}${profile?.lastName?.[0] ?? ''}`.toUpperCase();
  }, [profile]);

  // Helper for text colors based on theme
  const textColor = isDark ? '#F1F5F9' : '#1E293B';
  const subTextColor = isDark ? '#94A3B8' : '#64748B';
  const cardBg = isDark ? 'rgba(30, 41, 59, 0.7)' : 'rgba(255, 255, 255)';
  const glassBorder = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(255, 255, 255, 0.6)';

  return (
    <View style={[styles.screen, { backgroundColor: isDark ? '#0f172a' : '#F8FAFC' }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <BackgroundOrbs />

      {isLoading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 100 }}>
          <ActivityIndicator size="large" color={COLORS.violet} />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 60, paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}>
          {/* Header Title */}
          <View style={{ marginBottom: 25 }}>
            <Text
              style={{
                fontSize: 12,
                fontWeight: '700',
                color: COLORS.slate,
                letterSpacing: 1.5,
                textTransform: 'uppercase',
              }}>
              {copy.prefs}
            </Text>
            <Text style={{ fontSize: 36, fontWeight: '900', color: textColor }}>Profil</Text>
          </View>

          {/* Profile Glass Card */}
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => setDetailsVisible(true)}
            style={[localStyles.glassCard, { backgroundColor: cardBg, borderColor: glassBorder }]}>
            <View className="py-4" style={localStyles.avatarContainer}>
              <View style={[localStyles.avatarCircle, { backgroundColor: COLORS.violet }]}>
                <Text style={localStyles.avatarText}>{initials}</Text>
              </View>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 18, fontWeight: '800', color: textColor }}>
                {profile ? `${profile.firstName} ${profile.lastName}` : '---'}
              </Text>
              <View style={localStyles.verifiedBadge}>
                <Ionicons name="checkmark-circle" size={12} color={COLORS.green2} />
                <Text
                  style={{ color: COLORS.green2, fontSize: 10, fontWeight: '800', marginLeft: 4 }}>
                  VERIFIED
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.slate} />
          </TouchableOpacity>

          {/* Preferences Section */}
          <View
            style={[
              localStyles.glassCard,
              {
                flexDirection: 'column',
                marginTop: 15,
                paddingVertical: 10,
                backgroundColor: cardBg,
                borderColor: glassBorder,
              },
            ]}>
            {/* Notifications */}
            <View style={localStyles.row}>
              <View style={[localStyles.iconBox, { backgroundColor: COLORS.violet + '15' }]}>
                <Ionicons name="notifications" size={20} color={COLORS.violet} />
              </View>
              <View style={{ flex: 1, marginLeft: 15 }}>
                <Text style={{ fontSize: 15, fontWeight: '700', color: textColor }}>
                  {copy.pushTitle}
                </Text>
                <Text style={{ fontSize: 12, color: subTextColor }}>{copy.pushSub}</Text>
              </View>
              <Switch
                value={notificationsEnabled}
                onValueChange={setNotificationsEnabled}
                trackColor={{ false: '#cbd5e1', true: COLORS.violet + '80' }}
                thumbColor={notificationsEnabled ? COLORS.violet : '#f8fafc'}
              />
            </View>

            {/* Language */}
            <View
              style={[
                localStyles.row,
                { borderTopWidth: 1, borderTopColor: isDark ? '#334155' : '#f1f5f9' },
              ]}>
              <View style={[localStyles.iconBox, { backgroundColor: COLORS.green1 + '15' }]}>
                <Ionicons name="language" size={20} color={COLORS.green1} />
              </View>
              <View style={{ flex: 1, marginLeft: 15, flexDirection: 'row', gap: 8 }}>
                {['Français', 'English'].map((lang) => (
                  <TouchableOpacity
                    key={lang}
                    onPress={() => setLanguage(lang as any)}
                    style={[
                      localStyles.miniChip,
                      language === lang
                        ? { backgroundColor: COLORS.violet }
                        : { backgroundColor: isDark ? '#334155' : '#f1f5f9' },
                    ]}>
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: '700',
                        color: language === lang ? '#fff' : subTextColor,
                      }}>
                      {lang}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Theme */}
            <View
              style={[
                localStyles.row,
                { borderTopWidth: 1, borderTopColor: isDark ? '#334155' : '#f1f5f9' },
              ]}>
              <View
                style={[localStyles.iconBox, { backgroundColor: isDark ? '#334155' : '#f1f5f9' }]}>
                <Ionicons
                  name={isDark ? 'moon' : 'sunny'}
                  size={20}
                  color={isDark ? '#fbbf24' : '#f59e0b'}
                />
              </View>
              <Text
                style={{
                  flex: 1,
                  marginLeft: 15,
                  fontSize: 15,
                  fontWeight: '600',
                  color: textColor,
                }}>
                {copy.themeLabel}
              </Text>
              <Switch
                value={isDark}
                onValueChange={(val) => setTheme(val ? 'dark' : 'light')}
                trackColor={{ false: '#cbd5e1', true: '#6366f1' }}
              />
            </View>
          </View>

          {/* Security & Logout */}
          <View
            style={[
              localStyles.glassCard,
              {
                flexDirection: 'column',
                marginTop: 15,
                backgroundColor: cardBg,
                borderColor: glassBorder,
              },
            ]}>
            <TouchableOpacity style={localStyles.row} onPress={() => setChangePassVisible(true)}>
              <View style={[localStyles.iconBox, { backgroundColor: '#fff7ed' }]}>
                <Ionicons name="lock-closed" size={20} color={COLORS.orange} />
              </View>
              <Text
                style={{
                  flex: 1,
                  marginLeft: 15,
                  fontSize: 15,
                  fontWeight: '600',
                  color: textColor,
                }}>
                {copy.changePassword}
              </Text>
              <Ionicons name="chevron-forward" size={18} color={COLORS.slate} />
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                localStyles.row,
                { borderTopWidth: 1, borderTopColor: isDark ? '#334155' : '#f1f5f9' },
              ]}
              onPress={handleLogout}>
              <View style={[localStyles.iconBox, { backgroundColor: '#fef2f2' }]}>
                <Ionicons name="log-out" size={20} color={COLORS.red} />
              </View>
              <Text
                style={{
                  flex: 1,
                  marginLeft: 15,
                  fontSize: 15,
                  fontWeight: '600',
                  color: COLORS.red,
                }}>
                {copy.logout}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}

      {/* --- MODAL: PROFILE DETAILS --- */}
      {/* --- MODAL: PROFILE DETAILS --- */}
      <Modal
        visible={detailsVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setDetailsVisible(false)}>
        {/* This TouchableOpacity creates the "Close on click outside" effect */}
        <TouchableOpacity
          style={localStyles.modalOverlay}
          activeOpacity={1}
          onPress={() => setDetailsVisible(false)}>
          {/* This Pressable prevents the click from bubbling up and closing the modal when you click inside the content */}
          <TouchableOpacity activeOpacity={1} onPress={(e) => e.stopPropagation()}>
            <View
              style={[localStyles.modalContent, { backgroundColor: isDark ? '#1e293b' : '#fff' }]}>
              <View style={{ alignItems: 'center', marginBottom: 10 }}>
                <View
                  style={{
                    width: 40,
                    height: 4,
                    borderRadius: 2,
                    backgroundColor: isDark ? '#334155' : '#e2e8f0',
                  }}
                />
              </View>

              <View style={localStyles.modalHeader}>
                <Text style={{ fontSize: 20, fontWeight: '900', color: textColor }}>
                  {copy.modalTitle}
                </Text>
                <TouchableOpacity onPress={() => setDetailsVisible(false)}>
                  <Ionicons name="close" size={24} color={subTextColor} />
                </TouchableOpacity>
              </View>

              <View style={{ gap: 16 }}>
                <InfoRow label={copy.lastName} value={profile?.lastName} isDark={isDark} />
                <InfoRow label={copy.firstName} value={profile?.firstName} isDark={isDark} />
                <InfoRow label={copy.phone} value={profile?.phone} isDark={isDark} />
              </View>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      {/* --- MODAL: CHANGE PASSWORD --- */}
      <Modal
        visible={changePassVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setChangePassVisible(false)}>
        <TouchableOpacity
          style={localStyles.modalOverlay}
          activeOpacity={1}
          onPress={() => setChangePassVisible(false)}>
          <TouchableOpacity activeOpacity={1} onPress={(e) => e.stopPropagation()}>
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
              <View
                style={[
                  localStyles.modalContent,
                  { backgroundColor: isDark ? '#1e293b' : '#fff', paddingBottom: 40 },
                ]}>
                {/* Modal Handle */}
                <View style={{ alignItems: 'center', marginBottom: 20 }}>
                  <View
                    style={{
                      width: 40,
                      height: 4,
                      borderRadius: 2,
                      backgroundColor: isDark ? '#334155' : '#e2e8f0',
                    }}
                  />
                </View>

                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 20,
                  }}>
                  <Text style={{ fontSize: 20, fontWeight: '900', color: textColor }}>
                    {copy.changePasswordTitle}
                  </Text>
                  <TouchableOpacity onPress={() => setChangePassVisible(false)}>
                    <Ionicons name="close" size={24} color={subTextColor} />
                  </TouchableOpacity>
                </View>

                <View style={{ gap: 15 }}>
                  <PassInput
                    label={copy.currentPassword}
                    val={passForm.current}
                    setVal={(t: any) => setPassForm((p) => ({ ...p, current: t }))}
                    visible={showPass.current}
                    toggle={() => setShowPass((p) => ({ ...p, current: !p.current }))}
                    isDark={isDark}
                  />
                  <PassInput
                    label={copy.newPassword}
                    val={passForm.new}
                    setVal={(t: any) => setPassForm((p) => ({ ...p, new: t }))}
                    visible={showPass.new}
                    toggle={() => setShowPass((p) => ({ ...p, new: !p.new }))}
                    isDark={isDark}
                  />
                  <PassInput
                    label={copy.confirmPassword}
                    val={passForm.confirm}
                    setVal={(t: any) => setPassForm((p) => ({ ...p, confirm: t }))}
                    visible={showPass.confirm}
                    toggle={() => setShowPass((p) => ({ ...p, confirm: !p.confirm }))}
                    isDark={isDark}
                  />
                </View>

                <View style={{ flexDirection: 'row', gap: 15, marginTop: 25 }}>
                  <TouchableOpacity
                    onPress={() => setChangePassVisible(false)}
                    style={{
                      flex: 1,
                      padding: 16,
                      borderRadius: 16,
                      backgroundColor: isDark ? '#334155' : '#f1f5f9',
                      alignItems: 'center',
                    }}>
                    <Text style={{ fontWeight: '700', color: subTextColor }}>{copy.cancel}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={handleChangePassword}
                    disabled={changingPassword}
                    style={{
                      flex: 1,
                      padding: 16,
                      borderRadius: 16,
                      backgroundColor: COLORS.violet,
                      alignItems: 'center',
                      shadowColor: COLORS.violet,
                      shadowOpacity: 0.3,
                      shadowOffset: { width: 0, height: 4 },
                      shadowRadius: 8,
                    }}>
                    {changingPassword ? (
                      <ActivityIndicator color="#fff" />
                    ) : (
                      <Text style={{ fontWeight: '700', color: '#fff' }}>{copy.save}</Text>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            </KeyboardAvoidingView>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

// --- Helper Components ---

const InfoRow = ({ label, value, isDark }: any) => (
  <View
    style={{
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: isDark ? '#334155' : '#f1f5f9',
    }}>
    <Text style={{ color: isDark ? '#94a3b8' : '#64748b', fontWeight: '600' }}>{label}</Text>
    <Text style={{ color: isDark ? '#fff' : '#0f172a', fontWeight: '700' }}>{value || '-'}</Text>
  </View>
);

const PassInput = ({ label, val, setVal, visible, toggle, isDark }: any) => (
  <View>
    <Text
      style={{
        fontSize: 12,
        fontWeight: '700',
        color: isDark ? '#94a3b8' : '#64748b',
        marginBottom: 6,
        textTransform: 'uppercase',
      }}>
      {label}
    </Text>
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: isDark ? '#334155' : '#e2e8f0',
        borderRadius: 14,
        backgroundColor: isDark ? '#0f172a' : '#f8fafc',
        paddingHorizontal: 12,
        height: 50,
      }}>
      <Ionicons name="lock-closed-outline" size={18} color={isDark ? '#64748b' : '#94a3b8'} />
      <TextInput
        value={val}
        onChangeText={setVal}
        secureTextEntry={!visible}
        style={{ flex: 1, marginLeft: 10, color: isDark ? '#fff' : '#0f172a', fontWeight: '600' }}
        placeholder="••••••••"
        placeholderTextColor={isDark ? '#475569' : '#cbd5e1'}
      />
      <TouchableOpacity onPress={toggle}>
        <Ionicons
          name={visible ? 'eye-off' : 'eye'}
          size={20}
          color={isDark ? '#64748b' : '#94a3b8'}
        />
      </TouchableOpacity>
    </View>
  </View>
);

// --- Local Styles ---

const styles = StyleSheet.create({
  screen: { flex: 1 },
});

const localStyles = StyleSheet.create({
  glassCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 24,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  avatarContainer: {
    padding: 3,
    backgroundColor: 'transparent',
    borderRadius: 50,
    marginRight: 15,
  },
  avatarCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '900',
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.green3 + '20',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    marginTop: 4,
    alignSelf: 'flex-start',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 20,
  },
});
