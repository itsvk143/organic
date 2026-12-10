import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { buildFlashcardsFromData } from '@organic/shared-utils';
import type { LearningCategoryId } from '@organic/shared-types';
import { useAppStore } from '../store/useAppStore';
import { DARK_THEME, LIGHT_THEME } from '../theme/colors';
import { ReactionProgressBar } from '../components/ReactionProgressBar';
import { BottomCategoryNavigation, type Category } from '../components/BottomCategoryNavigation';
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

const BOTTOM_CATEGORIES: ReadonlyArray<{ navId: Category; storeId: LearningCategoryId }> = [
  { navId: 'reactions', storeId: 'named_reactions' },
  { navId: 'reagents', storeId: 'reagents' },
  { navId: 'conversions', storeId: 'conversions' },
  { navId: 'mechanisms', storeId: 'mechanisms' },
];

function toBottomCategory(storeCategory: LearningCategoryId): Category {
  if (storeCategory === 'reagents') return 'reagents';
  if (storeCategory === 'conversions') return 'conversions';
  if (storeCategory === 'mechanisms') return 'mechanisms';
  return 'reactions';
}

function toStoreCategory(navCategory: Category): LearningCategoryId {
  if (navCategory === 'reagents') return 'reagents';
  if (navCategory === 'conversions') return 'conversions';
  if (navCategory === 'mechanisms') return 'mechanisms';
  return 'named_reactions';
}

export const ShortsFeedScreen: React.FC<Props> = ({ navigation }) => {
  const {
    themeMode,
    examFilter,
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
  const activeBottomCategory = toBottomCategory(currentCategory);
  const catIndex = BOTTOM_CATEGORIES.findIndex((c) => c.navId === activeBottomCategory);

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

  const handleNextCategory = () => {
    if (catIndex < BOTTOM_CATEGORIES.length - 1) {
      setCurrentCategory(BOTTOM_CATEGORIES[catIndex + 1].storeId);
    }
  };

  const handlePrevCategory = () => {
    if (catIndex > 0) {
      setCurrentCategory(BOTTOM_CATEGORIES[catIndex - 1].storeId);
    }
  };

  const handleSelectBottomCategory = (cat: Category) => {
    setCurrentCategory(toStoreCategory(cat));
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[styles.safe, { backgroundColor: theme.background }]}>
      <ReactionProgressBar currentCardIndex={activeIndex} totalCards={items.length} />

      {/* 4-Directional Shorts Swipe Feed */}
      <View style={styles.feedWrap}>
        <ShortsSwipeEngine
          items={items as unknown[]}
          currentIndex={activeIndex}
          onIndexChange={(next) => setCardIndexForCategory(currentCategory, next)}
          onNextCategory={handleNextCategory}
          onPrevCategory={handlePrevCategory}
          canGoNextCategory={catIndex < BOTTOM_CATEGORIES.length - 1}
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

      <BottomCategoryNavigation
        activeCategory={activeBottomCategory}
        onCategoryChange={handleSelectBottomCategory}
        theme={theme}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  feedWrap: { flex: 1, paddingHorizontal: 12, paddingTop: 10, paddingBottom: 8 },
});
