import React from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Info } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { BackgroundOrbs } from 'components/BackgroundOrbs';
import { useTheme } from '../../contexts/ThemeContext';

export default function ResetPassword() {
  const router = useRouter();
  const { colors } = useTheme();

  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: colors.background,
        paddingHorizontal: 24,
        paddingVertical: 16,
      }}>
      <BackgroundOrbs />
      {/* Logo */}
      <View style={{ position: 'absolute', left: 0, right: 0, top: 48, alignItems: 'center' }}>
        <Image
          source={require('../../assets/logo-bellacure.png')}
          resizeMode="contain"
          style={{ height: 160, width: 300 }}
        />
      </View>

      {/* Content */}
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <View
          style={{
            marginBottom: 24,
            height: 96,
            width: 96,
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 48,
            backgroundColor: '#86be3f15',
          }}>
          <Info size={48} color="#86be3f" />
        </View>

        <Text
          style={{
            marginBottom: 12,
            textAlign: 'center',
            fontSize: 24,
            fontWeight: '800',
            color: colors.text,
          }}>
          Mot de passe oublié
        </Text>

        <Text
          style={{
            paddingHorizontal: 24,
            textAlign: 'center',
            fontSize: 13,
            fontWeight: '500',
            lineHeight: 22,
            color: colors.subtext,
          }}>
          Veuillez contacter le support pour récupérer votre mot de passe.
        </Text>
      </View>

      {/* Button */}
      <View style={{ position: 'absolute', bottom: 32, left: 24, right: 24 }}>
        <TouchableOpacity
          onPress={() => router.replace('/')}
          activeOpacity={0.9}
          style={{
            width: '100%',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 12,
            backgroundColor: colors.accent,
            paddingVertical: 16,
          }}>
          <Text style={{ textAlign: 'center', fontSize: 18, fontWeight: '700', color: '#fff' }}>
            Retour à la connexion
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
