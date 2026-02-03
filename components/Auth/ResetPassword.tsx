import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

export default function ResetPassword({ navigation }: any) {
  return (
    <SafeAreaView className="flex-1 bg-white p-6 justify-center items-center">
      <View className="items-center mb-10 w-full">
        {/* Icon Container */}
        <View className="w-24 h-24 bg-blue-50 rounded-full items-center justify-center mb-6 shadow-sm">
          <Ionicons name="information-circle-outline" size={48} color="#3b82f6" />
        </View>
        
        {/* Title */}
        <Text className="text-2xl font-bold text-gray-900 text-center mb-3">
          Mot de passe oublié
        </Text>
        
        {/* Message */}
        <Text className="text-gray-600 text-center text-base px-6 leading-7">
          Veuillez contacter le support pour récupérer le mot de passe.
        </Text>
      </View>

      {/* Button */}
      <TouchableOpacity
        className="bg-blue-600 w-full py-4 rounded-xl shadow-lg shadow-blue-200 active:bg-blue-700"
        onPress={() => navigation.navigate('Login')}
      >
        <Text className="text-white text-center font-bold text-lg">
          Retour à la connexion
        </Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}
