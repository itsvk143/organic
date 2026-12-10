import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface Props {
  onPress: () => void;
  reduceMotion: boolean;
  disabled?: boolean;
}

export const AnimatedStartButton: React.FC<Props> = React.memo(
  ({ onPress, reduceMotion, disabled }) => {
    const enterOpacity = useRef(new Animated.Value(reduceMotion ? 1 : 0)).current;
    const enterY = useRef(new Animated.Value(reduceMotion ? 0 : 16)).current;
    const pressScale = useRef(new Animated.Value(1)).current;
    const arrowShift = useRef(new Animated.Value(0)).current;
    const glowOpacity = useRef(new Animated.Value(0)).current;

    useEffect(() => {
      if (reduceMotion) {
        enterOpacity.setValue(1);
        enterY.setValue(0);
        return;
      }

      const anim = Animated.parallel([
        Animated.timing(enterOpacity, {
          toValue: 1,
          duration: 500,
          delay: 250,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(enterY, {
          toValue: 0,
          duration: 500,
          delay: 250,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]);
      anim.start();
      return () => anim.stop();
    }, [reduceMotion, enterOpacity, enterY]);

    const handlePressIn = () => {
      if (reduceMotion) return;
      Animated.parallel([
        Animated.spring(pressScale, {
          toValue: 0.96,
          useNativeDriver: true,
        }),
        Animated.timing(arrowShift, {
          toValue: 5,
          duration: 140,
          useNativeDriver: true,
        }),
        Animated.timing(glowOpacity, {
          toValue: 0.25,
          duration: 140,
          useNativeDriver: true,
        }),
      ]).start();
    };

    const handlePressOut = () => {
      if (reduceMotion) return;
      Animated.parallel([
        Animated.spring(pressScale, {
          toValue: 1,
          useNativeDriver: true,
        }),
        Animated.timing(arrowShift, {
          toValue: 0,
          duration: 180,
          useNativeDriver: true,
        }),
        Animated.timing(glowOpacity, {
          toValue: 0,
          duration: 180,
          useNativeDriver: true,
        }),
      ]).start();
    };

    return (
      <Animated.View
        style={[
          styles.outer,
          {
            opacity: enterOpacity,
            transform: [{ translateY: enterY }, { scale: pressScale }],
          },
        ]}
      >
        <Pressable
          onPress={onPress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityLabel="Start Learning"
          style={styles.button}
        >
          <Animated.View
            pointerEvents="none"
            style={[StyleSheet.absoluteFill, styles.rippleOverlay, { opacity: glowOpacity }]}
          />
          <View style={styles.content}>
            <Text style={styles.label}>START LEARNING</Text>
            <Animated.View style={{ transform: [{ translateX: arrowShift }] }}>
              <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
            </Animated.View>
          </View>
        </Pressable>
      </Animated.View>
    );
  }
);

const styles = StyleSheet.create({
  outer: {
    width: '100%',
    maxWidth: 340,
    alignSelf: 'center',
  },
  button: {
    backgroundColor: '#2563EB',
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 24,
    overflow: 'hidden',
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
  },
  rippleOverlay: {
    backgroundColor: '#93C5FD',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  label: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
});
