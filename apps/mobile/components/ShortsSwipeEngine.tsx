import React, { useCallback, useEffect, useRef } from 'react';
import { Animated, Dimensions, PanResponder, StyleSheet, View } from 'react-native';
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
  const translateX = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const lockedAxis = useRef<'none' | 'x' | 'y'>('none');

  // Reset offsets when index or category changes
  useEffect(() => {
    translateX.setValue(0);
    translateY.setValue(0);
    lockedAxis.current = 'none';
  }, [currentIndex, items, translateX, translateY]);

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
    [
      currentIndex,
      items.length,
      onIndexChange,
      onNextCategory,
      onPrevCategory,
      canGoNextCategory,
      canGoPrevCategory,
    ]
  );

  const latestRef = useRef({
    disabled,
    currentIndex,
    itemsLength: items.length,
    canGoNextCategory,
    canGoPrevCategory,
    handleSwipeResult,
  });
  latestRef.current = {
    disabled,
    currentIndex,
    itemsLength: items.length,
    canGoNextCategory,
    canGoPrevCategory,
    handleSwipeResult,
  };

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_evt, g) => {
        if (latestRef.current.disabled) return false;
        return Math.abs(g.dx) > 14 || Math.abs(g.dy) > 14;
      },
      onPanResponderMove: (_evt, g) => {
        const state = latestRef.current;
        if (lockedAxis.current === 'none') {
          if (Math.abs(g.dy) > Math.abs(g.dx) * 1.15) {
            lockedAxis.current = 'y';
          } else if (Math.abs(g.dx) > Math.abs(g.dy) * 1.15) {
            lockedAxis.current = 'x';
          }
        }

        if (lockedAxis.current === 'y') {
          const atTopEdge = state.currentIndex === 0 && g.dy > 0;
          const atBottomEdge = state.currentIndex >= state.itemsLength - 1 && g.dy < 0;
          translateY.setValue(atTopEdge || atBottomEdge ? g.dy * 0.25 : g.dy);
          translateX.setValue(0);
        } else if (lockedAxis.current === 'x') {
          const atLeftEdge = !state.canGoPrevCategory && g.dx > 0;
          const atRightEdge = !state.canGoNextCategory && g.dx < 0;
          translateX.setValue(atLeftEdge || atRightEdge ? g.dx * 0.25 : g.dx);
          translateY.setValue(0);
        }
      },
      onPanResponderRelease: (_evt, g) => {
        const state = latestRef.current;
        const dir = resolveSwipeDirection(g.dx, g.dy, g.vx * 1000, g.vy * 1000);

        if (dir === 'UP' && state.currentIndex < state.itemsLength - 1) {
          Animated.timing(translateY, {
            toValue: -SCREEN_HEIGHT * 0.35,
            duration: 150,
            useNativeDriver: true,
          }).start(({ finished }) => {
            if (finished) state.handleSwipeResult('UP');
          });
        } else if (dir === 'DOWN' && state.currentIndex > 0) {
          Animated.timing(translateY, {
            toValue: SCREEN_HEIGHT * 0.35,
            duration: 150,
            useNativeDriver: true,
          }).start(({ finished }) => {
            if (finished) state.handleSwipeResult('DOWN');
          });
        } else if (dir === 'LEFT' && state.canGoNextCategory) {
          Animated.timing(translateX, {
            toValue: -SCREEN_WIDTH * 0.35,
            duration: 150,
            useNativeDriver: true,
          }).start(({ finished }) => {
            if (finished) state.handleSwipeResult('LEFT');
          });
        } else if (dir === 'RIGHT' && state.canGoPrevCategory) {
          Animated.timing(translateX, {
            toValue: SCREEN_WIDTH * 0.35,
            duration: 150,
            useNativeDriver: true,
          }).start(({ finished }) => {
            if (finished) state.handleSwipeResult('RIGHT');
          });
        } else {
          Animated.parallel([
            Animated.spring(translateX, { toValue: 0, useNativeDriver: true }),
            Animated.spring(translateY, { toValue: 0, useNativeDriver: true }),
          ]).start();
        }
        lockedAxis.current = 'none';
      },
      onPanResponderTerminate: () => {
        lockedAxis.current = 'none';
        Animated.parallel([
          Animated.spring(translateX, { toValue: 0, useNativeDriver: true }),
          Animated.spring(translateY, { toValue: 0, useNativeDriver: true }),
        ]).start();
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
          transform: [{ translateX }, { translateY }],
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
