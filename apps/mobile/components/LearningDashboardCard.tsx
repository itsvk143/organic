import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { calculateMasteredProgress } from '@organic/shared-utils';
import type { AppTheme } from '../theme/colors';

export interface LearningDashboardCardProps {
  currentCard: number;
  totalCards: number;
  masteredCount: number;
  bookmarkedCount: number;
  categoryLabel?: string;
  theme?: AppTheme;
  onStartLearning: () => void;
  onPressMastered?: () => void;
  onPressBookmarked?: () => void;
}

export const LearningDashboardCard: React.FC<LearningDashboardCardProps> = ({
  currentCard,
  totalCards,
  masteredCount,
  bookmarkedCount,
  categoryLabel = 'Named Reactions',
  theme,
  onStartLearning,
  onPressMastered,
  onPressBookmarked,
}) => {
  const progress = calculateMasteredProgress(masteredCount, totalCards);
  const cardBg = theme?.card ?? '#FFFFFF';
  const borderCol = theme?.border ?? '#E2E8F0';
  const labelColor = theme?.textSecondary ?? '#475569';
  const subColor = theme?.textMuted ?? '#64748B';

  return (
    <View style={[styles.container, { backgroundColor: cardBg, borderColor: borderCol }]}>
      <Pressable
        onPress={onStartLearning}
        accessibilityRole="button"
        accessibilityLabel="Start Swipe Learning"
        style={styles.startBanner}
      >
        <Ionicons name="play-circle" size={24} color="#FFFFFF" />
        <View style={styles.startTextWrap}>
          <Text style={styles.startTitle}>START SWIPE LEARNING</Text>
          <Text style={styles.startSubtitle}>
            Resume {categoryLabel} · Card #{currentCard}
          </Text>
        </View>
        <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
      </Pressable>

      <View style={styles.statsRow}>
        <Pressable
          onPress={onPressMastered}
          accessibilityRole="button"
          accessibilityLabel={`Mastered ${progress} percent, ${masteredCount} of ${totalCards} completed`}
          style={styles.statCell}
        >
          <Text style={styles.masteredValue}>{progress}%</Text>
          <Text style={[styles.statLabel, { color: labelColor }]}>Mastered</Text>
          <Text style={[styles.statSub, { color: subColor }]}>
            {masteredCount}/{totalCards} completed
          </Text>
        </Pressable>

        <Pressable
          onPress={onPressBookmarked}
          accessibilityRole="button"
          accessibilityLabel={`Bookmarked ${bookmarkedCount} saved reactions`}
          style={[styles.statCell, styles.statCellDivider, { borderLeftColor: borderCol }]}
        >
          <Text style={styles.bookmarkedValue}>{bookmarkedCount}</Text>
          <Text style={[styles.statLabel, { color: labelColor }]}>Bookmarked</Text>
          <Text style={[styles.statSub, { color: subColor }]}>Saved reactions</Text>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderRadius: 18,
    borderWidth: 1,
    padding: 12,
    gap: 12,
    marginBottom: 14,
  },
  startBanner: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    backgroundColor: '#2563EB',
    borderRadius: 12,
  },
  startTextWrap: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  startTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  startSubtitle: {
    color: '#DBEAFE',
    fontSize: 12,
  },
  statsRow: {
    flexDirection: 'row',
  },
  statCell: {
    flex: 1,
    minWidth: 0,
    paddingVertical: 6,
    paddingHorizontal: 12,
    gap: 2,
  },
  statCellDivider: {
    borderLeftWidth: 1,
  },
  masteredValue: {
    color: '#2563EB',
    fontSize: 24,
    fontWeight: '800',
  },
  bookmarkedValue: {
    color: '#059669',
    fontSize: 24,
    fontWeight: '800',
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  statSub: {
    fontSize: 11,
  },
});
