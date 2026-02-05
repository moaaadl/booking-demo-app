import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  Alert,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Eye, EyeOff, Lock } from 'lucide-react-native';
import axios from 'axios';
import { BASE_URL } from 'env';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function Login() {
  const router = useRouter();
  const scrollViewRef = useRef<ScrollView>(null);

  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [isPhoneFocused, setIsPhoneFocused] = useState(false);
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  React.useEffect(() => {
    if (error) {
      setError(null);
    }
  }, [phone, password]);

  const handleLogin = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await axios.post(
        `${BASE_URL}/api/login`,
        {
          telephone: `0${phone}`,
          password: password,
        },
        {
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.data.token) {
        const token = response.data.token;
        console.log('Login successful. Token:', token);
        await AsyncStorage.setItem('userToken', token);
        console.log('Token saved to AsyncStorage');

        try {
            const userResponse = await axios.get(`${BASE_URL}/api/profile`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if (userResponse.data) {
                await AsyncStorage.setItem('userInfo', JSON.stringify(userResponse.data));
            }
        } catch (userError) {
            console.error('Error fetching user info:', userError);
        }
        router.replace('/(tabs)/home');
      } else if (response.data.message) {
         router.replace('/(tabs)/home');
      }
    } catch (err: any) {
      if (err.response && err.response.data) {
        const serverErrors = err.response.data.errors as Record<string, string[]> | undefined;
        const message = serverErrors
          ? Object.values(serverErrors)[0][0]
          : err.response.data.message || 'Erreur inconnue';

        setError(message);
      } else {
        setError('Serveur injoignable. Vérifiez votre connexion.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = () => {
    router.push('/reset');
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
        className="flex-1">
        <ScrollView
          ref={scrollViewRef}
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'space-between' }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          className="px-6 py-4">
          {/* Logo */}
          <View className="items-center">
            <Image
              source={require('../../assets/logo-bellacure.png')}
              resizeMode="contain"
              style={{
                height: 160,
                width: 300,
              }}
            />
          </View>

          {/* Header */}
          <View className="items-center">
            <Text className="text-2xl font-extrabold text-slate-800">Bienvenue !</Text>
            <Text className="mt-1 text-center text-sm font-medium text-[#86be3f]">
              Connectez-vous pour accéder à votre espace
            </Text>
          </View>

          {/* Form */}
          <View className="gap-y-3">
            {/* Error Message */}
            {error && (
              <View className="rounded-xl border-2 border-red-200 bg-red-50 px-4 py-3">
                <Text className="text-center text-sm font-medium text-red-600">{error}</Text>
              </View>
            )}

            {/* Phone Input */}
            <View>
              <Text className="mb-1 ml-1 text-xs font-bold text-slate-700">Téléphone</Text>
              <View
                className={`flex-row items-center overflow-hidden rounded-xl border-2 bg-white ${
                  isPhoneFocused ? 'border-[#86be3f]' : 'border-slate-100'
                }`}>
                <View className="border-r border-slate-100 bg-slate-50 px-3 py-3">
                  <Text className="font-bold text-[#459d77]">+212</Text>
                </View>
                <TextInput
                  className="flex-1 px-4 py-3 text-slate-900"
                  placeholder="6 00 00 00 00"
                  placeholderTextColor="#9ca3af"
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

            {/* Password Input */}
            <View>
              <Text className="mb-1 ml-1 text-xs font-bold text-slate-700">Mot de passe</Text>
              <View
                className={`flex-row items-center rounded-xl border-2 bg-white px-4 ${
                  isPasswordFocused ? 'border-[#86be3f]' : 'border-slate-100'
                }`}>
                <Lock size={20} color="#94a3b8" style={{ marginRight: 10 }} />
                <TextInput
                  className="flex-1 py-3 text-slate-900"
                  placeholder="••••••••"
                  placeholderTextColor="#9ca3af"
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
                    <EyeOff size={20} color="#94a3b8" />
                  ) : (
                    <Eye size={20} color="#94a3b8" />
                  )}
                </TouchableOpacity>
              </View>
            </View>

            {/* Remember Me & Forgot Password */}
            <View className="flex-row items-center justify-between py-2">
              <TouchableOpacity
                className="flex-row items-center"
                onPress={() => setRememberMe(!rememberMe)}
                disabled={isLoading}
                activeOpacity={0.7}>
                <View
                  className={`mr-2 h-5 w-5 items-center justify-center rounded-md border-2 ${
                    rememberMe ? 'border-[#86be3f] bg-[#86be3f]' : 'border-slate-300 bg-white'
                  }`}>
                  {rememberMe && <Text className="text-xs text-white">✓</Text>}
                </View>
                <Text className="text-sm text-slate-600">Se souvenir de moi</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleForgotPassword}
                disabled={isLoading}
                activeOpacity={0.7}>
                <Text className="text-sm font-bold text-[#9322e2]">Mot de passe oublié ?</Text>
              </TouchableOpacity>
            </View>

            {/* Login Button */}
            <TouchableOpacity
              onPress={handleLogin}
              disabled={isLoading}
              activeOpacity={0.9}
              className="mt-2 w-full flex-row items-center justify-center rounded-xl bg-[#9322e2] py-4 shadow-[#9322e2]/40 active:opacity-90">
              {isLoading ? (
                <ActivityIndicator color="white" size="small" />
              ) : (
                <Text className="text-center text-lg font-bold text-white">Se connecter</Text>
              )}
            </TouchableOpacity>
          </View>

          {/* Footer - Sign Up Link */}
          <View className="flex-row items-center justify-center pb-2 pt-4">
            <Text className="text-base text-slate-500">Pas encore de compte ? </Text>
            <TouchableOpacity onPress={() => router.push('/register')}>
              <Text className="text-base font-bold text-[#9322e2]">S'inscrire</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
