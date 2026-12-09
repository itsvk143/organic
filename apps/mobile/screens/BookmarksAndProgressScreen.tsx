import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../store/useAppStore';
import { DARK_THEME, LIGHT_THEME } from '../theme/colors';

interface Props {
  navigation: { goBack: () => void; navigate: (s: string) => void };
  route?: { params?: { tab?: 'bookmarks' | 'progress' } };
}

export const BookmarksAndProgressScreen: React.FC<Props> = ({ navigation, route }) => {
  const {
    themeMode,
    bookmarks,
    completedTopics,
    reactions,
    reagents,
    quizHistory,
    setCurrentCategory,
    setCardIndexForCategory,
  } = useAppStore();
  const theme = themeMode === 'dark' ? DARK_THEME : LIGHT_THEME;
  const [tab, setTab] = useState<'bookmarks' | 'progress'>(route?.params?.tab ?? 'bookmarks');

  const bookmarkedReactions = reactions.filter((r) => bookmarks.includes(r.reactionId));

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { backgroundColor: theme.navy }]}>
        <Pressable onPress={() => navigation.goBack()} style={{ padding: 4 }}>
          <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
        </Pressable>
        <Text style={styles.headerTitle}>Bookmarks & Progress</Text>
      </View>

      <View style={styles.tabs}>
        {(['bookmarks', 'progress'] as const).map((t) => (
          <Pressable
            key={t}
            onPress={() => setTab(t)}
            style={[
              styles.tabBtn,
              { backgroundColor: tab === t ? theme.royalBlue : theme.card, borderColor: theme.border },
            ]}
          >
            <Text style={{ color: tab === t ? '#FFFFFF' : theme.textPrimary, fontWeight: '700', fontSize: 13 }}>
              {t === 'bookmarks' ? `Bookmarks (${bookmarks.length})` : 'Progress & Quizzes'}
            </Text>
          </Pressable>
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {tab === 'bookmarks' ? (
          bookmarkedReactions.length > 0 ? (
            bookmarkedReactions.map((r) => (
              <Pressable
                key={r.reactionId}
                onPress={() => {
                  const idx = reactions.findIndex((x) => x.reactionId === r.reactionId);
                  setCurrentCategory('named_reactions');
                  setCardIndexForCategory('named_reactions', Math.max(0, idx));
                  navigation.navigate('ShortsFeed');
                }}
                style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}
              >
                <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>{r.name}</Text>
                <Text style={[styles.cardSub, { color: theme.royalBlue }]}>{r.equation}</Text>
              </Pressable>
            ))
          ) : (
            <Text style={[styles.empty, { color: theme.textMuted }]}>
              No bookmarked reactions yet. Tap the bookmark icon on any card in the Shorts feed.
            </Text>
          )
        ) : (
          <View style={{ gap: 12 }}>
            <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <Text style={[styles.cardTitle, { color: theme.navy }]}>Syllabus Completion</Text>
              <Text style={[styles.cardSub, { color: theme.textSecondary }]}>
                Reactions Mastered: {completedTopics.length} / {reactions.length}
              </Text>
              <Text style={[styles.cardSub, { color: theme.textSecondary }]}>
                Reagents Available Offline: {reagents.length}
              </Text>
            </View>

            <Text style={[styles.secHead, { color: theme.textPrimary }]}>Recent Quiz Attempts</Text>
            {quizHistory.length > 0 ? (
              quizHistory.map((q) => (
                <View key={q.attemptId} style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
                  <Text style={[styles.cardTitle, { color: theme.royalBlue }]}>
                    Score: {q.score} / {q.maxScore} ({q.examFilter})
                  </Text>
                  <Text style={[styles.cardSub, { color: theme.textSecondary }]}>
                    Correct: {q.correctCount} • Wrong: {q.incorrectCount} • Time: {q.timeSpentSeconds}s
                  </Text>
                </View>
              ))
            ) : (
              <Text style={[styles.empty, { color: theme.textMuted }]}>
                No quizzes completed yet. Try the Practice Quiz from the Home Dashboard!
              </Text>
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 10 },
  headerTitle: { color: '#FFFFFF', fontSize: 17, fontWeight: '800' },
  tabs: { flexDirection: 'row', gap: 10, padding: 12 },
  tabBtn: { flex: 1, borderWidth: 1, borderRadius: 10, paddingVertical: 10, alignItems: 'center' },
  scroll: { padding: 12, paddingBottom: 32 },
  card: { borderWidth: 1, borderRadius: 14, padding: 14, marginBottom: 10 },
  cardTitle: { fontSize: 15, fontWeight: '800' },
  cardSub: { fontSize: 12, marginTop: 4 },
  secHead: { fontSize: 15, fontWeight: '800', marginTop: 4 },
  empty: { fontSize: 13, textAlign: 'center', marginTop: 24 },
});
