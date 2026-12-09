import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { SolvedExample } from '@organic/shared-types';
import type { AppTheme } from '../../theme/colors';

interface Props {
  example: SolvedExample & { parentName: string };
  theme: AppTheme;
}

export const SolvedExampleCard: React.FC<Props> = React.memo(({ example, theme }) => {
  return (
    <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
      <View style={styles.topRow}>
        <View style={[styles.badge, { backgroundColor: theme.navy }]}>
          <Text style={styles.badgeText}>{example.parentName}</Text>
        </View>
        <Text style={[styles.meta, { color: theme.royalBlue }]}>
          {example.examType} • {example.difficulty}
        </Text>
      </View>

      <Text style={[styles.title, { color: theme.textPrimary }]}>{example.title}</Text>
      <ScrollView style={styles.scroll} nestedScrollEnabled>
        <Text style={[styles.question, { color: theme.textSecondary }]}>{example.question}</Text>

        <View style={[styles.eqBox, { backgroundColor: theme.surfaceAlt }]}>
          <Text style={[styles.eqText, { color: theme.royalBlue }]}>{example.equation}</Text>
          <Text style={[styles.prodText, { color: theme.success }]}>
            Product: {example.expectedProduct}
          </Text>
        </View>

        <Text style={[styles.secHead, { color: theme.textPrimary }]}>Step-by-Step Solution</Text>
        {example.stepByStepSolution.map((step, i) => (
          <Text key={i} style={[styles.stepLine, { color: theme.textSecondary }]}>
            {i + 1}. {step}
          </Text>
        ))}

        <View style={[styles.mistakeBox, { backgroundColor: theme.dangerBg }]}>
          <Text style={[styles.mistakeTitle, { color: theme.danger }]}>COMMON MISTAKE</Text>
          <Text style={[styles.mistakeText, { color: theme.danger }]}>{example.commonMistake}</Text>
        </View>
      </ScrollView>
    </View>
  );
});

const styles = StyleSheet.create({
  card: { flex: 1, borderRadius: 20, borderWidth: 1, padding: 16 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  badge: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  badgeText: { color: '#FFFFFF', fontSize: 10, fontWeight: '700' },
  meta: { fontSize: 11, fontWeight: '700' },
  title: { fontSize: 19, fontWeight: '800', marginTop: 8, marginBottom: 6 },
  scroll: { flex: 1 },
  question: { fontSize: 14, lineHeight: 20, marginBottom: 10 },
  eqBox: { borderRadius: 12, padding: 10, marginBottom: 10 },
  eqText: { fontSize: 13, fontWeight: '700' },
  prodText: { fontSize: 13, fontWeight: '800', marginTop: 4 },
  secHead: { fontSize: 13, fontWeight: '800', marginBottom: 4 },
  stepLine: { fontSize: 13, lineHeight: 19, marginBottom: 4 },
  mistakeBox: { borderRadius: 10, padding: 10, marginTop: 10 },
  mistakeTitle: { fontSize: 10, fontWeight: '800', marginBottom: 2 },
  mistakeText: { fontSize: 12, fontWeight: '600' },
});
