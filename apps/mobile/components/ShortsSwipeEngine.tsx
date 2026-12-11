import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  PanResponder,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { evaluateHorizontalPageSwipe } from '../utils/gestureMath';

const TRANSITION_EASING = Easing.bezier(0.22, 1, 0.36, 1);
const TRANSITION_DURATION_MS = 300;
const CARD_GAP = 16;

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
  const { width: windowWidth } = useWindowDimensions();
  const [measuredWidth, setMeasuredWidth] = useState(windowWidth - 24);
  const cardWidth = measuredWidth > 0 ? measuredWidth : Math.max(280, windowWidth - 24);
  const slideDistance = cardWidth + CARD_GAP;

  const dragX = useRef(new Animated.Value(0)).current;
  const isAnimating = useRef(false);

  // Reset dragX synchronously before paint whenever currentIndex or items list changes
  useLayoutEffect(() => {
    dragX.setValue(0);
    isAnimating.current = false;
  }, [currentIndex, items, dragX]);

  useEffect(() => {
    return () => {
      dragX.stopAnimation();
    };
  }, [dragX]);

  const commitIndex = useCallback(
    (nextIndex: number) => {
      onIndexChange(nextIndex);
    },
    [onIndexChange]
  );

  const latestRef = useRef({
    disabled,
    currentIndex,
    itemsLength: items.length,
    cardWidth,
    slideDistance,
    commitIndex,
  });
  latestRef.current = {
    disabled,
    currentIndex,
    itemsLength: items.length,
    cardWidth,
    slideDistance,
    commitIndex,
  };

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_evt, g) => {
        if (latestRef.current.disabled || isAnimating.current) return false;
        // Capture clear horizontal drags only; top/bottom swipes do nothing & pass through to ScrollView
        return Math.abs(g.dx) > 12 && Math.abs(g.dx) > Math.abs(g.dy) * 1.25;
      },
      onPanResponderMove: (_evt, g) => {
        if (isAnimating.current) return;
        const state = latestRef.current;
        const atFirst = state.currentIndex === 0 && g.dx > 0;
        const atLast = state.currentIndex >= state.itemsLength - 1 && g.dx < 0;
        dragX.setValue(atFirst || atLast ? g.dx * 0.22 : g.dx);
      },
      onPanResponderRelease: (_evt, g) => {
        if (isAnimating.current) return;
        const state = latestRef.current;
        const action = evaluateHorizontalPageSwipe({
          dx: g.dx,
          dy: g.dy,
          vxPxPerSec: g.vx * 1000,
          containerWidth: state.cardWidth,
          currentIndex: state.currentIndex,
          totalItems: state.itemsLength,
        });

        if (action === 'NEXT') {
          isAnimating.current = true;
          Animated.timing(dragX, {
            toValue: -state.slideDistance,
            duration: TRANSITION_DURATION_MS,
            easing: TRANSITION_EASING,
            useNativeDriver: true,
          }).start(({ finished }) => {
            if (finished) {
              state.commitIndex(state.currentIndex + 1);
            } else {
              isAnimating.current = false;
            }
          });
        } else if (action === 'PREV') {
          isAnimating.current = true;
          Animated.timing(dragX, {
            toValue: state.slideDistance,
            duration: TRANSITION_DURATION_MS,
            easing: TRANSITION_EASING,
            useNativeDriver: true,
          }).start(({ finished }) => {
            if (finished) {
              state.commitIndex(state.currentIndex - 1);
            } else {
              isAnimating.current = false;
            }
          });
        } else {
          Animated.timing(dragX, {
            toValue: 0,
            duration: 240,
            easing: TRANSITION_EASING,
            useNativeDriver: true,
          }).start();
        }
      },
      onPanResponderTerminate: () => {
        if (isAnimating.current) return;
        Animated.timing(dragX, {
          toValue: 0,
          duration: 240,
          easing: TRANSITION_EASING,
          useNativeDriver: true,
        }).start();
      },
    })
  ).current;

  if (items.length === 0) {
    return <View style={styles.empty} />;
  }

  const currentItem = items[currentIndex];
  const prevItem = currentIndex > 0 ? items[currentIndex - 1] : undefined;
  const nextItem = currentIndex < items.length - 1 ? items[currentIndex + 1] : undefined;

  const currentRotate = dragX.interpolate({
    inputRange: [-slideDistance, 0, slideDistance],
    outputRange: ['-2deg', '0deg', '2deg'],
    extrapolate: 'clamp',
  });
  const currentScale = dragX.interpolate({
    inputRange: [-slideDistance, 0, slideDistance],
    outputRange: [0.98, 1, 0.98],
    extrapolate: 'clamp',
  });
  const currentOpacity = dragX.interpolate({
    inputRange: [-slideDistance, 0, slideDistance],
    outputRange: [0.85, 1, 0.85],
    extrapolate: 'clamp',
  });

  const nextTranslateX = Animated.add(dragX, slideDistance);
  const nextOpacity = dragX.interpolate({
    inputRange: [-slideDistance, -slideDistance * 0.25, 0],
    outputRange: [1, 0.92, 0.85],
    extrapolate: 'clamp',
  });
  const nextScale = dragX.interpolate({
    inputRange: [-slideDistance, 0],
    outputRange: [1, 0.98],
    extrapolate: 'clamp',
  });

  const prevTranslateX = Animated.add(dragX, -slideDistance);
  const prevOpacity = dragX.interpolate({
    inputRange: [0, slideDistance * 0.25, slideDistance],
    outputRange: [0.85, 0.92, 1],
    extrapolate: 'clamp',
  });
  const prevScale = dragX.interpolate({
    inputRange: [0, slideDistance],
    outputRange: [0.98, 1],
    extrapolate: 'clamp',
  });

  return (
    <View
      {...panResponder.panHandlers}
      onLayout={(e) => {
        const w = e.nativeEvent.layout.width;
        if (w > 0 && Math.abs(w - measuredWidth) > 1) {
          setMeasuredWidth(w);
        }
      }}
      style={styles.viewport}
    >
      {prevItem !== undefined && (
        <Animated.View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            {
              opacity: prevOpacity,
              transform: [{ translateX: prevTranslateX }, { scale: prevScale }],
            },
          ]}
        >
          {renderCard(prevItem, currentIndex - 1, false)}
        </Animated.View>
      )}

      {nextItem !== undefined && (
        <Animated.View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            {
              opacity: nextOpacity,
              transform: [{ translateX: nextTranslateX }, { scale: nextScale }],
            },
          ]}
        >
          {renderCard(nextItem, currentIndex + 1, false)}
        </Animated.View>
      )}

      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          {
            opacity: currentOpacity,
            transform: [
              { translateX: dragX },
              { rotate: currentRotate },
              { scale: currentScale },
            ],
          },
        ]}
      >
        {currentItem ? renderCard(currentItem, currentIndex, true) : null}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  viewport: {
    flex: 1,
    overflow: 'hidden',
  },
  empty: {
    flex: 1,
  },
});
