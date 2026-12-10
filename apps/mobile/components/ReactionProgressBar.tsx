import React from 'react';
import { View, StyleSheet } from 'react-native';

export interface ReactionProgressBarProps {
  currentCardIndex: number;
  totalCards: number;
}

export function calculateReactionProgress(currentCardIndex: number, totalCards: number): number {
  if (totalCards <= 0) return 0;
  return Math.min(100, Math.max(0, ((currentCardIndex + 1) / totalCards) * 100));
}

export function ReactionProgressBar({
  currentCardIndex,
  totalCards,
}: ReactionProgressBarProps) {
  const progress = calculateReactionProgress(currentCardIndex, totalCards);

  return (
    <View
      style={styles.track}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(progress) }}
      accessibilityLabel="Reaction learning progress"
    >
      <View style={[styles.fill, { width: `${progress}%` }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: '100%',
    height: 4,
    backgroundColor: '#E5E7EB',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: '#2563EB',
  },
});
