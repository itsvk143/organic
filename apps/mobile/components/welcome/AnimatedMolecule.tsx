import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { AppLogo } from '../AppLogo';

interface Props {
  active: boolean;
  reduceMotion: boolean;
}

export const AnimatedMolecule: React.FC<Props> = React.memo(({ active, reduceMotion }) => {
  const emblemOpacity = useRef(new Animated.Value(reduceMotion ? 1 : 0)).current;
  const emblemScale = useRef(new Animated.Value(reduceMotion ? 1 : 0.88)).current;
  const glowOpacity = useRef(new Animated.Value(reduceMotion ? 0.25 : 0)).current;

  useEffect(() => {
    if (reduceMotion) {
      emblemOpacity.setValue(1);
      emblemScale.setValue(1);
      glowOpacity.setValue(0.25);
      return;
    }

    if (!active) return;

    const entrance = Animated.parallel([
      Animated.timing(emblemOpacity, {
        toValue: 1,
        duration: 600,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(emblemScale, {
        toValue: 1,
        duration: 650,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]);

    const breathLoop = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(glowOpacity, {
            toValue: 0.42,
            duration: 1800,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(emblemScale, {
            toValue: 1.03,
            duration: 1800,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(glowOpacity, {
            toValue: 0.16,
            duration: 1800,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(emblemScale, {
            toValue: 1,
            duration: 1800,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ]),
      ])
    );

    entrance.start(({ finished }) => {
      if (finished) breathLoop.start();
    });

    return () => {
      entrance.stop();
      breathLoop.stop();
    };
  }, [active, reduceMotion, emblemOpacity, emblemScale, glowOpacity]);

  return (
    <View style={styles.wrap} accessibilityLabel="Organic Chemistry Benzene Emblem">
      <Animated.View style={[styles.glowHalo, { opacity: glowOpacity }]} />
      <Animated.View
        style={{
          opacity: emblemOpacity,
          transform: [{ scale: emblemScale }],
        }}
      >
        <AppLogo size={112} />
      </Animated.View>
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: {
    width: 128,
    height: 128,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  glowHalo: {
    position: 'absolute',
    width: 124,
    height: 124,
    borderRadius: 999,
    backgroundColor: '#00D9FF',
  },
});
