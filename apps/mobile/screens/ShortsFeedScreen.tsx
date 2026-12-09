import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LEARNING_CATEGORIES } from '@organic/chemistry-data';
import { buildFlashcardsFromData } from '@organic/shared-utils';
import type { ExamType, LearningCategoryId } from '@organic/shared-types';
import { useAppStore } from '../store/useAppStore';
import { DARK_THEME, LIGHT_THEME } from '../theme/colors';
import { ShortsSwipeEngine } from '../components/ShortsSwipeEngine';
import { ReactionCard } from '../components/cards/ReactionCard';
import { ReagentCard } from '../components/cards/ReagentCard';
import { MechanismCard } from '../components/cards/MechanismCard';
import { ConversionCard } from '../components/cards/ConversionCard';
import { FlashcardView } from '../components/cards/FlashcardView';
import { QuestionCardView } from '../components/cards/QuestionCardView';
import { SolvedExampleCard } from '../components/cards/SolvedExampleCard';

interface Props {
  navigation: {
    goBack: () => void;
    navigate: (screen: string, params?: Record<string, unknown>) => void;
  };
}

export const ShortsFeedScreen: React.FC<Props> = ({ navigation }) => {
  const {
    themeMode,
    examFilter,
    setExamFilter,
    currentCategory,
    setCurrentCategory,
    currentCardByCategory,
    setCardIndexForCategory,
    reactions,
    reagents,
    mechanisms,
    conversions,
    questions,
    bookmarks,
    completedTopics,
    flashcardStates,
    toggleBookmark,
    toggleCompletedTopic,
    addToRevision,
    rateFlashcard,
  } = useAppStore();

  const theme = themeMode === 'dark' ? DARK_THEME : LIGHT_THEME;
  const catIndex = LEARNING_CATEGORIES.findIndex((c) => c.categoryId === currentCategory);
  const currentCatMeta = LEARNING_CATEGORIES[catIndex] ?? LEARNING_CATEGORIES[0];

  const matchesExam = (m: { neet: boolean; jeeMain: boolean; jeeAdvanced: boolean }) => {
    if (examFilter === 'ALL') return true;
    if (examFilter === 'NEET') return m.neet;
    if (examFilter === 'JEE_MAIN') return m.jeeMain;
    return m.jeeAdvanced;
  };

  // Build items for the active category
  const items = useMemo(() => {
    switch (currentCategory) {
      case 'named_reactions':
        return reactions.filter((r) => matchesExam(r.syllabusMapping));
      case 'important_reactions':
        return reactions.filter((r) => r.isImportant && matchesExam(r.syllabusMapping));
      case 'reagents':
        return reagents.filter((rg) => matchesExam(rg.syllabusMapping));
      case 'mechanisms':
        return mechanisms.filter((m) => matchesExam(m.syllabusMapping));
      case 'conversions':
        return conversions.filter((c) => matchesExam(c.syllabusMapping));
      case 'solved_examples':
        return reactions
          .filter((r) => matchesExam(r.syllabusMapping))
          .flatMap((r) => r.examples.map((ex) => ({ ...ex, parentName: r.name })));
      case 'practice_questions':
        return examFilter === 'ALL'
          ? questions
          : questions.filter((q) => q.examType === examFilter);
      case 'flashcards':
        return buildFlashcardsFromData(reactions, reagents).filter((fc) =>
          matchesExam(fc.examMapping)
        );
      default:
        return reactions;
    }
  }, [currentCategory, examFilter, reactions, reagents, mechanisms, conversions, questions]);

  const rawIndex = currentCardByCategory[currentCategory] ?? 0;
  const activeIndex = items.length > 0 ? Math.min(rawIndex, items.length - 1) : 0;

  const cycleExamFilter = () => {
    const order: Array<ExamType | 'ALL'> = ['ALL', 'NEET', 'JEE_MAIN', 'JEE_ADVANCED'];
    const next = order[(order.indexOf(examFilter) + 1) % order.length];
    setExamFilter(next);
  };

  const handleNextCategory = () => {
    if (catIndex < LEARNING_CATEGORIES.length - 1) {
      setCurrentCategory(LEARNING_CATEGORIES[catIndex + 1].categoryId);
    }
  };

  const handlePrevCategory = () => {
    if (catIndex > 0) {
      setCurrentCategory(LEARNING_CATEGORIES[catIndex - 1].categoryId);
    }
  };

  const progressPct = items.length > 0 ? ((activeIndex + 1) / items.length) * 100 : 0;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      {/* Top Bar */}
      <View style={[styles.topBar, { backgroundColor: theme.navy }]}>
        <Pressable onPress={() => navigation.goBack()} style={styles.iconBtn}>
          <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
        </Pressable>

        <View style={styles.topCenter}>
          <Text style={styles.catTitle}>{currentCatMeta.name}</Text>
          <Text style={styles.counterText}>
            Card {items.length > 0 ? activeIndex + 1 : 0} / {items.length}
          </Text>
        </View>

        <Pressable onPress={cycleExamFilter} style={styles.examPill}>
          <Text style={styles.examPillText}>
            {examFilter === 'ALL' ? 'ALL EXAMS' : examFilter.replace('_', ' ')}
          </Text>
        </Pressable>

        <Pressable onPress={() => navigation.navigate('Search')} style={styles.iconBtn}>
          <Ionicons name="search" size={20} color="#FFFFFF" />
        </Pressable>
      </View>

      {/* Horizontal Category Pills */}
      <View style={[styles.catStrip, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catScroll}>
          {LEARNING_CATEGORIES.map((c) => {
            const active = c.categoryId === currentCategory;
            return (
              <Pressable
                key={c.categoryId}
                onPress={() => setCurrentCategory(c.categoryId as LearningCategoryId)}
                style={[
                  styles.catPill,
                  { backgroundColor: active ? theme.royalBlue : theme.surfaceAlt },
                ]}
              >
                <Text style={[styles.catPillText, { color: active ? '#FFFFFF' : theme.textSecondary }]}>
                  {c.shortName}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Vertical Progress Bar */}
      <View style={[styles.progressTrack, { backgroundColor: theme.surfaceAlt }]}>
        <View style={[styles.progressFill, { width: `${progressPct}%`, backgroundColor: theme.royalBlue }]} />
      </View>

      {/* 4-Directional Shorts Swipe Feed */}
      <View style={styles.feedWrap}>
        <ShortsSwipeEngine
          items={items as unknown[]}
          currentIndex={activeIndex}
          onIndexChange={(next) => setCardIndexForCategory(currentCategory, next)}
          onNextCategory={handleNextCategory}
          onPrevCategory={handlePrevCategory}
          canGoNextCategory={catIndex < LEARNING_CATEGORIES.length - 1}
          canGoPrevCategory={catIndex > 0}
          renderCard={(item) => {
            if (currentCategory === 'named_reactions' || currentCategory === 'important_reactions') {
              const rxn = item as (typeof reactions)[number];
              return (
                <ReactionCard
                  reaction={rxn}
                  theme={theme}
                  isBookmarked={bookmarks.includes(rxn.reactionId)}
                  isCompleted={completedTopics.includes(rxn.reactionId)}
                  onToggleBookmark={() => toggleBookmark(rxn.reactionId)}
                  onToggleCompleted={() => toggleCompletedTopic(rxn.reactionId)}
                  onAddToRevision={() => addToRevision(rxn.reactionId)}
                  onPracticeReaction={() => navigation.navigate('Quiz', { topic: rxn.name })}
                />
              );
            }
            if (currentCategory === 'reagents') {
              return <ReagentCard reagent={item as (typeof reagents)[number]} theme={theme} />;
            }
            if (currentCategory === 'mechanisms') {
              return <MechanismCard mechanism={item as (typeof mechanisms)[number]} theme={theme} />;
            }
            if (currentCategory === 'conversions') {
              return <ConversionCard conversion={item as (typeof conversions)[number]} theme={theme} />;
            }
            if (currentCategory === 'solved_examples') {
              return (
                <SolvedExampleCard
                  example={item as (typeof reactions)[number]['examples'][number] & { parentName: string }}
                  theme={theme}
                />
              );
            }
            if (currentCategory === 'practice_questions') {
              return <QuestionCardView question={item as (typeof questions)[number]} theme={theme} />;
            }
            if (currentCategory === 'flashcards') {
              const fc = item as ReturnType<typeof buildFlashcardsFromData>[number];
              return (
                <FlashcardView
                  card={fc}
                  state={flashcardStates[fc.flashcardId]}
                  theme={theme}
                  isBookmarked={bookmarks.includes(fc.flashcardId)}
                  onRate={(r) => rateFlashcard(fc.flashcardId, r)}
                  onToggleBookmark={() => toggleBookmark(fc.flashcardId)}
                />
              );
            }
            return null;
          }}
        />
      </View>

      {/* Subtle Swipe Hint Footer */}
      <View style={styles.hintBar}>
        <Text style={[styles.hintText, { color: theme.textMuted }]}>
          ↑ Next  •  ↓ Previous  •  ←→ Switch Category
        </Text>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  iconBtn: { padding: 6 },
  topCenter: { flex: 1 },
  catTitle: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  counterText: { color: '#93C5FD', fontSize: 11, fontWeight: '600' },
  examPill: {
    backgroundColor: '#1D4ED8',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  examPillText: { color: '#FFFFFF', fontSize: 10, fontWeight: '800' },
  catStrip: { borderBottomWidth: 1, paddingVertical: 8 },
  catScroll: { paddingHorizontal: 12, gap: 8 },
  catPill: { borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  catPillText: { fontSize: 12, fontWeight: '700' },
  progressTrack: { height: 3, width: '100%' },
  progressFill: { height: 3 },
  feedWrap: { flex: 1, padding: 12 },
  hintBar: { alignItems: 'center', paddingBottom: 6 },
  hintText: { fontSize: 11, fontWeight: '600' },
});
