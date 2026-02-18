import React, { useState, useRef } from 'react';
import { View, Text, TextInput, Alert, TouchableOpacity, KeyboardAvoidingView, Platform, Image, ScrollView, } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Eye, EyeOff, CheckCircle2 } from 'lucide-react-native';
import axios from 'axios';
import { BASE_URL } from '../../env';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BackgroundOrbs } from 'components/BackgroundOrbs';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';

// ─── Traductions ───────────────────────────────────────────────────
const translations = {
  Français: {
    title: 'Créer un compte',
    subtitle: 'Inscrivez-vous pour commencer !',
    lastName: 'Nom',
    firstName: 'Prénom',
    phone: 'Téléphone',
    password: 'Mot de passe',
    confirmPassword: 'Confirmer Mot de passe',
    passwordHint: 'Min. 6 caractères, 1 Majuscule, 1 Chiffre',
    register: "S'inscrire",
    hasAccount: 'Déjà un compte ? ',
    login: 'Se connecter',
    errorTitle: 'Erreur',
    connectionError: 'Erreur Connexion',
    serverError: 'Serveur injoignable',
    unknownError: 'Erreur inconnue',
  },
  English: {
    title: 'Create an account',
    subtitle: 'Sign up to get started!',
    lastName: 'Last name',
    firstName: 'First name',
    phone: 'Phone',
    password: 'Password',
    confirmPassword: 'Confirm Password',
    passwordHint: 'Min. 6 characters, 1 Uppercase, 1 Number',
    register: 'Sign up',
    hasAccount: 'Already have an account? ',
    login: 'Sign in',
    errorTitle: 'Error',
    connectionError: 'Connection Error',
    serverError: 'Server unreachable',
    unknownError: 'Unknown error',
  },
};

