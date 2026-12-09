import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { FlashcardItem, SpacedRepetitionState } from '@organic/shared-types';
import type { AppTheme } from '../../theme/colors';

interface Props {
  card: FlashcardItem;
  state?: SpacedRepetitionState;
  theme: AppTheme;
  isBookmarked: boolean;
  onRate: (rating: 'know_it' | 'need_revision' | 'difficult') => void;
  onToggleBookmark: () => void;
}

export const FlashcardView: React.FC<Props> = React.memo(
  ({ card, state, theme, isBookmarked, onRate, onToggleBookmark }) => {
    const [flipped, setFlipped] = useState(false);

    useEffect(() => {
      setFlipped(false);
    }, [card.flashcardId]);

    return (
      <View style={[styles.container, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <View style={styles.topRow}>
          <Text style={[styles.tag, { color: theme.royalBlue }]}>
            {card.sourceType.toUpperCase()} FLASHCARD
          </Text>
          <Pressable onPress={onToggleBookmark}>
            <Ionicons
              name={isBookmarked ? 'bookmark' : 'bookmark-outline'}
              size={22}
              color={isBookmarked ? theme.royalBlue : theme.textSecondary}
            />
          </Pressable>
        </View>

        <Pressable
          onPress={() => setFlipped((f) => !f)}
          style={[
            styles.flipSurface,
            { backgroundColor: flipped ? theme.navy : theme.surfaceAlt, borderColor: theme.border },
          ]}
        >
          {!flipped ? (
            <View style={styles.center}>
              <Text style={[styles.frontTitle, { color: theme.textPrimary }]}>{card.frontPrompt}</Text>
              <Text style={[styles.frontSub, { color: theme.textSecondary }]}>
                {card.frontSubtitle}
              </Text>
              <Text style={[styles.tapHint, { color: theme.royalBlue }]}>
                Tap card to reveal Reagent, Conditions & Product
              </Text>
            </View>
          ) : (
            <View style={styles.backContent}>
              <Text style={styles.backLabel}>REAGENT</Text>
              <Text style={styles.backValue}>{card.backReagent}</Text>
              <Text style={styles.backLabel}>CONDITIONS</Text>
              <Text style={styles.backValue}>{card.backConditions}</Text>
              <Text style={styles.backLabel}>PRODUCT</Text>
              <Text style={[styles.backValue, { color: '#6EE7B7' }]}>{card.backProduct}</Text>
              <Text style={styles.backLabel}>EQUATION</Text>
              <Text style={styles.backEq}>{card.backEquation}</Text>
              <Text style={styles.backConcept}>Key: {card.backKeyConcept}</Text>
            </View>
          )}
        </Pressable>

        {state && (
          <Text style={[styles.srMeta, { color: theme.textMuted }]}>
            Interval: {state.intervalDays}d • Reps: {state.repetitions} • Ease: {state.easeFactor}
          </Text>
        )}

        <View style={styles.rateRow}>
          <Pressable
            onPress={() => onRate('difficult')}
            style={[styles.rateBtn, { backgroundColor: theme.dangerBg }]}
          >
            <Text style={[styles.rateText, { color: theme.danger }]}>Difficult</Text>
          </Pressable>
          <Pressable
            onPress={() => onRate('need_revision')}
            style={[styles.rateBtn, { backgroundColor: theme.warningBg }]}
          >
            <Text style={[styles.rateText, { color: theme.warning }]}>Need Revision</Text>
          </Pressable>
          <Pressable
            onPress={() => onRate('know_it')}
            style={[styles.rateBtn, { backgroundColor: theme.successBg }]}
          >
            <Text style={[styles.rateText, { color: theme.success }]}>Know It</Text>
          </Pressable>
        </View>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: { flex: 1, borderRadius: 20, borderWidth: 1, padding: 16, justifyContent: 'space-between' },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  tag: { fontSize: 11, fontWeight: '800', letterSpacing: 0.8 },
  flipSurface: {
    flex: 1,
    marginVertical: 12,
    borderRadius: 18,
    borderWidth: 1,
    padding: 20,
    justifyContent: 'center',
  },
  center: { alignItems: 'center', gap: 10 },
  frontTitle: { fontSize: 24, fontWeight: '800', textAlign: 'center' },
  frontSub: { fontSize: 14, textAlign: 'center' },
  tapHint: { fontSize: 12, fontWeight: '700', marginTop: 14 },
  backContent: { gap: 6 },
  backLabel: { color: '#93C5FD', fontSize: 10, fontWeight: '800', marginTop: 4 },
  backValue: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  backEq: { color: '#E2E8F0', fontSize: 13 },
  backConcept: { color: '#FDE68A', fontSize: 12, marginTop: 8, fontStyle: 'italic' },
  srMeta: { fontSize: 11, textAlign: 'center', marginBottom: 6 },
  rateRow: { flexDirection: 'row', gap: 8 },
  rateBtn: { flex: 1, borderRadius: 10, paddingVertical: 12, alignItems: 'center' },
  rateText: { fontSize: 12, fontWeight: '800' },
});
