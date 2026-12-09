import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import { Ionicons } from '@expo/vector-icons';
import { searchChemistryData } from '@organic/shared-utils';
import { useAppStore } from '../store/useAppStore';
import { DARK_THEME, LIGHT_THEME } from '../theme/colors';

const SUGGESTIONS = [
  'What does PCC do?',
  'Aldehyde to alcohol',
  'Primary alcohol to aldehyde',
  'Benzene to phenol',
  'LiAlH4',
  'Cannizzaro',
];

interface Props {
  navigation: {
    goBack: () => void;
    navigate: (screen: string) => void;
  };
}

export const SearchFinderScreen: React.FC<Props> = ({ navigation }) => {
  const {
    themeMode,
    examFilter,
    reactions,
    reagents,
    mechanisms,
    conversions,
    setCurrentCategory,
    setCardIndexForCategory,
  } = useAppStore();

  const [query, setQuery] = useState('');
  const theme = themeMode === 'dark' ? DARK_THEME : LIGHT_THEME;

  const results = useMemo(
    () =>
      searchChemistryData(
        query,
        { reactions, reagents, mechanisms, conversions },
        examFilter
      ),
    [query, reactions, reagents, mechanisms, conversions, examFilter]
  );

  const openResult = (type: string, id: string) => {
    if (type === 'reaction') {
      const idx = reactions.findIndex((r) => r.reactionId === id);
      setCurrentCategory('named_reactions');
      setCardIndexForCategory('named_reactions', Math.max(0, idx));
    } else if (type === 'reagent') {
      const idx = reagents.findIndex((r) => r.reagentId === id);
      setCurrentCategory('reagents');
      setCardIndexForCategory('reagents', Math.max(0, idx));
    } else if (type === 'mechanism') {
      const idx = mechanisms.findIndex((m) => m.mechanismId === id);
      setCurrentCategory('mechanisms');
      setCardIndexForCategory('mechanisms', Math.max(0, idx));
    } else if (type === 'conversion') {
      const idx = conversions.findIndex((c) => c.conversionId === id);
      setCurrentCategory('conversions');
      setCardIndexForCategory('conversions', Math.max(0, idx));
    }
    navigation.navigate('ShortsFeed');
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <View style={[styles.topBar, { backgroundColor: theme.navy }]}>
        <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
        </Pressable>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search reactions, reagents, formulas (offline)..."
          placeholderTextColor="#94A3B8"
          autoFocus
          style={styles.input}
        />
        {query.length > 0 && (
          <Pressable onPress={() => setQuery('')} style={styles.backBtn}>
            <Ionicons name="close-circle" size={20} color="#CBD5E1" />
          </Pressable>
        )}
      </View>

      {query.trim().length === 0 ? (
        <View style={styles.suggestionsWrap}>
          <Text style={[styles.suggTitle, { color: theme.textMuted }]}>TRY EXAMPLE QUERIES</Text>
          <View style={styles.suggGrid}>
            {SUGGESTIONS.map((s) => (
              <Pressable
                key={s}
                onPress={() => setQuery(s)}
                style={[styles.suggChip, { backgroundColor: theme.card, borderColor: theme.border }]}
              >
                <Text style={[styles.suggText, { color: theme.royalBlue }]}>{s}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      ) : (
        <FlashList
          data={results}
          keyExtractor={(item) => `${item.type}-${item.id}`}
          contentContainerStyle={{ padding: 12 }}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => openResult(item.type, item.id)}
              style={[styles.resCard, { backgroundColor: theme.card, borderColor: theme.border }]}
            >
              <Text style={[styles.resType, { color: theme.royalBlue }]}>
                {item.type.toUpperCase()}
              </Text>
              <Text style={[styles.resTitle, { color: theme.textPrimary }]}>{item.title}</Text>
              <Text style={[styles.resSub, { color: theme.textSecondary }]}>{item.subtitle}</Text>
              <Text style={[styles.resEq, { color: theme.textMuted }]}>{item.equationOrFormula}</Text>
            </Pressable>
          )}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  topBar: { flexDirection: 'row', alignItems: 'center', padding: 10, gap: 8 },
  backBtn: { padding: 4 },
  input: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    color: '#0F172A',
  },
  suggestionsWrap: { padding: 16 },
  suggTitle: { fontSize: 11, fontWeight: '800', marginBottom: 10 },
  suggGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  suggChip: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 8 },
  suggText: { fontSize: 12, fontWeight: '700' },
  resCard: { borderWidth: 1, borderRadius: 14, padding: 14, marginBottom: 10 },
  resType: { fontSize: 10, fontWeight: '800' },
  resTitle: { fontSize: 16, fontWeight: '800', marginTop: 2 },
  resSub: { fontSize: 12, marginTop: 2 },
  resEq: { fontSize: 12, marginTop: 4 },
});
