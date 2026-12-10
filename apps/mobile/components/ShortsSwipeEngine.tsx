import React, { useCallback, useEffect, useRef } from 'react';
import { Animated, Dimensions, PanResponder, StyleSheet, View } from 'react-native';
import { resolveSwipeDirection } from '../utils/gestureMath';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface ShortsSwipeEngineProps<T> {
  items: T[];
  currentIndex: number;
  onIndexChange: (nextIndex: number) => void;
  onNextCategory?: () => void;
  onPrevCategory?: () => void;
  canGoNextCategory?: boolean;
  canGoPrevCategory?: boolean;
  disabled?: boolean;
  renderCard: (item: T, index: number, isActive: boolean) => React.ReactNode;
}

export function ShortsSwipeEngine<T>({
  items,
  currentIndex,
  onIndexChange,
  disabled = false,
  renderCard,
}: ShortsSwipeEngineProps<T>) {
  const translateX = useRef(new Animated.Value(0)).current;

  // Reset horizontal offset when index or items change
  useEffect(() => {
    translateX.setValue(0);
  }, [currentIndex, items, translateX]);

  const handleSwipeResult = useCallback(
    (dir: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT' | 'NONE') => {
      if (dir === 'LEFT' && currentIndex < items.length - 1) {
        onIndexChange(currentIndex + 1);
      } else if (dir === 'RIGHT' && currentIndex > 0) {
        onIndexChange(currentIndex - 1);
      }
      // UP and DOWN intentionally do nothing
    },
    [currentIndex, items.length, onIndexChange]
  );

  const latestRef = useRef({
    disabled,
    currentIndex,
    itemsLength: items.length,
    handleSwipeResult,
  });
  latestRef.current = {
    disabled,
    currentIndex,
    itemsLength: items.length,
    handleSwipeResult,
  };

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_evt, g) => {
        if (latestRef.current.disabled) return false;
        // Only capture clear horizontal swipes; let vertical scrolling pass through and do nothing on top/bottom
        return Math.abs(g.dx) > 14 && Math.abs(g.dx) > Math.abs(g.dy) * 1.25;
      },
      onPanResponderMove: (_evt, g) => {
        const state = latestRef.current;
        const atFirst = state.currentIndex === 0 && g.dx > 0;
        const atLast = state.currentIndex >= state.itemsLength - 1 && g.dx < 0;
        translateX.setValue(atFirst || atLast ? g.dx * 0.25 : g.dx);
      },
      onPanResponderRelease: (_evt, g) => {
        const state = latestRef.current;
        const dir = resolveSwipeDirection(g.dx, g.dy, g.vx * 1000, g.vy * 1000);

        if (dir === 'LEFT' && state.currentIndex < state.itemsLength - 1) {
          Animated.timing(translateX, {
            toValue: -SCREEN_WIDTH * 0.35,
            duration: 150,
            useNativeDriver: true,
          }).start(({ finished }) => {
            if (finished) state.handleSwipeResult('LEFT');
          });
        } else if (dir === 'RIGHT' && state.currentIndex > 0) {
          Animated.timing(translateX, {
            toValue: SCREEN_WIDTH * 0.35,
            duration: 150,
            useNativeDriver: true,
          }).start(({ finished }) => {
            if (finished) state.handleSwipeResult('RIGHT');
          });
        } else {
          Animated.spring(translateX, { toValue: 0, useNativeDriver: true }).start();
        }
      },
      onPanResponderTerminate: () => {
        Animated.spring(translateX, { toValue: 0, useNativeDriver: true }).start();
      },
    })
  ).current;

  if (items.length === 0) {
    return <View style={styles.empty} />;
  }

  const currentItem = items[currentIndex];

  return (
    <Animated.View
      {...panResponder.panHandlers}
      style={[
        styles.container,
        {
          transform: [{ translateX }],
        },
      ]}
    >
      {currentItem ? renderCard(currentItem, currentIndex, true) : null}
    </Animated.View>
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
