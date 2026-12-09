import { useCallback, useRef } from 'react';
import type React from 'react';

export type HorizontalSwipeDirection = 'LEFT' | 'RIGHT' | 'NONE';

export const SWIPE_MIN_DISTANCE_PX = 65;
export const SWIPE_DIRECTION_RATIO = 1.35;

/**
 * Pure horizontal swipe detector.
 * Requires |dx| >= 65px and |dx| > |dy| * 1.35 so vertical scrolling and
 * ambiguous 45-degree diagonal drags are rejected cleanly.
 */
export function detectHorizontalSwipe(
  dx: number,
  dy: number,
  minDistance = SWIPE_MIN_DISTANCE_PX
): HorizontalSwipeDirection {
  const absX = Math.abs(dx);
  const absY = Math.abs(dy);
  if (absX < minDistance) return 'NONE';
  if (absX <= absY * SWIPE_DIRECTION_RATIO) return 'NONE';
  return dx < 0 ? 'LEFT' : 'RIGHT';
}

function isInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(target.closest('button, a, input, textarea, select, [role="tab"]'));
}

function isInsideHorizontallyScrollable(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  let el: Element | null = target;
  while (el) {
    if (
      el instanceof HTMLElement &&
      el.scrollWidth > el.clientWidth + 4 &&
      getComputedStyle(el).overflowX !== 'visible'
    ) {
      return true;
    }
    el = el.parentElement;
  }
  return false;
}

interface UseHorizontalSwipeOptions {
  onSwipeLeft: () => void;
  onSwipeRight: () => void;
  enabled?: boolean;
}

/**
 * Attaches unified Pointer + Touch horizontal swipe handlers without interfering
 * with vertical scrolling (use `touch-pan-y` on the container), links, buttons,
 * or horizontally scrollable chemical diagrams.
 */
export function useHorizontalSwipe({
  onSwipeLeft,
  onSwipeRight,
  enabled = true,
}: UseHorizontalSwipeOptions) {
  const startRef = useRef<{ x: number; y: number; pointerId: number | null; active: boolean }>({
    x: 0,
    y: 0,
    pointerId: null,
    active: false,
  });
  const handledRef = useRef(false);

  const reset = useCallback(() => {
    startRef.current.active = false;
    startRef.current.pointerId = null;
  }, []);

  const finishGesture = useCallback(
    (endX: number, endY: number) => {
      if (!enabled || !startRef.current.active || handledRef.current) {
        reset();
        return;
      }
      const dx = endX - startRef.current.x;
      const dy = endY - startRef.current.y;
      reset();

      const direction = detectHorizontalSwipe(dx, dy);
      if (direction === 'LEFT') {
        handledRef.current = true;
        onSwipeLeft();
      } else if (direction === 'RIGHT') {
        handledRef.current = true;
        onSwipeRight();
      }
    },
    [enabled, onSwipeLeft, onSwipeRight, reset]
  );

  const onPointerDown = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (!enabled || !e.isPrimary) return;
      // Only handle touch/pen pointer gestures for swipe; leave mouse text-selection untouched
      if (e.pointerType === 'mouse') return;
      if (isInteractiveTarget(e.target) || isInsideHorizontallyScrollable(e.target)) return;

      handledRef.current = false;
      startRef.current = {
        x: e.clientX,
        y: e.clientY,
        pointerId: e.pointerId,
        active: true,
      };
    },
    [enabled]
  );

  const onPointerUp = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (e.pointerType === 'mouse') return;
      if (startRef.current.pointerId !== null && e.pointerId !== startRef.current.pointerId) return;
      finishGesture(e.clientX, e.clientY);
    },
    [finishGesture]
  );

  const onPointerCancel = useCallback(() => {
    reset();
  }, [reset]);

  // Fallback Touch Events for browsers/simulators dispatching TouchEvent without PointerEvent
  const onTouchStart = useCallback(
    (e: React.TouchEvent<HTMLElement>) => {
      if (!enabled || e.touches.length !== 1) {
        reset();
        return;
      }
      if (startRef.current.active) return; // Already tracking via PointerEvent
      if (isInteractiveTarget(e.target) || isInsideHorizontallyScrollable(e.target)) return;

      const touch = e.touches[0];
      handledRef.current = false;
      startRef.current = {
        x: touch.clientX,
        y: touch.clientY,
        pointerId: null,
        active: true,
      };
    },
    [enabled, reset]
  );

  const onTouchEnd = useCallback(
    (e: React.TouchEvent<HTMLElement>) => {
      if (!startRef.current.active || startRef.current.pointerId !== null) return;
      const touch = e.changedTouches[0];
      if (!touch) {
        reset();
        return;
      }
      finishGesture(touch.clientX, touch.clientY);
    },
    [finishGesture, reset]
  );

  const onTouchCancel = useCallback(() => {
    reset();
  }, [reset]);

  return {
    onPointerDown,
    onPointerUp,
    onPointerCancel,
    onTouchStart,
    onTouchEnd,
    onTouchCancel,
  };
}
