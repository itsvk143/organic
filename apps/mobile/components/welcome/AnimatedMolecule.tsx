import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Circle, Line } from 'react-native-svg';

interface Props {
  active: boolean;
  reduceMotion: boolean;
}

const BONDS: Array<{ x1: number; y1: number; x2: number; y2: number; double?: boolean }> = [
  { x1: 60, y1: 16, x2: 94, y2: 36, double: true },
  { x1: 94, y1: 36, x2: 94, y2: 74 },
  { x1: 94, y1: 74, x2: 60, y2: 94, double: true },
  { x1: 60, y1: 94, x2: 26, y2: 74 },
  { x1: 26, y1: 74, x2: 26, y2: 36, double: true },
  { x1: 26, y1: 36, x2: 60, y2: 16 },
  { x1: 94, y1: 36, x2: 112, y2: 26 },
];

const NODES: Array<{ cx: number; cy: number; r: number; accent?: boolean }> = [
  { cx: 60, cy: 16, r: 4 },
  { cx: 94, cy: 36, r: 4 },
  { cx: 94, cy: 74, r: 4 },
  { cx: 60, cy: 94, r: 4 },
  { cx: 26, cy: 74, r: 4 },
  { cx: 26, cy: 36, r: 4 },
  { cx: 112, cy: 26, r: 4.5, accent: true },
];

export const AnimatedMolecule: React.FC<Props> = React.memo(({ active, reduceMotion }) => {
  const atomsOpacity = useRef(new Animated.Value(reduceMotion ? 1 : 0)).current;
  const bondsOpacity = useRef(new Animated.Value(reduceMotion ? 1 : 0)).current;
  const ringScale = useRef(new Animated.Value(reduceMotion ? 1 : 0.88)).current;
  const glowOpacity = useRef(new Animated.Value(reduceMotion ? 0.28 : 0)).current;

  useEffect(() => {
    if (reduceMotion) {
      atomsOpacity.setValue(1);
      bondsOpacity.setValue(1);
      ringScale.setValue(1);
      glowOpacity.setValue(0.28);
      return;
    }

    if (!active) return;

    const cycle = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(atomsOpacity, {
            toValue: 1,
            duration: 500,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.timing(ringScale, {
            toValue: 1,
            duration: 700,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
        ]),
        Animated.timing(bondsOpacity, {
          toValue: 1,
          duration: 600,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(glowOpacity, {
          toValue: 0.45,
          duration: 550,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.delay(1100),
        Animated.timing(glowOpacity, {
          toValue: 0.14,
          duration: 650,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );

    cycle.start();
    return () => cycle.stop();
  }, [active, reduceMotion, atomsOpacity, bondsOpacity, ringScale, glowOpacity]);

  return (
    <View style={styles.wrap} accessibilityLabel="Animated aromatic molecule">
      <Animated.View style={[styles.glowHalo, { opacity: glowOpacity }]} />
      <Animated.View style={[styles.svgLayer, { opacity: bondsOpacity, transform: [{ scale: ringScale }] }]}>
        <Svg width={128} height={110} viewBox="0 0 128 110">
          {BONDS.map((b, i) => (
            <React.Fragment key={`b-${i}`}>
              <Line
                x1={b.x1}
                y1={b.y1}
                x2={b.x2}
                y2={b.y2}
                stroke="#60A5FA"
                strokeWidth={2.2}
                strokeLinecap="round"
              />
              {b.double ? (
                <Line
                  x1={(b.x1 + 60) * 0.12 + b.x1 * 0.88}
                  y1={(b.y1 + 55) * 0.12 + b.y1 * 0.88}
                  x2={(b.x2 + 60) * 0.12 + b.x2 * 0.88}
                  y2={(b.y2 + 55) * 0.12 + b.y2 * 0.88}
                  stroke="#93C5FD"
                  strokeWidth={1.5}
                  strokeLinecap="round"
                />
              ) : null}
            </React.Fragment>
          ))}
        </Svg>
      </Animated.View>
      <Animated.View style={[styles.svgLayer, { opacity: atomsOpacity, transform: [{ scale: ringScale }] }]}>
        <Svg width={128} height={110} viewBox="0 0 128 110">
          {NODES.map((n, i) => (
            <Circle
              key={`n-${i}`}
              cx={n.cx}
              cy={n.cy}
              r={n.r}
              fill={n.accent ? '#38BDF8' : '#DBEAFE'}
              stroke="#1E3A8A"
              strokeWidth={1.2}
            />
          ))}
        </Svg>
      </Animated.View>
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: {
    width: 128,
    height: 110,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  glowHalo: {
    position: 'absolute',
    width: 96,
    height: 96,
    borderRadius: 999,
    backgroundColor: '#2563EB',
  },
  svgLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
});
