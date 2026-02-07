import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { MotiView } from 'moti';

const { width, height } = Dimensions.get('window');

export const BackgroundOrbs = () => {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {/* Orb 1: Violet Glow */}
      <MotiView
        from={{ translateX: -100, translateY: 100, scale: 1 }}
        animate={{
          translateX: width - 100,
          translateY: height / 2,
          scale: 1.5,
        }}
        transition={{
          type: 'timing',
          duration: 8000,
          loop: true,
          repeatReverse: true,
        }}
        style={[styles.orb, { backgroundColor: '#9322e2', opacity: 0.15 }]}
      />

      {/* Orb 2: Green Glow */}
      <MotiView
        from={{ translateX: width, translateY: height }}
        animate={{
          translateX: -50,
          translateY: height / 3,
          scale: 1.2,
        }}
        transition={{
          type: 'timing',
          duration: 10000,
          loop: true,
          repeatReverse: true,
        }}
        style={[styles.orb, { backgroundColor: '#8CC63F', opacity: 0.1 }]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  orb: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    filter: [{ blur: 60 }],
  },
});
