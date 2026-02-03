import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  Animated,
  Alert,
  Image,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import { BASE_URL } from 'env';

export default function Login() {
  // Form state
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Validation state
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Animation values
  const [fadeAnim] = useState(new Animated.Value(0));
  const [slideAnim] = useState(new Animated.Value(30));

  // Start entrance animations on mount
  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // Clear API errors when user types
  React.useEffect(() => {
    if (error) {
      setError(null);
    }
  }, [phone, password]);

  const handlePhoneChange = (text: string) => {
    setPhone(text);
    if (phoneError) setPhoneError(null);
  };

  const handlePasswordChange = (text: string) => {
    setPassword(text);
    if (passwordError) setPasswordError(null);
  };

  const validateForm = (): boolean => {
    let isValid = true;

    if (!phone || phone.trim() === '') {
      setPhoneError('Le numéro de téléphone est requis');
      isValid = false;
    }

    if (!password || password.trim() === '') {
      setPasswordError('Le mot de passe est requis');
      isValid = false;
    }

    return isValid;
  };

  const handleLogin = async () => {
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await axios.post(`${BASE_URL}/api/login`, {
        telephone: phone,
        password: password,
      });

      if (response.data.message) {
        Alert.alert('Succès', 'Connexion réussie!');
        // navigation.navigate('Home');
      }
    } catch (err: any) {
      if (err.response) {
        const data = err.response.data;
        const errorMsg = data.message || 'Une erreur est survenue.';

        if (data.errors && data.errors.telephone) {
          setError(data.errors.telephone[0]);
        } else if (data.errors && data.errors.password) {
          setError(data.errors.password[0]);
        } else {
          setError(errorMsg);
        }
      } else if (err.request) {
        setError('Impossible de contacter le serveur. Veuillez vérifier votre connexion.');
      } else {
        setError('Une erreur inconnue est survenue.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = () => {
    Alert.alert(
      'Mot de passe oublié',
      'Un lien de réinitialisation sera envoyé à votre numéro de téléphone.',
      [{ text: 'OK' }]
    );
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-white">
      <StatusBar style="dark" />
      <ScrollView
        contentContainerClassName="flex-grow"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <Animated.View
          className="flex-1 px-6 pb-8 pt-16"
          style={{
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          }}>
          <View className="mb-4 items-center">
            <View className="mb-6">
              <Image
                source={require('../../assets/logo-bellacure.png')}
                style={{ width: 360, height: 160 }}
                resizeMode="contain"
              />
            </View>
          </View>

          <View className="mb-6">
            <Text className="mb-2 text-center text-2xl font-bold text-gray-800">Bienvenue !</Text>
            <Text className="text-center text-base text-gray-600">
              Veuillez vous connecter pour accéder à votre espace Bellacure
            </Text>
          </View>

          {error && (
            <View className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4">
              <View className="flex-row items-center">
                <Ionicons name="alert-circle" size={20} color="#ef4444" />
                <Text className="ml-2 flex-1 text-red-700">{error}</Text>
              </View>
            </View>
          )}

          <View className="mb-5">
            <Text className="text-primary-600 mb-2 text-base font-semibold">
              Téléphone <Text className="text-red-500">(*)</Text>
            </Text>
            <View
              className={`flex-row items-center border bg-gray-50 ${
                phoneError ? 'border-red-400' : 'border-gray-200'
              } rounded-xl px-4 py-3`}>
              <Ionicons
                name="call-outline"
                size={20}
                color={phoneError ? '#ef4444' : '#8b5cf6'}
                style={{ marginRight: 10 }}
              />
              <TextInput
                className="flex-1 text-base text-gray-800"
                placeholder="Entrez votre numéro de téléphone"
                placeholderTextColor="#9ca3af"
                value={phone}
                onChangeText={handlePhoneChange}
                keyboardType="phone-pad"
                autoCapitalize="none"
                editable={!isLoading}
              />
            </View>
            {phoneError && <Text className="ml-1 mt-1 text-sm text-red-500">{phoneError}</Text>}
          </View>

          <View className="mb-4">
            <Text className="text-primary-600 mb-2 text-base font-semibold">
              Mot De Passe <Text className="text-red-500">(*)</Text>
            </Text>
            <View
              className={`flex-row items-center border bg-gray-50 ${
                passwordError ? 'border-red-400' : 'border-gray-200'
              } rounded-xl px-4 py-3`}>
              <Ionicons
                name="lock-closed-outline"
                size={20}
                color={passwordError ? '#ef4444' : '#8b5cf6'}
                style={{ marginRight: 10 }}
              />
              <TextInput
                className="flex-1 text-base text-gray-800"
                placeholder="Entrez votre mot de passe"
                placeholderTextColor="#9ca3af"
                value={password}
                onChangeText={handlePasswordChange}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                editable={!isLoading}
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                disabled={isLoading}
                className="ml-2">
                <Ionicons
                  name={showPassword ? 'eye-outline' : 'eye-off-outline'}
                  size={22}
                  color="#9ca3af"
                />
              </TouchableOpacity>
            </View>
            {passwordError && (
              <Text className="ml-1 mt-1 text-sm text-red-500">{passwordError}</Text>
            )}
          </View>

          <View className="mb-8 flex-row items-center justify-between">
            <TouchableOpacity
              className="flex-row items-center"
              onPress={() => setRememberMe(!rememberMe)}
              disabled={isLoading}
              activeOpacity={0.7}>
              <View
                className={`mr-3 h-6 w-6 items-center justify-center rounded-md border-2 ${
                  rememberMe ? 'bg-primary-500 border-primary-500' : 'border-gray-300 bg-white'
                }`}>
                {rememberMe && <Ionicons name="checkmark" size={16} color="white" />}
              </View>
              <Text className="text-base text-gray-800">Se souvenir de moi</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleForgotPassword}
              disabled={isLoading}
              activeOpacity={0.7}>
              <Text className="text-accent-600 text-sm font-medium">Mot de passe oublié ?</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            className={`items-center rounded-xl py-4 shadow-lg ${
              isLoading ? 'bg-accent-400' : 'bg-accent-500'
            }`}
            onPress={handleLogin}
            disabled={isLoading}
            activeOpacity={0.8}>
            {isLoading ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <Text className="text-lg font-bold text-white">S'identifier</Text>
            )}
          </TouchableOpacity>

          <View className="min-h-[20px] flex-1" />

          <View className="mt-6 flex-row items-center justify-center">
            <Text className="text-base text-gray-600">Vous n'avez déjà pas un compte ? </Text>
            <Text className="text-accent-600 text-base font-semibold">S'inscrire</Text>
          </View>
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
