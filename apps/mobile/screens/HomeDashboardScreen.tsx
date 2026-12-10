import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { getReactionOfTheDay, UNIFIED_MODULES, type UnifiedModuleSpec } from '@organic/shared-utils';
import { useAppStore } from '../store/useAppStore';
import { DARK_THEME, LIGHT_THEME } from '../theme/colors';

interface Props {
  navigation: {
    navigate: (screen: string, params?: Record<string, unknown>) => void;
  };
}

function getMobileIcon(iconName: UnifiedModuleSpec['iconName']): keyof typeof Ionicons.glyphMap {
  switch (iconName) {
    case 'book':
      return 'book-outline';
    case 'beaker':
      return 'flask-outline';
    case 'git-branch':
      return 'git-branch-outline';
    case 'git-compare':
      return 'git-compare-outline';
  }
}

export const HomeDashboardScreen: React.FC<Props> = ({ navigation }) => {
  const {
    themeMode,
    examFilter,
    reactions,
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

  const handleOpenModule = (id: UnifiedModuleSpec['id']) => {
    switch (id) {
      case 'named_reactions':
        navigation.navigate('ListBrowse', { mode: 'reactions' });
        break;
      case 'reagent_handbook':
        navigation.navigate('ListBrowse', { mode: 'reagents' });
        break;
      case 'mechanisms':
        openCategoryInShorts('mechanisms');
        break;
      case 'conversion_explorer':
        navigation.navigate('Conversions');
        break;
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Header + Hero Search */}
        <View style={[styles.headerCard, { backgroundColor: theme.navy }]}>
          <View style={styles.headerTop}>
            <View style={styles.brandRow}>
              <Ionicons name="flask" size={24} color="#93C5FD" />
              <View style={styles.brandTextWrap}>
                <View style={styles.titleBadgeRow}>
                  <Text style={styles.appTitle}>Organic Chemistry</Text>
                  <View style={styles.examBadge}>
                    <Text style={styles.examBadgeText}>NEET &amp; JEE</Text>
                  </View>
                </View>
                <Text style={styles.appSub}>Reactions, Reagents &amp; Mechanisms • {examFilter}</Text>
              </View>
            </View>
            <Pressable onPress={() => navigation.navigate('Settings')} style={styles.settingsBtn}>
              <Ionicons name="settings-outline" size={22} color="#FFFFFF" />
            </Pressable>
          </View>

          <Pressable onPress={() => navigation.navigate('Search')} style={styles.searchBar}>
            <Ionicons name="search" size={18} color="#64748B" />
            <Text style={styles.searchPlaceholder} numberOfLines={1}>
              Search reactions, reagents, mechanisms, conversions...
            </Text>
          </Pressable>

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

        {/* Exactly Four Learning Modules (2x2 Grid) */}
        <Text style={[styles.sectionHeading, { color: theme.textPrimary }]}>Learning Modules</Text>
        <View style={styles.grid}>
          {UNIFIED_MODULES.map((mod) => (
            <Pressable
              key={mod.id}
              onPress={() => handleOpenModule(mod.id)}
              style={[styles.gridTile, { backgroundColor: theme.card, borderColor: theme.border }]}
            >
              <View style={[styles.iconWrap, { backgroundColor: theme.background }]}>
                <Ionicons
                  name={getMobileIcon(mod.iconName)}
                  size={20}
                  color={mod.id === 'conversion_explorer' ? theme.success : theme.royalBlue}
                />
              </View>
              <Text style={[styles.tileTitle, { color: theme.textPrimary }]}>{mod.title}</Text>
              <Text style={[styles.tileSub, { color: theme.textSecondary }]} numberOfLines={4}>
                {mod.description}
              </Text>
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
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  brandTextWrap: { flex: 1 },
  titleBadgeRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  appTitle: { color: '#FFFFFF', fontSize: 20, fontWeight: '800' },
  examBadge: { backgroundColor: '#1E3A8A', borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  examBadgeText: { color: '#BFDBFE', fontSize: 10, fontWeight: '700' },
  appSub: { color: '#BFDBFE', fontSize: 12, marginTop: 2 },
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
  searchPlaceholder: { color: '#64748B', fontSize: 13, flex: 1 },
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
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  gridTile: {
    width: '48.2%',
    minHeight: 156,
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 6,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  tileTitle: { fontSize: 14, fontWeight: '800' },
  tileSub: { fontSize: 11, lineHeight: 16 },
});
