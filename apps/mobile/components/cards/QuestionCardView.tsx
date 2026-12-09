import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { PracticeQuestion } from '@organic/shared-types';
import type { AppTheme } from '../../theme/colors';

interface Props {
  question: PracticeQuestion;
  theme: AppTheme;
}

export const QuestionCardView: React.FC<Props> = React.memo(({ question, theme }) => {
  const [selected, setSelected] = useState<number | null>(null);

  useEffect(() => {
    setSelected(null);
  }, [question.questionId]);

  return (
    <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
      <View style={styles.topRow}>
        <View style={[styles.badge, { backgroundColor: theme.royalBlue }]}>
          <Text style={styles.badgeText}>{question.questionType.replace(/_/g, ' ')}</Text>
        </View>
        <Text style={[styles.meta, { color: theme.textMuted }]}>
          {question.examType} • {question.difficulty}
        </Text>
      </View>

      <ScrollView style={styles.scroll} nestedScrollEnabled>
        <Text style={[styles.questionText, { color: theme.textPrimary }]}>{question.question}</Text>

        <View style={styles.options}>
          {question.options.map((opt, idx) => {
            const isSelected = selected === idx;
            const isCorrect = idx === question.correctAnswer;
            let bg = theme.surfaceAlt;
            let border = theme.border;
            if (selected !== null) {
              if (isCorrect) {
                bg = theme.successBg;
                border = theme.success;
              } else if (isSelected) {
                bg = theme.dangerBg;
                border = theme.danger;
              }
            }
            return (
              <Pressable
                key={idx}
                onPress={() => setSelected(idx)}
                style={[styles.optionBtn, { backgroundColor: bg, borderColor: border }]}
              >
                <Text style={[styles.optionText, { color: theme.textPrimary }]}>
                  {String.fromCharCode(65 + idx)}. {opt}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {selected !== null && (
          <View style={[styles.expBox, { backgroundColor: theme.surfaceAlt }]}>
            <Text
              style={[
                styles.expTitle,
                { color: selected === question.correctAnswer ? theme.success : theme.danger },
              ]}
            >
              {selected === question.correctAnswer ? 'Correct! (+4)' : 'Incorrect!'}
            </Text>
            <Text style={[styles.expText, { color: theme.textSecondary }]}>
              {question.explanation}
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
});

const styles = StyleSheet.create({
  card: { flex: 1, borderRadius: 20, borderWidth: 1, padding: 16 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  badge: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  badgeText: { color: '#FFFFFF', fontSize: 10, fontWeight: '700' },
  meta: { fontSize: 11, fontWeight: '700' },
  scroll: { flex: 1 },
  questionText: { fontSize: 16, fontWeight: '700', lineHeight: 23, marginBottom: 14 },
  options: { gap: 10 },
  optionBtn: { borderWidth: 1.5, borderRadius: 12, padding: 12 },
  optionText: { fontSize: 14, fontWeight: '600' },
  expBox: { borderRadius: 12, padding: 12, marginTop: 14 },
  expTitle: { fontSize: 13, fontWeight: '800', marginBottom: 4 },
  expText: { fontSize: 13, lineHeight: 19 },
});
