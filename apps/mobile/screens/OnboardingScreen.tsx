import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, AppState, Easing, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppStore } from '../store/useAppStore';
import { AnimatedMolecularBackground } from '../components/welcome/AnimatedMolecularBackground';
import { AnimatedMolecule } from '../components/welcome/AnimatedMolecule';
import { AnimatedWelcomeHeading } from '../components/welcome/AnimatedWelcomeHeading';
import { AnimatedTagline } from '../components/welcome/AnimatedTagline';
import { AnimatedStartButton } from '../components/welcome/AnimatedStartButton';

export const OnboardingScreen: React.FC = () => {
  const { completeOnboarding } = useAppStore();
  const [reduceMotion, setReduceMotion] = useState(false);
  const [isActive, setIsActive] = useState(AppState.currentState === 'active');
  const [isLeaving, setIsLeaving] = useState(false);

  const screenOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (mounted) setReduceMotion(enabled);
    });

    const motionSub = AccessibilityInfo.addEventListener('reduceMotionChanged', (enabled) => {
      setReduceMotion(enabled);
    });

    const appStateSub = AppState.addEventListener('change', (nextState) => {
      setIsActive(nextState === 'active');
    });

    return () => {
      mounted = false;
      motionSub.remove();
      appStateSub.remove();
    };
  }, []);

  const handleStartLearning = () => {
    if (isLeaving) return;
    setIsLeaving(true);

    if (reduceMotion) {
      void completeOnboarding();
      return;
    }

    Animated.timing(screenOpacity, {
      toValue: 0,
      duration: 280,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start(() => {
      void completeOnboarding();
    });
  };

  return (
    <Animated.View style={[styles.root, { opacity: screenOpacity }]}>
      <AnimatedMolecularBackground active={isActive && !isLeaving} reduceMotion={reduceMotion} />
      <SafeAreaView style={styles.safe}>
        <View style={styles.centerBlock}>
          <AnimatedMolecule active={isActive && !isLeaving} reduceMotion={reduceMotion} />
          <AnimatedWelcomeHeading active={isActive && !isLeaving} reduceMotion={reduceMotion} />
          <AnimatedTagline reduceMotion={reduceMotion} />
        </View>

        <View style={styles.footer}>
          <AnimatedStartButton
            onPress={handleStartLearning}
            reduceMotion={reduceMotion}
            disabled={isLeaving}
          />
        </View>
      </SafeAreaView>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0F2557',
  },
  safe: {
    flex: 1,
    paddingHorizontal: 24,
    paddingVertical: 20,
    justifyContent: 'space-between',
  },
  centerBlock: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    paddingBottom: 16,
  },
});
