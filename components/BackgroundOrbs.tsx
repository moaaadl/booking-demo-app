import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { MotiView } from 'moti';
import { useIsFocused } from '@react-navigation/native';

const { width, height } = Dimensions.get('window');

export const BackgroundOrbs = () => {
  const isFocused = useIsFocused();

  if (!isFocused) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <MotiView
        from={{
          translateX: -100,
          translateY: 100,
          scale: 1,
          opacity: 0.05,
        }}
        animate={{
          translateX: width * 0.6,
          translateY: height * 0.4,
          scale: 2,
          opacity: 0.12,
        }}
        transition={{
          type: 'timing',
          duration: 12000,
          loop: true,
          repeatReverse: true,
        }}
        style={[styles.orb, { backgroundColor: '#9322e2' }]}
      />

      <MotiView
        from={{
          translateX: width,
          translateY: height * 0.8,
          scale: 1.2,
          opacity: 0.03,
        }}
        animate={{
          translateX: -50,
          translateY: height * 0.2,
          scale: 2.5,
          opacity: 0.08,
        }}
        transition={{
          type: 'timing',
          duration: 15000,
          loop: true,
          repeatReverse: true,
        }}
        style={[styles.orb, { backgroundColor: '#8CC63F' }]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  orb: {
    position: 'absolute',
    width: 400,
    height: 400,
    borderRadius: 200,
    filter: [{ blur: 110 }],
  },
});