// ─── Écran d'inscription ───────────────────────────────────────────
export default function Register() {
  const { colors } = useTheme();
  const { language } = useLanguage();
  const t = translations[language];
  const router = useRouter();
  const scrollViewRef = useRef<ScrollView>(null);

  // ─── État du formulaire ────────────────────────────────────────
  const [nom, setNom] = useState('');
  const [prenom, setPrenom] = useState('');
  const [telephone, setTelephone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // ─── Validation en temps réel ──────────────────────────────────
  const isPhoneValid = /^[67]\d{8}$/.test(telephone);
  const isPasswordValid = password.length >= 6 && /[A-Z]/.test(password) && /[0-9]/.test(password);
  const passwordsMatch = confirmPassword === password && confirmPassword !== '';
  const isConfirmValid = isPasswordValid && passwordsMatch;
  const isFormValid = nom && prenom && isPhoneValid && isPasswordValid && isConfirmValid;

  // ─── Soumission du formulaire ──────────────────────────────────
  const handleRegister = async () => {
    if (!isFormValid) return;

    try {
      const response = await axios.post(
        `${BASE_URL}/api/register`,
        { first_name: prenom, last_name: nom, telephone, password },
        { headers: { Accept: 'application/json', 'Content-Type': 'application/json' } }
      );

      await AsyncStorage.setItem('userToken', response.data.access_token);
      if (response.data.user?.first_name) {
        await AsyncStorage.setItem('userName', response.data.user.first_name);
      }
      router.replace('/(tabs)/home');
    } catch (err: any) {
      if (err.response?.data) {
        const serverErrors = err.response.data.errors as Record<string, string[]> | undefined;
        const message = serverErrors
          ? Object.values(serverErrors)[0][0]
          : err.response.data.message || t.unknownError;
        Alert.alert(t.errorTitle, message);
      } else {
        Alert.alert(t.connectionError, t.serverError);
      }
    }
  };

  // ─── Rendu ─────────────────────────────────────────────────────
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <BackgroundOrbs />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
        style={{ flex: 1 }}>
        <ScrollView
          ref={scrollViewRef}
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: 'space-between',
            paddingHorizontal: 24,
            paddingVertical: 16,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          {/* Logo */}
          <View style={{ alignItems: 'center' }}>
            <Image
              source={require('../../assets/logo-bellacure.png')}
              resizeMode="contain"
              style={{ height: 160, width: 300 }}
            />
          </View>

          {/* Titre et sous-titre */}
          <View style={{ alignItems: 'center' }}>
            <Text style={{ fontSize: 24, fontWeight: '800', color: colors.text }}>{t.title}</Text>
            <Text
              style={{
                marginTop: 4,
                textAlign: 'center',
                fontSize: 13,
                fontWeight: '500',
                color: '#86be3f',
              }}>
              {t.subtitle}
            </Text>
          </View>

          {/* Formulaire d'inscription */}
          <View style={{ gap: 12 }}>
            {/* Champ nom */}
            <View>
              <Text
                style={{
                  marginBottom: 4,
                  marginLeft: 4,
                  fontSize: 11,
                  fontWeight: '700',
                  color: colors.subtext,
                }}>
                {t.lastName}
              </Text>
              <TextInput
                style={{
                  borderRadius: 12,
                  borderWidth: 2,
                  borderColor: colors.border,
                  backgroundColor: colors.card,
                  paddingHorizontal: 16,
                  paddingVertical: 12,
                  color: colors.text,
                }}
                placeholder={t.lastName}
                placeholderTextColor={colors.muted}
                value={nom}
                onChangeText={setNom}
              />
            </View>

            {/* Champ prénom */}
            <View>
              <Text
                style={{
                  marginBottom: 4,
                  marginLeft: 4,
                  fontSize: 11,
                  fontWeight: '700',
                  color: colors.subtext,
                }}>
                {t.firstName}
              </Text>
              <TextInput
                style={{
                  borderRadius: 12,
                  borderWidth: 2,
                  borderColor: colors.border,
                  backgroundColor: colors.card,
                  paddingHorizontal: 16,
                  paddingVertical: 12,
                  color: colors.text,
                }}
                placeholder={t.firstName}
                placeholderTextColor={colors.muted}
                value={prenom}
                onChangeText={setPrenom}
              />
            </View>

            {/* Champ téléphone */}
            <View>
              <Text
                style={{
                  marginBottom: 4,
                  marginLeft: 4,
                  fontSize: 11,
                  fontWeight: '700',
                  color: colors.subtext,
                }}>
                {t.phone}
              </Text>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  overflow: 'hidden',
                  borderRadius: 12,
                  borderWidth: 2,
                  borderColor: isPhoneValid ? '#86be3f' : colors.border,
                  backgroundColor: colors.card,
                }}>
                <View
                  style={{
                    borderRightWidth: 1,
                    borderRightColor: colors.border,
                    backgroundColor: colors.surface,
                    paddingHorizontal: 12,
                    paddingVertical: 12,
                  }}>
                  <Text style={{ fontWeight: '700', color: '#459d77' }}>+212</Text>
                </View>
                <TextInput
                  style={{
                    flex: 1,
                    paddingHorizontal: 16,
                    paddingVertical: 12,
                    color: colors.text,
                  }}
                  placeholder="6 00 00 00 00"
                  placeholderTextColor={colors.muted}
                  keyboardType="phone-pad"
                  maxLength={9}
                  value={telephone}
                  onChangeText={setTelephone}
                />
                {isPhoneValid && (
                  <View style={{ paddingRight: 12 }}>
                    <CheckCircle2 size={18} color="#86be3f" />
                  </View>
                )}
              </View>
            </View>

            {/* Champ mot de passe */}
            <View>
              <Text
                style={{
                  marginBottom: 4,
                  marginLeft: 4,
                  fontSize: 11,
                  fontWeight: '700',
                  color: colors.subtext,
                }}>
                {t.password}
              </Text>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  borderRadius: 12,
                  borderWidth: 2,
                  borderColor: isPasswordValid
                    ? '#86be3f'
                    : password.length > 0
                      ? '#f87171'
                      : colors.border,
                  backgroundColor: colors.card,
                  paddingHorizontal: 16,
                }}>
                <TextInput
                  style={{ flex: 1, paddingVertical: 12, color: colors.text }}
                  placeholder="••••••••"
                  placeholderTextColor={colors.muted}
                  secureTextEntry={!showPass}
                  value={password}
                  onChangeText={setPassword}
                  onFocus={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
                />
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  {isPasswordValid && <CheckCircle2 size={16} color="#86be3f" />}
                  <TouchableOpacity onPress={() => setShowPass(!showPass)}>
                    {showPass ? (
                      <EyeOff size={20} color={colors.muted} />
                    ) : (
                      <Eye size={20} color={colors.muted} />
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            {/* Champ confirmation mot de passe */}
            <View>
              <Text
                style={{
                  marginBottom: 4,
                  marginLeft: 4,
                  fontSize: 11,
                  fontWeight: '700',
                  color: colors.subtext,
                }}>
                {t.confirmPassword}
              </Text>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  borderRadius: 12,
                  borderWidth: 2,
                  borderColor: isConfirmValid
                    ? '#86be3f'
                    : confirmPassword.length > 0 && !passwordsMatch
                      ? '#f87171'
                      : colors.border,
                  backgroundColor: colors.card,
                  paddingHorizontal: 16,
                }}>
                <TextInput
                  style={{ flex: 1, paddingVertical: 12, color: colors.text }}
                  placeholder="••••••••"
                  placeholderTextColor={colors.muted}
                  secureTextEntry={!showConfirm}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  onFocus={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
                />
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  {isConfirmValid && <CheckCircle2 size={16} color="#86be3f" />}
                  <TouchableOpacity onPress={() => setShowConfirm(!showConfirm)}>
                    {showConfirm ? (
                      <EyeOff size={20} color={colors.muted} />
                    ) : (
                      <Eye size={20} color={colors.muted} />
                    )}
                  </TouchableOpacity>
                </View>
              </View>
              <Text
                style={{
                  marginLeft: 4,
                  marginTop: 4,
                  textAlign: 'center',
                  fontSize: 10,
                  color: colors.muted,
                }}>
                {t.passwordHint}
              </Text>
            </View>

            {/* Bouton d'inscription */}
            <TouchableOpacity
              onPress={handleRegister}
              disabled={!isFormValid}
              activeOpacity={0.9}
              style={{
                marginTop: 8,
                width: '100%',
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: 12,
                paddingVertical: 16,
                backgroundColor: isFormValid ? colors.accent : colors.border,
              }}>
              <Text
                style={{
                  textAlign: 'center',
                  fontSize: 18,
                  fontWeight: '700',
                  color: isFormValid ? '#fff' : colors.muted,
                }}>
                {t.register}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Lien vers la connexion */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              paddingBottom: 8,
              paddingTop: 16,
            }}>
            <Text style={{ fontSize: 15, color: colors.subtext }}>{t.hasAccount}</Text>
            <TouchableOpacity onPress={() => router.replace('/')}>
              <Text style={{ fontSize: 15, fontWeight: '700', color: colors.accent }}>
                {t.login}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
