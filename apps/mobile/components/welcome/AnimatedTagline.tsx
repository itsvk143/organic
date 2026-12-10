import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

const TAGLINE_LINES = [
  'Understand every reaction.',
  'Master every reagent.',
  'Crack NEET & JEE.',
] as const;

interface Props {
  reduceMotion: boolean;
}

export const AnimatedTagline: React.FC<Props> = React.memo(({ reduceMotion }) => {
  const opacities = useRef(TAGLINE_LINES.map(() => new Animated.Value(reduceMotion ? 1 : 0))).current;
  const translates = useRef(TAGLINE_LINES.map(() => new Animated.Value(reduceMotion ? 0 : 10))).current;

  useEffect(() => {
    if (reduceMotion) {
      opacities.forEach((v) => v.setValue(1));
      translates.forEach((v) => v.setValue(0));
      return;
    }

    const anims = TAGLINE_LINES.map((_, idx) =>
      Animated.parallel([
        Animated.timing(opacities[idx], {
          toValue: 1,
          duration: 420,
          delay: 350 + idx * 300,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(translates[idx], {
          toValue: 0,
          duration: 420,
          delay: 350 + idx * 300,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ])
    );

    const group = Animated.parallel(anims);
    group.start();
    return () => group.stop();
  }, [reduceMotion, opacities, translates]);

  return (
    <View style={styles.wrap}>
      {TAGLINE_LINES.map((line, idx) => (
        <Animated.Text
          key={line}
          style={[
            styles.line,
            idx === TAGLINE_LINES.length - 1 ? styles.lineAccent : null,
            {
              opacity: opacities[idx],
              transform: [{ translateY: translates[idx] }],
            },
          ]}
        >
          {line}
        </Animated.Text>
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    gap: 6,
    marginTop: 18,
  },
  line: {
    color: '#CBD5E1',
    fontSize: 16,
    fontWeight: '500',
    textAlign: 'center',
    lineHeight: 22,
  },
  lineAccent: {
    color: '#93C5FD',
    fontWeight: '700',
  },
});
