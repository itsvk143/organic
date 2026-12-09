export type SwipeDirection = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT' | 'NONE';

export interface GestureThresholds {
  minDistance: number;
  minVelocity: number;
  axisLockRatio: number;
}

export const DEFAULT_SWIPE_THRESHOLDS: GestureThresholds = {
  minDistance: 56,
  minVelocity: 420,
  axisLockRatio: 1.25,
};

/**
 * Determines dominant 4-directional swipe from translation and velocity.
 * Ensures diagonal or tiny accidental touches return 'NONE'.
 */
export function resolveSwipeDirection(
  translationX: number,
  translationY: number,
  velocityX: number,
  velocityY: number,
  thresholds: GestureThresholds = DEFAULT_SWIPE_THRESHOLDS
): SwipeDirection {
  'worklet';
  const absX = Math.abs(translationX);
  const absY = Math.abs(translationY);

  if (absX < 18 && absY < 18) {
    return 'NONE';
  }

  const isHorizontal = absX > absY * thresholds.axisLockRatio;
  const isVertical = absY > absX * thresholds.axisLockRatio;

  if (isVertical) {
    const passed = absY >= thresholds.minDistance || Math.abs(velocityY) >= thresholds.minVelocity;
    if (!passed) return 'NONE';
    return translationY < 0 ? 'UP' : 'DOWN';
  }

  if (isHorizontal) {
    const passed = absX >= thresholds.minDistance || Math.abs(velocityX) >= thresholds.minVelocity;
    if (!passed) return 'NONE';
    return translationX < 0 ? 'LEFT' : 'RIGHT';
  }

  return 'NONE';
}
