import React, { useState, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator, Image, } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Eye, EyeOff, Lock } from 'lucide-react-native';
import axios from 'axios';
import { BASE_URL } from '../../env';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BackgroundOrbs } from 'components/BackgroundOrbs';
import { getExpoPushToken, sendPushTokenToServer } from '../../utils/pushTokenHelper';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';

// ─── Traductions ───────────────────────────────────────────────────
const translations = {
  Français: {
    welcome: 'Bienvenue !',
    subtitle: 'Connectez-vous pour accéder à votre espace',
    phone: 'Téléphone',
    password: 'Mot de passe',
    rememberMe: 'Se souvenir de moi',
    forgotPassword: 'Mot de passe oublié ?',
    login: 'Se connecter',
    noAccount: 'Pas encore de compte ? ',
    register: "S'inscrire",
    serverError: 'Serveur injoignable. Vérifiez votre connexion.',
    unknownError: 'Erreur inconnue',
  },
  English: {
    welcome: 'Welcome!',
    subtitle: 'Sign in to access your space',
    phone: 'Phone',
    password: 'Password',
    rememberMe: 'Remember me',
    forgotPassword: 'Forgot password?',
    login: 'Sign in',
    noAccount: "Don't have an account? ",
    register: 'Sign up',
    serverError: 'Server unreachable. Check your connection.',
    unknownError: 'Unknown error',
  },
};

