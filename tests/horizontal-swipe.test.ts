import { describe, expect, it } from 'vitest';
import { detectHorizontalSwipe } from '../apps/web/src/hooks/useHorizontalSwipe';

describe('Horizontal Left/Right Swipe Gesture Detection', () => {
  it('detects LEFT and RIGHT swipes exceeding minimum threshold', () => {
    expect(detectHorizontalSwipe(-100, 0)).toBe('LEFT');
    expect(detectHorizontalSwipe(100, 0)).toBe('RIGHT');
    expect(detectHorizontalSwipe(-70, 20)).toBe('LEFT');
    expect(detectHorizontalSwipe(75, -15)).toBe('RIGHT');
  });

  it('rejects short accidental movements, vertical scrolling, and ambiguous diagonals', () => {
    expect(detectHorizontalSwipe(-45, 0)).toBe('NONE');
    expect(detectHorizontalSwipe(50, 5)).toBe('NONE');
    expect(detectHorizontalSwipe(10, -140)).toBe('NONE');
    expect(detectHorizontalSwipe(-80, -75)).toBe('NONE');
    expect(detectHorizontalSwipe(80, 70)).toBe('NONE');
  });
});
