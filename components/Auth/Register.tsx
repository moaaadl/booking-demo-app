import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  Alert,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Image,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Eye, EyeOff, CheckCircle2 } from 'lucide-react-native';
import axios from 'axios';
import { BASE_URL } from '../../env';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BackgroundOrbs } from 'components/BackgroundOrbs';

export default function Register() {
  const router = useRouter();

  const [nom, setNom] = useState('momo');
  const [prenom, setPrenom] = useState('momo');
  const [telephone, setTelephone] = useState('711111111');
  const [password, setPassword] = useState('Momo11');
  const [confirmPassword, setConfirmPassword] = useState('Momo11');

  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const scrollViewRef = useRef<ScrollView>(null);

  // --- Logic ---
  const isPhoneValid = /^[67]\d{8}$/.test(telephone);
  const isPasswordValid = password.length >= 6 && /[A-Z]/.test(password) && /[0-9]/.test(password);
  const passwordsMatch = confirmPassword === password && confirmPassword !== '';
  const isConfirmValid = isPasswordValid && passwordsMatch;
  const isFormValid = nom && prenom && isPhoneValid && isPasswordValid && isConfirmValid;

  const handleRegister = async () => {
    if (!isFormValid) return;

    try {
      const response = await axios.post(
        `${BASE_URL}/api/register`,
        {
          first_name: prenom,
          last_name: nom,
          telephone: telephone,
          password: password,
        },
        {
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
        }
      );

      console.log('Token:', response.data.access_token);
      await AsyncStorage.setItem('userToken', response.data.access_token);
      if (response.data.user && response.data.user.first_name) {
        await AsyncStorage.setItem('userName', response.data.user.first_name);
      }
      router.replace('/(tabs)/home');
    } catch (err: any) {
      if (err.response && err.response.data) {
        const serverErrors = err.response.data.errors as Record<string, string[]> | undefined;
        const message = serverErrors
          ? Object.values(serverErrors)[0][0]
          : err.response.data.message || 'Erreur inconnue';

        Alert.alert('Erreur', message);
      } else {
        Alert.alert('Erreur Connexion', 'Serveur injoignable');
      }
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <BackgroundOrbs />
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

          <View className="items-center">
            <Text className="text-2xl font-extrabold text-slate-800">Créer un compte</Text>
            <Text className="mt-1 text-center text-sm font-medium text-[#86be3f]">
              Inscrivez-vous pour commencer !
            </Text>
          </View>

          <View className="gap-y-3">
            <View>
              <Text className="mb-1 ml-1 text-xs font-bold text-slate-700">Nom</Text>
              <TextInput
                className="rounded-xl border-2 border-slate-100 bg-white px-4 py-3 text-slate-900 focus:border-[#69d0a1]"
                placeholder="Nom"
                value={nom}
                onChangeText={setNom}
              />
            </View>

            <View>
              <Text className="mb-1 ml-1 text-xs font-bold text-slate-700">Prénom</Text>
              <TextInput
                className="rounded-xl border-2 border-slate-100 bg-white px-4 py-3 text-slate-900 focus:border-[#69d0a1]"
                placeholder="Prénom"
                value={prenom}
                onChangeText={setPrenom}
              />
            </View>

            <View>
              <Text className="mb-1 ml-1 text-xs font-bold text-slate-700">Téléphone</Text>
              <View
                className="flex-row items-center overflow-hidden rounded-xl border-2 bg-white"
                style={{ borderColor: isPhoneValid ? '#86be3f' : '#f1f5f9' }}>
                <View className="border-r border-slate-100 bg-slate-50 px-3 py-3">
                  <Text className="font-bold text-[#459d77]">+212</Text>
                </View>
                <TextInput
                  className="flex-1 px-4 py-3 text-slate-900"
                  placeholder="6 00 00 00 00"
                  keyboardType="phone-pad"
                  maxLength={9}
                  value={telephone}
                  onChangeText={setTelephone}
                />
                {isPhoneValid && (
                  <View className="pr-3">
                    <CheckCircle2 size={18} color="#86be3f" />
                  </View>
                )}
              </View>
            </View>

            <View>
              <Text className="mb-1 ml-1 text-xs font-bold text-slate-700">Mot de passe</Text>
              <View
                className="flex-row items-center rounded-xl border-2 bg-white px-4"
                style={{
                  borderColor: isPasswordValid
                    ? '#86be3f'
                    : password.length > 0
                      ? '#f87171'
                      : '#f1f5f9',
                }}>
                <TextInput
                  className="flex-1 py-3 text-slate-900"
                  placeholder="••••••••"
                  secureTextEntry={!showPass}
                  value={password}
                  onChangeText={setPassword}
                  onFocus={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
                />
                <View className="flex-row items-center gap-x-2">
                  {isPasswordValid && <CheckCircle2 size={16} color="#86be3f" />}
                  <TouchableOpacity onPress={() => setShowPass(!showPass)}>
                    {showPass ? (
                      <EyeOff size={20} color="#94a3b8" />
                    ) : (
                      <Eye size={20} color="#94a3b8" />
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            <View>
              <Text className="mb-1 ml-1 text-xs font-bold text-slate-700">
                Confirmer Mot de passe
              </Text>
              <View
                className="flex-row items-center rounded-xl border-2 bg-white px-4"
                style={{
                  borderColor: isConfirmValid
                    ? '#86be3f'
                    : confirmPassword.length > 0 && !passwordsMatch
                      ? '#f87171'
                      : '#f1f5f9',
                }}>
                <TextInput
                  className="flex-1 py-3 text-slate-900"
                  placeholder="••••••••"
                  secureTextEntry={!showConfirm}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  onFocus={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
                />
                <View className="flex-row items-center gap-x-2">
                  {isConfirmValid && <CheckCircle2 size={16} color="#86be3f" />}
                  <TouchableOpacity onPress={() => setShowConfirm(!showConfirm)}>
                    {showConfirm ? (
                      <EyeOff size={20} color="#94a3b8" />
                    ) : (
                      <Eye size={20} color="#94a3b8" />
                    )}
                  </TouchableOpacity>
                </View>
              </View>
              <Text className="ml-1 mt-1 text-center text-[10px] text-slate-400">
                Min. 6 caractères, 1 Majuscule, 1 Chiffre
              </Text>
            </View>

            <TouchableOpacity
              onPress={handleRegister}
              disabled={!isFormValid}
              activeOpacity={0.9}
              className="mt-2 w-full flex-row items-center justify-center rounded-xl py-4"
              style={{ backgroundColor: isFormValid ? '#9322e2' : '#e2e8f0' }}>
              <Text
                className="text-center text-lg font-bold"
                style={{ color: isFormValid ? 'white' : '#94a3b8' }}>
                S'inscrire
              </Text>
            </TouchableOpacity>
          </View>

          <View className="flex-row items-center justify-center pb-2 pt-4">
            <Text className="text-base text-slate-500">Déjà un compte ? </Text>
            <TouchableOpacity onPress={() => router.replace('/')}>
              <Text className="text-base font-bold text-[#9322e2]">Se connecter</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