// ─── Écran de connexion ────────────────────────────────────────────
export default function Login() {
  const { isDark, colors } = useTheme();
  const { language } = useLanguage();
  const t = translations[language];
  const router = useRouter();
  const scrollViewRef = useRef<ScrollView>(null);

  // ─── État du formulaire ────────────────────────────────────────
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isPhoneFocused, setIsPhoneFocused] = useState(false);
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Réinitialiser l'erreur quand l'utilisateur modifie les champs
  React.useEffect(() => {
    if (error) setError(null);
  }, [phone, password]);

  // ─── Soumission du formulaire ──────────────────────────────────
  const handleLogin = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await axios.post(
        `${BASE_URL}/api/login`,
        { telephone: `0${phone}`, password },
        { headers: { Accept: 'application/json', 'Content-Type': 'application/json' } }
      );

      if (response.data.message) {
        // Sauvegarder le token et les infos utilisateur
        await AsyncStorage.setItem('userToken', response.data.token);
        if (response.data.user?.id) {
          await AsyncStorage.setItem('userId', String(response.data.user.id));
        }
        if (response.data.user?.first_name) {
          await AsyncStorage.setItem('userName', response.data.user.first_name);
        }

        // Enregistrer le token push après connexion
        try {
          const token = await getExpoPushToken();
          if (token && response.data.user?.id) {
            await sendPushTokenToServer(token, String(response.data.user.id));
          }
        } catch (_) {}

        router.replace('/(tabs)/home');
      }
    } catch (err: any) {
      if (err.response?.data) {
        const serverErrors = err.response.data.errors as Record<string, string[]> | undefined;
        setError(
          serverErrors
            ? Object.values(serverErrors)[0][0]
            : err.response.data.message || t.unknownError
        );
      } else {
        setError(t.serverError);
      }
    } finally {
      setIsLoading(false);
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
            <Text style={{ fontSize: 24, fontWeight: '800', color: colors.text }}>{t.welcome}</Text>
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

          {/* Formulaire de connexion */}
          <View style={{ gap: 12 }}>
            {/* Message d'erreur */}
            {error && (
              <View
                style={{
                  borderRadius: 12,
                  borderWidth: 2,
                  borderColor: '#fecaca',
                  backgroundColor: isDark ? '#7f1d1d20' : '#fef2f2',
                  paddingHorizontal: 16,
                  paddingVertical: 12,
                }}>
                <Text
                  style={{
                    textAlign: 'center',
                    fontSize: 13,
                    fontWeight: '500',
                    color: '#ef4444',
                  }}>
                  {error}
                </Text>
              </View>
            )}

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
                  borderColor: isPhoneFocused ? '#86be3f' : colors.border,
                  backgroundColor: colors.card,
                }}>
                <View
                  style={{
                    borderRightWidth: 1,
                    borderRightColor: colors.border,
                    backgroundColor: colors.surface,
                    paddingHorizontal: 12,
                    paddingVertical: 24,
                  }}>
                  <Text style={{ fontWeight: '700', color: '#459d77' }}>+212</Text>
                </View>
                <TextInput
                  style={{
                    flex: 1,
                    paddingHorizontal: 16,
                    paddingVertical: 24,
                    color: colors.text,
                  }}
                  placeholder="6 00 00 00 00"
                  placeholderTextColor={colors.muted}
                  keyboardType="phone-pad"
                  maxLength={9}
                  value={phone}
                  onChangeText={setPhone}
                  editable={!isLoading}
                  onFocus={() => setIsPhoneFocused(true)}
                  onBlur={() => setIsPhoneFocused(false)}
                />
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
                  borderColor: isPasswordFocused ? '#86be3f' : colors.border,
                  backgroundColor: colors.card,
                  paddingHorizontal: 16,
                }}>
                <Lock size={20} color={colors.muted} style={{ marginRight: 10 }} />
                <TextInput
                  style={{ flex: 1, paddingVertical: 24, color: colors.text }}
                  placeholder="••••••••"
                  placeholderTextColor={colors.muted}
                  secureTextEntry={!showPassword}
                  value={password}
                  onChangeText={setPassword}
                  editable={!isLoading}
                  onFocus={() => {
                    setIsPasswordFocused(true);
                    scrollViewRef.current?.scrollToEnd({ animated: true });
                  }}
                  onBlur={() => setIsPasswordFocused(false)}
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                  {showPassword ? (
                    <EyeOff size={20} color={colors.muted} />
                  ) : (
                    <Eye size={20} color={colors.muted} />
                  )}
                </TouchableOpacity>
              </View>
            </View>

            {/* Se souvenir de moi / Mot de passe oublié */}
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingVertical: 8,
              }}>
              <TouchableOpacity
                style={{ flexDirection: 'row', alignItems: 'center' }}
                onPress={() => setRememberMe(!rememberMe)}
                disabled={isLoading}
                activeOpacity={0.7}>
                <View
                  style={{
                    marginRight: 8,
                    height: 20,
                    width: 20,
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: 6,
                    borderWidth: 2,
                    borderColor: rememberMe ? '#86be3f' : colors.border,
                    backgroundColor: rememberMe ? '#86be3f' : 'transparent',
                  }}>
                  {rememberMe && <Text style={{ fontSize: 10, color: '#fff' }}>✓</Text>}
                </View>
                <Text style={{ fontSize: 13, color: colors.subtext }}>{t.rememberMe}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => router.push('/reset')}
                disabled={isLoading}
                activeOpacity={0.7}>
                <Text style={{ fontSize: 13, fontWeight: '700', color: colors.accent }}>
                  {t.forgotPassword}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Bouton de connexion */}
            <TouchableOpacity
              onPress={handleLogin}
              disabled={isLoading}
              activeOpacity={0.9}
              style={{
                marginTop: 8,
                width: '100%',
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: 12,
                backgroundColor: colors.accent,
                paddingVertical: 24,
              }}>
              {isLoading ? (
                <ActivityIndicator color="white" size="small" />
              ) : (
                <Text
                  style={{ textAlign: 'center', fontSize: 18, fontWeight: '700', color: '#fff' }}>
                  {t.login}
                </Text>
              )}
            </TouchableOpacity>
          </View>

          {/* Lien vers l'inscription */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              paddingBottom: 8,
              paddingTop: 16,
            }}>
            <Text style={{ fontSize: 15, color: colors.subtext }}>{t.noAccount}</Text>
            <TouchableOpacity onPress={() => router.push('/register')}>
              <Text style={{ fontSize: 15, fontWeight: '700', color: colors.accent }}>
                {t.register}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
