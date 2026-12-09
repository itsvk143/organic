import React, { useCallback, useEffect } from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { resolveSwipeDirection } from '../utils/gestureMath';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface ShortsSwipeEngineProps<T> {
  items: T[];
  currentIndex: number;
  onIndexChange: (nextIndex: number) => void;
  onNextCategory: () => void;
  onPrevCategory: () => void;
  canGoNextCategory: boolean;
  canGoPrevCategory: boolean;
  disabled?: boolean;
  renderCard: (item: T, index: number, isActive: boolean) => React.ReactNode;
}

export function ShortsSwipeEngine<T>({
  items,
  currentIndex,
  onIndexChange,
  onNextCategory,
  onPrevCategory,
  canGoNextCategory,
  canGoPrevCategory,
  disabled = false,
  renderCard,
}: ShortsSwipeEngineProps<T>) {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const lockedAxis = useSharedValue<'none' | 'x' | 'y'>('none');

  // Reset offsets when index or category changes
  useEffect(() => {
    translateX.value = 0;
    translateY.value = 0;
    lockedAxis.value = 'none';
  }, [currentIndex, items, translateX, translateY, lockedAxis]);

  const handleSwipeResult = useCallback(
    (dir: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT' | 'NONE') => {
      if (dir === 'UP' && currentIndex < items.length - 1) {
        onIndexChange(currentIndex + 1);
      } else if (dir === 'DOWN' && currentIndex > 0) {
        onIndexChange(currentIndex - 1);
      } else if (dir === 'LEFT' && canGoNextCategory) {
        onNextCategory();
      } else if (dir === 'RIGHT' && canGoPrevCategory) {
        onPrevCategory();
      }
    },
    [currentIndex, items.length, onIndexChange, onNextCategory, onPrevCategory, canGoNextCategory, canGoPrevCategory]
  );

  const panGesture = Gesture.Pan()
    .enabled(!disabled)
    .minDistance(14)
    .onUpdate((e) => {
      if (lockedAxis.value === 'none') {
        if (Math.abs(e.translationY) > Math.abs(e.translationX) * 1.15) {
          lockedAxis.value = 'y';
        } else if (Math.abs(e.translationX) > Math.abs(e.translationY) * 1.15) {
          lockedAxis.value = 'x';
        }
      }

      if (lockedAxis.value === 'y') {
        const atTopEdge = currentIndex === 0 && e.translationY > 0;
        const atBottomEdge = currentIndex >= items.length - 1 && e.translationY < 0;
        translateY.value = atTopEdge || atBottomEdge ? e.translationY * 0.25 : e.translationY;
        translateX.value = 0;
      } else if (lockedAxis.value === 'x') {
        const atLeftEdge = !canGoPrevCategory && e.translationX > 0;
        const atRightEdge = !canGoNextCategory && e.translationX < 0;
        translateX.value = atLeftEdge || atRightEdge ? e.translationX * 0.25 : e.translationX;
        translateY.value = 0;
      }
    })
    .onEnd((e) => {
      const dir = resolveSwipeDirection(
        e.translationX,
        e.translationY,
        e.velocityX,
        e.velocityY
      );

      if (dir === 'UP' && currentIndex < items.length - 1) {
        translateY.value = withTiming(-SCREEN_HEIGHT * 0.35, { duration: 150 }, () => {
          runOnJS(handleSwipeResult)('UP');
        });
      } else if (dir === 'DOWN' && currentIndex > 0) {
        translateY.value = withTiming(SCREEN_HEIGHT * 0.35, { duration: 150 }, () => {
          runOnJS(handleSwipeResult)('DOWN');
        });
      } else if (dir === 'LEFT' && canGoNextCategory) {
        translateX.value = withTiming(-SCREEN_WIDTH * 0.35, { duration: 150 }, () => {
          runOnJS(handleSwipeResult)('LEFT');
        });
      } else if (dir === 'RIGHT' && canGoPrevCategory) {
        translateX.value = withTiming(SCREEN_WIDTH * 0.35, { duration: 150 }, () => {
          runOnJS(handleSwipeResult)('RIGHT');
        });
      } else {
        translateX.value = withSpring(0, { damping: 18, stiffness: 220 });
        translateY.value = withSpring(0, { damping: 18, stiffness: 220 });
      }
      lockedAxis.value = 'none';
    })
    .onFinalize(() => {
      lockedAxis.value = 'none';
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }, { translateY: translateY.value }],
  }));

  if (items.length === 0) {
    return <View style={styles.empty} />;
  }

  // Only mount current card (preloading logic hooks into store/memoized data)
  const currentItem = items[currentIndex];

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View style={[styles.container, animatedStyle]}>
        {currentItem ? renderCard(currentItem, currentIndex, true) : null}
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  empty: {
    flex: 1,
  },
});
