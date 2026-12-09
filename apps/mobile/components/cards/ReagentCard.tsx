import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { Reagent } from '@organic/shared-types';
import type { AppTheme } from '../../theme/colors';

interface Props {
  reagent: Reagent;
  theme: AppTheme;
}

export const ReagentCard: React.FC<Props> = React.memo(({ reagent, theme }) => {
  return (
    <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
      <View style={styles.headerRow}>
        <View style={[styles.badge, { backgroundColor: theme.navy }]}>
          <Text style={styles.badgeText}>{reagent.category}</Text>
        </View>
        <View style={[styles.redoxBadge, { backgroundColor: theme.surfaceAlt }]}>
          <Text style={[styles.redoxText, { color: theme.royalBlue }]}>{reagent.redoxProperty}</Text>
        </View>
      </View>

      <Text style={[styles.title, { color: theme.textPrimary }]}>
        {reagent.name} ({reagent.abbreviation})
      </Text>
      <Text style={[styles.formula, { color: theme.royalBlue }]}>{reagent.formula}</Text>

      <Text style={[styles.sectionTitle, { color: theme.textMuted }]}>
        REAGENT TRANSFORMATION MATRIX
      </Text>
      <ScrollView style={styles.matrixScroll} nestedScrollEnabled>
        <View style={[styles.table, { borderColor: theme.border }]}>
          <View style={[styles.tableHeader, { backgroundColor: theme.navy }]}>
            <Text style={[styles.th, { flex: 1 }]}>Starting Group</Text>
            <Text style={[styles.th, { flex: 1.1 }]}>Product</Text>
          </View>
          {reagent.transformations.map((t, idx) => (
            <View
              key={idx}
              style={[
                styles.tableRow,
                {
                  borderTopColor: theme.border,
                  backgroundColor: idx % 2 === 0 ? theme.surface : theme.surfaceAlt,
                },
              ]}
            >
              <View style={{ flex: 1, paddingRight: 6 }}>
                <Text style={[styles.tdBold, { color: theme.textPrimary }]}>{t.startingGroup}</Text>
                <Text style={[styles.tdSub, { color: theme.textMuted }]}>{t.startingExample}</Text>
              </View>
              <View style={{ flex: 1.1 }}>
                <Text style={[styles.tdBold, { color: theme.success }]}>{t.product}</Text>
                <Text style={[styles.tdSub, { color: theme.textSecondary }]}>{t.conditions}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={[styles.selectivityBox, { backgroundColor: theme.surfaceAlt }]}>
          <Text style={[styles.selLine, { color: theme.textPrimary }]}>
            <Text style={styles.bold}>Chemoselectivity: </Text>
            {reagent.selectivity.chemoselectivity}
          </Text>
          <Text style={[styles.selLine, { color: theme.textPrimary }]}>
            <Text style={styles.bold}>Stereoselectivity: </Text>
            {reagent.selectivity.stereoselectivity}
          </Text>
        </View>

        {reagent.commonExamTraps.length > 0 && (
          <View style={[styles.trapBox, { backgroundColor: theme.dangerBg }]}>
            <Text style={[styles.trapTitle, { color: theme.danger }]}>EXAM TRAP</Text>
            <Text style={[styles.trapText, { color: theme.danger }]}>
              {reagent.commonExamTraps[0]}
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  badge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  redoxBadge: {
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  redoxText: {
    fontSize: 11,
    fontWeight: '700',
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    marginTop: 8,
  },
  formula: {
    fontSize: 14,
    fontWeight: '700',
    marginTop: 2,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  matrixScroll: {
    flex: 1,
  },
  table: {
    borderWidth: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  tableHeader: {
    flexDirection: 'row',
    padding: 8,
  },
  th: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  tableRow: {
    flexDirection: 'row',
    borderTopWidth: 1,
    padding: 8,
  },
  tdBold: {
    fontSize: 12,
    fontWeight: '700',
  },
  tdSub: {
    fontSize: 11,
    marginTop: 2,
  },
  selectivityBox: {
    borderRadius: 12,
    padding: 10,
    marginTop: 10,
    gap: 4,
  },
  selLine: {
    fontSize: 12,
    lineHeight: 17,
  },
  bold: {
    fontWeight: '700',
  },
  trapBox: {
    borderRadius: 10,
    padding: 10,
    marginTop: 8,
  },
  trapTitle: {
    fontSize: 10,
    fontWeight: '800',
    marginBottom: 2,
  },
  trapText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
