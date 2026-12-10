import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

interface Props {
  active: boolean;
  reduceMotion: boolean;
}

export const AnimatedWelcomeHeading: React.FC<Props> = React.memo(({ active, reduceMotion }) => {
  const { width } = useWindowDimensions();
  const fontSize = width <= 340 ? 27 : width <= 390 ? 31 : 35;
  const lineHeight = Math.round(fontSize * 1.18);

  const line1Opacity = useRef(new Animated.Value(reduceMotion ? 1 : 0)).current;
  const line1Y = useRef(new Animated.Value(reduceMotion ? 0 : 14)).current;
  const line2Opacity = useRef(new Animated.Value(reduceMotion ? 1 : 0)).current;
  const line2Y = useRef(new Animated.Value(reduceMotion ? 0 : 14)).current;
  const accentPulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (reduceMotion) {
      line1Opacity.setValue(1);
      line1Y.setValue(0);
      line2Opacity.setValue(1);
      line2Y.setValue(0);
      accentPulse.setValue(1);
      return;
    }

    const entrance = Animated.stagger(160, [
      Animated.parallel([
        Animated.timing(line1Opacity, {
          toValue: 1,
          duration: 600,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(line1Y, {
          toValue: 0,
          duration: 600,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.timing(line2Opacity, {
          toValue: 1,
          duration: 600,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(line2Y, {
          toValue: 0,
          duration: 600,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
    ]);

    entrance.start();

    let glowLoop: Animated.CompositeAnimation | null = null;
    if (active) {
      glowLoop = Animated.loop(
        Animated.sequence([
          Animated.timing(accentPulse, {
            toValue: 0.72,
            duration: 2400,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(accentPulse, {
            toValue: 1,
            duration: 2400,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ])
      );
      glowLoop.start();
    }

    return () => {
      entrance.stop();
      glowLoop?.stop();
    };
  }, [active, reduceMotion, line1Opacity, line1Y, line2Opacity, line2Y, accentPulse]);

  return (
    <View style={styles.wrap} accessibilityRole="header">
      <Animated.View
        style={[
          styles.lineRow,
          { opacity: line1Opacity, transform: [{ translateY: line1Y }] },
        ]}
      >
        <Text style={[styles.heading, { fontSize, lineHeight }]}>MASTER </Text>
        <Animated.Text
          style={[
            styles.heading,
            styles.organicHighlight,
            { fontSize, lineHeight, opacity: accentPulse },
          ]}
        >
          ORGANIC
        </Animated.Text>
      </Animated.View>

      <Animated.Text
        style={[
          styles.heading,
          {
            fontSize,
            lineHeight,
            opacity: line2Opacity,
            transform: [{ translateY: line2Y }],
          },
        ]}
      >
        CHEMISTRY.
      </Animated.Text>
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
  },
  lineRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  heading: {
    color: '#FFFFFF',
    fontWeight: '900',
    letterSpacing: 0.6,
    textAlign: 'center',
  },
  organicHighlight: {
    color: '#60A5FA',
  },
});
