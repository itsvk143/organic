import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { Conversion } from '@organic/shared-types';
import type { AppTheme } from '../../theme/colors';

interface Props {
  conversion: Conversion;
  theme: AppTheme;
}

export const ConversionCard: React.FC<Props> = React.memo(({ conversion, theme }) => {
  return (
    <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
      <View style={[styles.badge, { backgroundColor: theme.navy }]}>
        <Text style={styles.badgeText}>
          {conversion.startingGroup} → {conversion.targetGroup}
        </Text>
      </View>
      <Text style={[styles.title, { color: theme.textPrimary }]}>{conversion.title}</Text>

      <ScrollView style={styles.scroll} nestedScrollEnabled>
        {conversion.pathway.map((step, idx) => (
          <View key={step.stepNumber}>
            <View style={[styles.flowNode, { backgroundColor: theme.surfaceAlt, borderColor: theme.border }]}>
              <Text style={[styles.stepTag, { color: theme.royalBlue }]}>
                STEP {step.stepNumber} {step.reactionName ? `• ${step.reactionName}` : ''}
              </Text>
              <Text style={[styles.fromTo, { color: theme.textPrimary }]}>
                {step.from}  →  {step.to}
              </Text>
              <Text style={[styles.reagentText, { color: theme.royalBlue }]}>
                Reagent: {step.reagent} ({step.conditions})
              </Text>
              <Text style={[styles.eqText, { color: theme.textSecondary }]}>{step.equation}</Text>
            </View>
            {idx < conversion.pathway.length - 1 && (
              <View style={styles.arrowWrap}>
                <Ionicons name="arrow-down" size={18} color={theme.royalBlue} />
              </View>
            )}
          </View>
        ))}

        {conversion.limitations.length > 0 && (
          <View style={[styles.limitBox, { backgroundColor: theme.warningBg }]}>
            <Text style={[styles.limitTitle, { color: theme.warning }]}>LIMITATIONS & NOTES</Text>
            {conversion.limitations.map((lim, i) => (
              <Text key={i} style={[styles.limitText, { color: theme.warning }]}>
                • {lim}
              </Text>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
});

const styles = StyleSheet.create({
  card: { flex: 1, borderRadius: 20, borderWidth: 1, padding: 16 },
  badge: { alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  badgeText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  title: { fontSize: 19, fontWeight: '800', marginTop: 8, marginBottom: 10 },
  scroll: { flex: 1 },
  flowNode: { borderWidth: 1, borderRadius: 12, padding: 12 },
  stepTag: { fontSize: 10, fontWeight: '800', marginBottom: 4 },
  fromTo: { fontSize: 14, fontWeight: '700' },
  reagentText: { fontSize: 12, fontWeight: '700', marginTop: 4 },
  eqText: { fontSize: 12, marginTop: 4 },
  arrowWrap: { alignItems: 'center', paddingVertical: 4 },
  limitBox: { borderRadius: 10, padding: 10, marginTop: 12 },
  limitTitle: { fontSize: 10, fontWeight: '800', marginBottom: 3 },
  limitText: { fontSize: 12, lineHeight: 17 },
});
