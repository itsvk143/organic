import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { getReactionOfTheDay } from '@organic/shared-utils';
import { useAppStore } from '../store/useAppStore';
import { DARK_THEME, LIGHT_THEME } from '../theme/colors';

interface Props {
  navigation: {
    navigate: (screen: string, params?: Record<string, unknown>) => void;
  };
}

export const HomeDashboardScreen: React.FC<Props> = ({ navigation }) => {
  const {
    themeMode,
    examFilter,
    reactions,
    reagents,
    bookmarks,
    completedTopics,
    currentCategory,
    currentCardByCategory,
    setCurrentCategory,
  } = useAppStore();

  const theme = themeMode === 'dark' ? DARK_THEME : LIGHT_THEME;
  const dailyReaction = useMemo(() => getReactionOfTheDay(reactions), [reactions]);
  const progressPct =
    reactions.length > 0 ? Math.round((completedTopics.length / reactions.length) * 100) : 0;

  const openCategoryInShorts = (categoryId: typeof currentCategory) => {
    setCurrentCategory(categoryId);
    navigation.navigate('ShortsFeed');
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Header */}
        <View style={[styles.headerCard, { backgroundColor: theme.navy }]}>
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.appTitle}>Organic Chemistry</Text>
              <Text style={styles.appSub}>Reactions, Reagents & Mechanisms • {examFilter}</Text>
            </View>
            <Pressable onPress={() => navigation.navigate('Settings')} style={styles.settingsBtn}>
              <Ionicons name="settings-outline" size={22} color="#FFFFFF" />
            </Pressable>
          </View>

          {/* Search Bar */}
          <Pressable
            onPress={() => navigation.navigate('Search')}
            style={styles.searchBar}
          >
            <Ionicons name="search" size={18} color="#64748B" />
            <Text style={styles.searchPlaceholder}>
              Search reactions, reagents or conversions...
            </Text>
          </Pressable>

          {/* Primary CTA */}
          <Pressable
            onPress={() => navigation.navigate('ShortsFeed')}
            style={[styles.shortsCta, { backgroundColor: theme.royalBlue }]}
          >
            <Ionicons name="play-circle" size={24} color="#FFFFFF" />
            <View style={{ flex: 1 }}>
              <Text style={styles.shortsCtaTitle}>START SWIPE LEARNING</Text>
              <Text style={styles.shortsCtaSub}>
                Resume {currentCategory.replace('_', ' ')} • Card #{(currentCardByCategory[currentCategory] ?? 0) + 1}
              </Text>
            </View>
            <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
          </Pressable>
        </View>

        {/* Progress & Bookmarks Summary */}
        <View style={styles.statsRow}>
          <Pressable
            onPress={() => navigation.navigate('BookmarksProgress', { tab: 'progress' })}
            style={[styles.statCard, { backgroundColor: theme.card, borderColor: theme.border }]}
          >
            <Text style={[styles.statVal, { color: theme.royalBlue }]}>{progressPct}%</Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
              Mastered ({completedTopics.length}/{reactions.length})
            </Text>
          </Pressable>
          <Pressable
            onPress={() => navigation.navigate('BookmarksProgress', { tab: 'bookmarks' })}
            style={[styles.statCard, { backgroundColor: theme.card, borderColor: theme.border }]}
          >
            <Text style={[styles.statVal, { color: theme.success }]}>{bookmarks.length}</Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Bookmarked</Text>
          </Pressable>
        </View>

        {/* Daily Reaction */}
        {dailyReaction && (
          <Pressable
            onPress={() => openCategoryInShorts('named_reactions')}
            style={[styles.dailyCard, { backgroundColor: theme.card, borderColor: theme.border }]}
          >
            <View style={styles.dailyHeader}>
              <Text style={[styles.dailyTag, { color: theme.royalBlue }]}>REACTION OF THE DAY</Text>
              <Text style={[styles.dailyDiff, { color: theme.textMuted }]}>
                {dailyReaction.difficulty}
              </Text>
            </View>
            <Text style={[styles.dailyName, { color: theme.textPrimary }]}>{dailyReaction.name}</Text>
            <Text style={[styles.dailyEq, { color: theme.textSecondary }]}>
              {dailyReaction.equation}
            </Text>
          </Pressable>
        )}

        {/* Learning Modules Grid */}
        <Text style={[styles.sectionHeading, { color: theme.textPrimary }]}>Learning Modules</Text>
        <View style={styles.grid}>
          {[
            { title: 'Named Reactions', sub: `${reactions.length} verified`, icon: 'flask', onPress: () => navigation.navigate('ListBrowse', { mode: 'reactions' }) },
            { title: 'Reagent Handbook', sub: `${reagents.length} matrices`, icon: 'beaker', onPress: () => navigation.navigate('ListBrowse', { mode: 'reagents' }) },
            { title: 'Mechanisms', sub: 'Animated steps', icon: 'git-branch', onPress: () => openCategoryInShorts('mechanisms') },
            { title: 'Conversion Explorer', sub: 'Flowcharts', icon: 'swap-horizontal', onPress: () => navigation.navigate('Conversions') },
            { title: 'Practice & Daily 20', sub: 'Timed MCQs', icon: 'help-circle', onPress: () => navigation.navigate('Quiz') },
            { title: 'Flashcards', sub: 'Spaced repetition', icon: 'layers', onPress: () => openCategoryInShorts('flashcards') },
            { title: 'Revision Centre', sub: 'Confused reagents', icon: 'sparkles', onPress: () => navigation.navigate('Revision') },
            { title: 'Solved Examples', sub: 'JEE & NEET', icon: 'document-text', onPress: () => openCategoryInShorts('solved_examples') },
          ].map((item) => (
            <Pressable
              key={item.title}
              onPress={item.onPress}
              style={[styles.gridTile, { backgroundColor: theme.card, borderColor: theme.border }]}
            >
              <Ionicons name={item.icon as keyof typeof Ionicons.glyphMap} size={22} color={theme.royalBlue} />
              <Text style={[styles.tileTitle, { color: theme.textPrimary }]}>{item.title}</Text>
              <Text style={[styles.tileSub, { color: theme.textMuted }]}>{item.sub}</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 14, paddingBottom: 32 },
  headerCard: { borderRadius: 20, padding: 16, marginBottom: 14 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  appTitle: { color: '#FFFFFF', fontSize: 22, fontWeight: '800' },
  appSub: { color: '#93C5FD', fontSize: 12, marginTop: 2 },
  settingsBtn: { padding: 6 },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
    marginTop: 14,
  },
  searchPlaceholder: { color: '#64748B', fontSize: 13 },
  shortsCta: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    padding: 14,
    gap: 12,
    marginTop: 12,
  },
  shortsCtaTitle: { color: '#FFFFFF', fontSize: 15, fontWeight: '800', letterSpacing: 0.4 },
  shortsCtaSub: { color: '#DBEAFE', fontSize: 11, marginTop: 2 },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  statCard: { flex: 1, borderRadius: 14, borderWidth: 1, padding: 14 },
  statVal: { fontSize: 22, fontWeight: '800' },
  statLabel: { fontSize: 12, marginTop: 2 },
  dailyCard: { borderRadius: 16, borderWidth: 1, padding: 14, marginBottom: 16 },
  dailyHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  dailyTag: { fontSize: 10, fontWeight: '800', letterSpacing: 0.8 },
  dailyDiff: { fontSize: 11, fontWeight: '600' },
  dailyName: { fontSize: 17, fontWeight: '800' },
  dailyEq: { fontSize: 12, marginTop: 4 },
  sectionHeading: { fontSize: 17, fontWeight: '800', marginBottom: 10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  gridTile: {
    width: '48.5%',
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 6,
  },
  tileTitle: { fontSize: 14, fontWeight: '700' },
  tileSub: { fontSize: 11 },
});
