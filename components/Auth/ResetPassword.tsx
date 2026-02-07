import React from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Info } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { BackgroundOrbs } from 'components/BackgroundOrbs';

export default function ResetPassword() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-white px-6 py-4">
      <BackgroundOrbs />
      {/* Logo - Absolute positioned at top */}
      <View className="absolute left-0 right-0 top-12 items-center">
        <Image
          source={require('../../assets/logo-bellacure.png')}
          resizeMode="contain"
          style={{
            height: 160,
            width: 300,
          }}
        />
      </View>

      {/* Content - Centered on full page */}
      <View className="flex-1 items-center justify-center">
        {/* Icon Container */}
        <View className="mb-6 h-24 w-24 items-center justify-center rounded-full bg-[#86be3f]/10">
          <Info size={48} color="#86be3f" />
        </View>

        {/* Header */}
        <Text className="mb-3 text-center text-2xl font-extrabold text-slate-800">
          Mot de passe oublié
        </Text>

        {/* Message */}
        <Text className="px-6 text-center text-sm font-medium leading-6 text-slate-500">
          Veuillez contacter le support pour récupérer votre mot de passe.
        </Text>
      </View>

      {/* Button - Absolute positioned at bottom */}
      <View className="absolute bottom-8 left-6 right-6">
        <TouchableOpacity
          onPress={() => router.replace('/')}
          activeOpacity={0.9}
          className="w-full flex-row items-center justify-center rounded-xl bg-[#9322e2] py-4 shadow-[#9322e2]/40 active:opacity-90">
          <Text className="text-center text-lg font-bold text-white">Retour à la connexion</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
