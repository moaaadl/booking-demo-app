import React, { useEffect, useRef } from 'react';
import { StyleSheet, Text, View, Animated, Dimensions, Platform, StatusBar } from 'react-native';
import { CheckCircle, AlertCircle } from 'lucide-react-native';

const { width } = Dimensions.get('window');

// ─── Types ─────────────────────────────────────────────────────────
interface ToastProps {
  visible: boolean;
  message: string;
  type?: 'success' | 'error';
  onHide: () => void;
  duration?: number;
}

// ─── Composant Toast ───────────────────────────────────────────────
// Affiche un message temporaire en haut de l'écran avec une animation
// de glissement. Utilisé pour les confirmations et les erreurs.
export const Toast = ({
  visible,
  message,
  type = 'success',
  onHide,
  duration = 1500,
}: ToastProps) => {
  const translateY = useRef(new Animated.Value(-100)).current;

  useEffect(() => {
    if (visible) {
      Animated.sequence([
        Animated.spring(translateY, {
          toValue: Platform.OS === 'ios' ? 60 : (StatusBar.currentHeight || 0) + 40,
          useNativeDriver: true,
          friction: 6,
          tension: 50,
        }),
        Animated.delay(duration),
        Animated.timing(translateY, { toValue: -100, duration: 300, useNativeDriver: true }),
      ]).start(onHide);
    }
  }, [visible, message]);

  if (!visible) return null;

  return (
    <Animated.View style={[styles.container, { transform: [{ translateY }] }]}>
      <View style={[styles.content, type === 'error' ? styles.error : styles.success]}>
        {type === 'success' ? (
          <CheckCircle color="#fff" size={24} />
        ) : (
          <AlertCircle color="#fff" size={24} />
        )}
        <Text style={styles.text}>{message}</Text>
      </View>
    </Animated.View>
  );
};

// ─── Styles ────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 9999,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 25,
    maxWidth: width * 0.9,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
  success: { backgroundColor: '#10B981' },
  error: { backgroundColor: '#EF4444' },
  text: { color: '#fff', marginLeft: 10, fontSize: 14, fontWeight: '600' },
});
