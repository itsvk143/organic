import { create } from 'zustand';
import {
  CONVERSIONS,
  MECHANISMS,
  NAMED_REACTIONS,
  PRACTICE_QUESTIONS,
  REAGENTS,
} from '@organic/chemistry-data';
import { calculateSm2NextReview } from '@organic/shared-utils';
import type {
  Conversion,
  ExamType,
  LearningCategoryId,
  Mechanism,
  NamedReaction,
  PracticeQuestion,
  QuizAttempt,
  Reagent,
  SpacedRepetitionState,
} from '@organic/shared-types';
import { mmkvStorage } from '../database/storage';
import { initOfflineDatabase, loadOfflineContent, syncIncrementalFromApi } from '../database/sqlite';

const DEFAULT_CARD_MAP: Record<LearningCategoryId, number> = {
  named_reactions: 0,
  reagents: 0,
  mechanisms: 0,
  solved_examples: 0,
  conversions: 0,
  important_reactions: 0,
  practice_questions: 0,
  flashcards: 0,
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = mmkvStorage.getString(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  mmkvStorage.set(key, JSON.stringify(value));
}

export interface AppState {
  isHydrated: boolean;
  themeMode: 'light' | 'dark';
  examFilter: ExamType | 'ALL';
  hasSeenOnboarding: boolean;
  userEmail: string | null;
  currentCategory: LearningCategoryId;
  currentCardByCategory: Record<LearningCategoryId, number>;
  bookmarks: string[];
  completedTopics: string[];
  revisionQueue: string[];
  recentlyViewed: string[];
  weakTopics: Record<string, number>;
  quizHistory: QuizAttempt[];
  flashcardStates: Record<string, SpacedRepetitionState>;
  reactions: NamedReaction[];
  reagents: Reagent[];
  mechanisms: Mechanism[];
  conversions: Conversion[];
  questions: PracticeQuestion[];
  syncStatus: 'idle' | 'syncing' | 'synced' | 'offline';

  hydrateApp: () => Promise<void>;
  setThemeMode: (mode: 'light' | 'dark') => void;
  setExamFilter: (exam: ExamType | 'ALL') => void;
  completeOnboarding: () => void;
  setUserEmail: (email: string | null) => void;
  setCurrentCategory: (category: LearningCategoryId) => void;
  setCardIndexForCategory: (category: LearningCategoryId, index: number) => void;
  toggleBookmark: (id: string) => void;
  toggleCompletedTopic: (id: string) => void;
  addToRevision: (id: string) => void;
  recordRecentlyViewed: (id: string) => void;
  recordQuizAttempt: (attempt: QuizAttempt) => void;
  rateFlashcard: (flashcardId: string, rating: 'know_it' | 'need_revision' | 'difficult') => void;
  syncWithServer: (apiBaseUrl?: string) => Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => ({
  isHydrated: false,
  themeMode: readJson<'light' | 'dark'>('themeMode', 'light'),
  examFilter: readJson<ExamType | 'ALL'>('examFilter', 'ALL'),
  hasSeenOnboarding: readJson<boolean>('hasSeenOnboarding', false),
  userEmail: readJson<string | null>('userEmail', null),
  currentCategory: readJson<LearningCategoryId>('currentCategory', 'named_reactions'),
  currentCardByCategory: readJson<Record<LearningCategoryId, number>>(
    'currentCardByCategory',
    DEFAULT_CARD_MAP
  ),
  bookmarks: readJson<string[]>('bookmarks', []),
  completedTopics: readJson<string[]>('completedTopics', []),
  revisionQueue: readJson<string[]>('revisionQueue', []),
  recentlyViewed: readJson<string[]>('recentlyViewed', []),
  weakTopics: readJson<Record<string, number>>('weakTopics', {}),
  quizHistory: readJson<QuizAttempt[]>('quizHistory', []),
  flashcardStates: readJson<Record<string, SpacedRepetitionState>>('flashcardStates', {}),
  reactions: NAMED_REACTIONS,
  reagents: REAGENTS,
  mechanisms: MECHANISMS,
  conversions: CONVERSIONS,
  questions: PRACTICE_QUESTIONS,
  syncStatus: 'idle',

  hydrateApp: async () => {
    // Bundled @organic/chemistry-data is already loaded in memory; avoid heavy SQLite bulk-seeding on cold start in Expo Go.
    set({ isHydrated: true });
  },

  setThemeMode: (mode) => {
    writeJson('themeMode', mode);
    set({ themeMode: mode });
  },

  setExamFilter: (examFilter) => {
    writeJson('examFilter', examFilter);
    set({ examFilter });
  },

  completeOnboarding: () => {
    writeJson('hasSeenOnboarding', true);
    set({ hasSeenOnboarding: true });
  },

  setUserEmail: (email) => {
    writeJson('userEmail', email);
    set({ userEmail: email });
  },

  setCurrentCategory: (currentCategory) => {
    writeJson('currentCategory', currentCategory);
    set({ currentCategory });
  },

  setCardIndexForCategory: (category, index) => {
    const updated = { ...get().currentCardByCategory, [category]: Math.max(0, index) };
    writeJson('currentCardByCategory', updated);
    set({ currentCardByCategory: updated });
  },

  toggleBookmark: (id) => {
    const prev = get().bookmarks;
    const next = prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev];
    writeJson('bookmarks', next);
    set({ bookmarks: next });
  },

  toggleCompletedTopic: (id) => {
    const prev = get().completedTopics;
    const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
    writeJson('completedTopics', next);
    set({ completedTopics: next });
  },

  addToRevision: (id) => {
    const prev = get().revisionQueue;
    if (prev.includes(id)) return;
    const next = [id, ...prev];
    writeJson('revisionQueue', next);
    set({ revisionQueue: next });
  },

  recordRecentlyViewed: (id) => {
    const prev = get().recentlyViewed.filter((x) => x !== id);
    const next = [id, ...prev].slice(0, 15);
    writeJson('recentlyViewed', next);
    set({ recentlyViewed: next });
  },

  recordQuizAttempt: (attempt) => {
    const nextHistory = [attempt, ...get().quizHistory].slice(0, 30);
    const nextWeak = { ...get().weakTopics };
    for (const topicId of attempt.weakTopicIds) {
      nextWeak[topicId] = (nextWeak[topicId] ?? 0) + 1;
    }
    writeJson('quizHistory', nextHistory);
    writeJson('weakTopics', nextWeak);
    set({ quizHistory: nextHistory, weakTopics: nextWeak });
  },

  rateFlashcard: (flashcardId, rating) => {
    const prev = get().flashcardStates[flashcardId];
    const nextState = calculateSm2NextReview(prev, flashcardId, rating);
    const nextMap = { ...get().flashcardStates, [flashcardId]: nextState };
    writeJson('flashcardStates', nextMap);
    set({ flashcardStates: nextMap });
  },

  syncWithServer: async (apiBaseUrl) => {
    const url = apiBaseUrl ?? process.env.EXPO_PUBLIC_API_BASE_URL;
    if (!url) {
      set({ syncStatus: 'offline' });
      return;
    }
    set({ syncStatus: 'syncing' });
    const res = await syncIncrementalFromApi(url);
    if (res.updated) {
      const content = await loadOfflineContent();
      set({ ...content, syncStatus: 'synced' });
    } else {
      set({ syncStatus: 'offline' });
    }
  },
}));
