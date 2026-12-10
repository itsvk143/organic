import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Line, Polygon } from 'react-native-svg';

interface Props {
  active: boolean;
  reduceMotion: boolean;
}

export const AnimatedMolecularBackground: React.FC<Props> = React.memo(({ active, reduceMotion }) => {
  const { width, height } = useWindowDimensions();

  const driftA = useRef(new Animated.Value(0)).current;
  const driftB = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0.35)).current;

  useEffect(() => {
    if (!active || reduceMotion) {
      driftA.setValue(0);
      driftB.setValue(0);
      pulse.setValue(0.45);
      return;
    }

    const loopA = Animated.loop(
      Animated.sequence([
        Animated.timing(driftA, {
          toValue: 1,
          duration: 9000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(driftA, {
          toValue: 0,
          duration: 9000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );

    const loopB = Animated.loop(
      Animated.sequence([
        Animated.timing(driftB, {
          toValue: 1,
          duration: 12000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(driftB, {
          toValue: 0,
          duration: 12000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );

    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 0.75,
          duration: 3200,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0.3,
          duration: 3200,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ])
    );

    loopA.start();
    loopB.start();
    pulseLoop.start();

    return () => {
      loopA.stop();
      loopB.stop();
      pulseLoop.stop();
    };
  }, [active, reduceMotion, driftA, driftB, pulse]);

  const translateAX = driftA.interpolate({ inputRange: [0, 1], outputRange: [-10, 14] });
  const translateAY = driftA.interpolate({ inputRange: [0, 1], outputRange: [0, -18] });
  const translateBX = driftB.interpolate({ inputRange: [0, 1], outputRange: [12, -12] });
  const translateBY = driftB.interpolate({ inputRange: [0, 1], outputRange: [-10, 14] });

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {/* Faint top-left hexagonal molecular outline */}
      <Animated.View
        style={[
          styles.clusterTopLeft,
          {
            transform: [{ translateX: translateAX }, { translateY: translateAY }],
          },
        ]}
      >
        <Svg width={Math.min(width * 0.55, 220)} height={180} viewBox="0 0 220 180">
          <Polygon
            points="70,28 112,52 112,100 70,124 28,100 28,52"
            fill="none"
            stroke="rgba(96, 165, 250, 0.14)"
            strokeWidth={1.5}
          />
          <Line x1="112" y1="52" x2="154" y2="34" stroke="rgba(96, 165, 250, 0.14)" strokeWidth={1.5} />
          <Line x1="112" y1="100" x2="152" y2="124" stroke="rgba(96, 165, 250, 0.12)" strokeWidth={1.5} />
          <Circle cx="70" cy="28" r="3" fill="rgba(147, 197, 253, 0.25)" />
          <Circle cx="112" cy="52" r="3" fill="rgba(147, 197, 253, 0.25)" />
          <Circle cx="154" cy="34" r="4" fill="rgba(59, 130, 246, 0.32)" />
          <Circle cx="152" cy="124" r="3" fill="rgba(147, 197, 253, 0.22)" />
        </Svg>
      </Animated.View>

      {/* Faint bottom-right bond network */}
      <Animated.View
        style={[
          styles.clusterBottomRight,
          {
            top: height * 0.62,
            transform: [{ translateX: translateBX }, { translateY: translateBY }],
          },
        ]}
      >
        <Svg width={Math.min(width * 0.6, 240)} height={190} viewBox="0 0 240 190">
          <Line x1="40" y1="130" x2="88" y2="96" stroke="rgba(96, 165, 250, 0.14)" strokeWidth={1.5} />
          <Line x1="88" y1="96" x2="142" y2="118" stroke="rgba(96, 165, 250, 0.14)" strokeWidth={1.5} />
          <Line x1="142" y1="118" x2="188" y2="82" stroke="rgba(96, 165, 250, 0.14)" strokeWidth={1.5} />
          <Line x1="88" y1="96" x2="94" y2="44" stroke="rgba(96, 165, 250, 0.12)" strokeWidth={1.5} />
          <Circle cx="40" cy="130" r="3" fill="rgba(147, 197, 253, 0.24)" />
          <Circle cx="88" cy="96" r="4" fill="rgba(59, 130, 246, 0.28)" />
          <Circle cx="142" cy="118" r="3" fill="rgba(147, 197, 253, 0.24)" />
          <Circle cx="188" cy="82" r="4" fill="rgba(96, 165, 250, 0.3)" />
          <Circle cx="94" cy="44" r="3" fill="rgba(147, 197, 253, 0.22)" />
        </Svg>
      </Animated.View>

      {/* Subtle glowing blue particles */}
      <Animated.View style={[styles.particle, { top: height * 0.16, left: width * 0.78, opacity: pulse }]} />
      <Animated.View style={[styles.particleSmall, { top: height * 0.34, left: width * 0.12, opacity: pulse }]} />
      <Animated.View style={[styles.particle, { top: height * 0.74, left: width * 0.2, opacity: pulse }]} />
      <Animated.View style={[styles.particleSmall, { top: height * 0.52, left: width * 0.86, opacity: pulse }]} />
    </View>
  );
});

const styles = StyleSheet.create({
  clusterTopLeft: {
    position: 'absolute',
    top: 24,
    left: -16,
  },
  clusterBottomRight: {
    position: 'absolute',
    right: -18,
  },
  particle: {
    position: 'absolute',
    width: 7,
    height: 7,
    borderRadius: 999,
    backgroundColor: '#60A5FA',
  },
  particleSmall: {
    position: 'absolute',
    width: 4,
    height: 4,
    borderRadius: 999,
    backgroundColor: '#93C5FD',
  },
});
