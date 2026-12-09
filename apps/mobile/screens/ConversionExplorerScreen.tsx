import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { FunctionalGroup } from '@organic/shared-types';
import { useAppStore } from '../store/useAppStore';
import { DARK_THEME, LIGHT_THEME } from '../theme/colors';
import { ConversionCard } from '../components/cards/ConversionCard';

const GROUPS: FunctionalGroup[] = [
  'Alkane',
  'Alkene',
  'Haloalkane',
  'Alcohol',
  'Phenol',
  'Aldehyde',
  'Ketone',
  'Carboxylic Acid',
  'Amide',
  'Amine',
  'Aromatic Compound',
];

interface Props {
  navigation: { goBack: () => void };
}

export const ConversionExplorerScreen: React.FC<Props> = ({ navigation }) => {
  const { themeMode, conversions } = useAppStore();
  const theme = themeMode === 'dark' ? DARK_THEME : LIGHT_THEME;
  const [startGroup, setStartGroup] = useState<FunctionalGroup>('Alkane');
  const [targetGroup, setTargetGroup] = useState<FunctionalGroup>('Alcohol');

  const matches = useMemo(
    () =>
      conversions.filter(
        (c) => c.startingGroup === startGroup && c.targetGroup === targetGroup
      ),
    [conversions, startGroup, targetGroup]
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { backgroundColor: theme.navy }]}>
        <Pressable onPress={() => navigation.goBack()} style={{ padding: 4 }}>
          <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
        </Pressable>
        <Text style={styles.headerTitle}>Functional Group Conversions</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={[styles.label, { color: theme.textMuted }]}>STARTING GROUP</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
          {GROUPS.map((g) => (
            <Pressable
              key={g}
              onPress={() => setStartGroup(g)}
              style={[
                styles.chip,
                { backgroundColor: startGroup === g ? theme.royalBlue : theme.card, borderColor: theme.border },
              ]}
            >
              <Text style={{ color: startGroup === g ? '#FFFFFF' : theme.textPrimary, fontSize: 12, fontWeight: '700' }}>
                {g}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        <Text style={[styles.label, { color: theme.textMuted }]}>TARGET GROUP</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
          {GROUPS.map((g) => (
            <Pressable
              key={g}
              onPress={() => setTargetGroup(g)}
              style={[
                styles.chip,
                { backgroundColor: targetGroup === g ? theme.success : theme.card, borderColor: theme.border },
              ]}
            >
              <Text style={{ color: targetGroup === g ? '#FFFFFF' : theme.textPrimary, fontSize: 12, fontWeight: '700' }}>
                {g}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        <View style={{ marginTop: 14 }}>
          {matches.length > 0 ? (
            matches.map((m) => (
              <View key={m.conversionId} style={{ marginBottom: 14, minHeight: 360 }}>
                <ConversionCard conversion={m} theme={theme} />
              </View>
            ))
          ) : (
            <View style={[styles.emptyCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>
                No direct verified pathway for {startGroup} → {targetGroup}
              </Text>
              <Text style={[styles.emptySub, { color: theme.textSecondary }]}>
                Try verified syllabus pairs like Alkane → Alcohol, Alcohol → Aldehyde, Aromatic Compound → Phenol, Carboxylic Acid → Amine, or Alkene → Alcohol.
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 10 },
  headerTitle: { color: '#FFFFFF', fontSize: 17, fontWeight: '800' },
  scroll: { padding: 14, paddingBottom: 32 },
  label: { fontSize: 11, fontWeight: '800', marginTop: 8, marginBottom: 6 },
  chipRow: { gap: 8, paddingBottom: 4 },
  chip: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7 },
  emptyCard: { borderWidth: 1, borderRadius: 16, padding: 16 },
  emptyTitle: { fontSize: 15, fontWeight: '800', marginBottom: 6 },
  emptySub: { fontSize: 13, lineHeight: 19 },
});
