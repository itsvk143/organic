import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { REAGENT_COMPARISONS } from '@organic/shared-utils';
import { useAppStore } from '../store/useAppStore';
import { DARK_THEME, LIGHT_THEME } from '../theme/colors';

interface Props {
  navigation: { goBack: () => void; navigate: (screen: string) => void };
}

export const RevisionCentreScreen: React.FC<Props> = ({ navigation }) => {
  const { themeMode, reactions, weakTopics, setCurrentCategory, setCardIndexForCategory } = useAppStore();
  const theme = themeMode === 'dark' ? DARK_THEME : LIGHT_THEME;
  const highPriority = reactions.filter((r) => r.isImportant);
  const weakKeys = Object.keys(weakTopics);

  const openRandomRevision = () => {
    const idx = Math.floor(Math.random() * reactions.length);
    setCurrentCategory('named_reactions');
    setCardIndexForCategory('named_reactions', idx);
    navigation.navigate('ShortsFeed');
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { backgroundColor: theme.navy }]}>
        <Pressable onPress={() => navigation.goBack()} style={{ padding: 4 }}>
          <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
        </Pressable>
        <Text style={styles.headerTitle}>Smart Revision Centre</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Pressable
          onPress={openRandomRevision}
          style={[styles.randomBtn, { backgroundColor: theme.royalBlue }]}
        >
          <Ionicons name="shuffle" size={20} color="#FFFFFF" />
          <Text style={styles.randomBtnText}>Start Random Revision Card</Text>
        </Pressable>

        {weakKeys.length > 0 && (
          <>
            <Text style={[styles.section, { color: theme.danger }]}>Weak Topics (From Quizzes)</Text>
            <View style={styles.weakRow}>
              {weakKeys.map((k) => (
                <View key={k} style={[styles.weakChip, { backgroundColor: theme.dangerBg }]}>
                  <Text style={{ color: theme.danger, fontSize: 12, fontWeight: '700' }}>
                    {k} ({weakTopics[k]} missed)
                  </Text>
                </View>
              ))}
            </View>
          </>
        )}

        <Text style={[styles.section, { color: theme.textPrimary }]}>
          Frequently Confused Reagents
        </Text>
        {REAGENT_COMPARISONS.map((cmp) => (
          <View key={cmp.id} style={[styles.cmpCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Text style={[styles.cmpTitle, { color: theme.navy }]}>{cmp.title}</Text>
            <View style={styles.cmpGrid}>
              <View style={[styles.cmpCol, { backgroundColor: theme.surfaceAlt }]}>
                <Text style={[styles.colHead, { color: theme.royalBlue }]}>{cmp.reagentA.name}</Text>
                {cmp.reagentA.points.map((p, i) => (
                  <Text key={i} style={[styles.colPt, { color: theme.textSecondary }]}>
                    • {p}
                  </Text>
                ))}
              </View>
              <View style={[styles.cmpCol, { backgroundColor: theme.surfaceAlt }]}>
                <Text style={[styles.colHead, { color: theme.success }]}>{cmp.reagentB.name}</Text>
                {cmp.reagentB.points.map((p, i) => (
                  <Text key={i} style={[styles.colPt, { color: theme.textSecondary }]}>
                    • {p}
                  </Text>
                ))}
              </View>
            </View>
            <Text style={[styles.tipText, { color: theme.warning }]}>Tip: {cmp.examTip}</Text>
          </View>
        ))}

        <Text style={[styles.section, { color: theme.textPrimary }]}>
          Last-Minute High-Priority Reactions ({highPriority.length})
        </Text>
        {highPriority.map((r, i) => (
          <Pressable
            key={r.reactionId}
            onPress={() => {
              setCurrentCategory('important_reactions');
              setCardIndexForCategory('important_reactions', i);
              navigation.navigate('ShortsFeed');
            }}
            style={[styles.hpCard, { backgroundColor: theme.card, borderColor: theme.border }]}
          >
            <Text style={[styles.hpTitle, { color: theme.textPrimary }]}>{r.name}</Text>
            <Text style={[styles.hpEq, { color: theme.royalBlue }]}>{r.equation}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 10 },
  headerTitle: { color: '#FFFFFF', fontSize: 17, fontWeight: '800' },
  scroll: { padding: 14, paddingBottom: 32 },
  randomBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 12,
    paddingVertical: 12,
    marginBottom: 14,
  },
  randomBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  section: { fontSize: 16, fontWeight: '800', marginTop: 10, marginBottom: 8 },
  weakRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 10 },
  weakChip: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5 },
  cmpCard: { borderWidth: 1, borderRadius: 14, padding: 12, marginBottom: 12 },
  cmpTitle: { fontSize: 15, fontWeight: '800', marginBottom: 8 },
  cmpGrid: { gap: 8 },
  cmpCol: { borderRadius: 10, padding: 10 },
  colHead: { fontSize: 12, fontWeight: '800', marginBottom: 4 },
  colPt: { fontSize: 12, lineHeight: 17 },
  tipText: { fontSize: 12, fontWeight: '700', marginTop: 8 },
  hpCard: { borderWidth: 1, borderRadius: 12, padding: 12, marginBottom: 8 },
  hpTitle: { fontSize: 14, fontWeight: '800' },
  hpEq: { fontSize: 12, marginTop: 3 },
});
