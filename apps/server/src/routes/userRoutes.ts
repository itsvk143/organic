import { Router } from 'express';
import {
  BookmarksSyncSchema,
  ContentReportSchema,
  ProgressSyncSchema,
  QuizSubmitSchema,
} from '@organic/validation';
import { scoreQuizAttempt } from '@organic/shared-utils';
import type { LearningCategoryId, UserProgress } from '@organic/shared-types';
import { dbAdapter } from '../database/adapter';
import { type AuthenticatedRequest, requireRole } from '../middleware/auth';
import { sendPrivateJson } from '../utils/http';

export const userRouter = Router();
const requireStudentOrAbove = requireRole(['student', 'verifier', 'admin']);

function emptyProgress(uid: string): UserProgress {
  return {
    firebaseUid: uid,
    currentCategory: 'named_reactions',
    currentCardByCategory: {
      named_reactions: 0,
      reagents: 0,
      mechanisms: 0,
      solved_examples: 0,
      conversions: 0,
      important_reactions: 0,
      practice_questions: 0,
      flashcards: 0,
    },
    completedTopics: [],
    bookmarks: [],
    revisionQueue: [],
    quizHistory: [],
    weakTopics: {},
    flashcardStates: {},
    updatedAt: new Date().toISOString(),
  };
}

userRouter.get('/user/profile', requireStudentOrAbove, (req: AuthenticatedRequest, res) => {
  const user = req.user!;
  const profile = dbAdapter.getUsers()[user.uid];
  sendPrivateJson(res, {
    profile: profile ?? {
      firebaseUid: user.uid,
      email: user.email,
      displayName: user.displayName,
      role: user.role,
      preferredExam: 'JEE_MAIN',
    },
  });
});

userRouter.get('/user/progress', requireStudentOrAbove, (req: AuthenticatedRequest, res) => {
  const progress = dbAdapter.getUserProgressMap()[req.user!.uid] ?? null;
  sendPrivateJson(res, { progress });
});

userRouter.post('/user/progress/sync', requireStudentOrAbove, async (req: AuthenticatedRequest, res) => {
  const parsed = ProgressSyncSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid progress payload', details: parsed.error.flatten() });
    return;
  }

  const uid = req.user!.uid;
  const updated = await dbAdapter.mutateUserProgress((map) => {
    const existing = map[uid] ?? emptyProgress(uid);
    const next: UserProgress = {
      ...existing,
      currentCategory: parsed.data.currentCategory,
      currentCardByCategory: parsed.data.currentCardByCategory as Record<LearningCategoryId, number>,
      completedTopics: parsed.data.completedTopics,
      bookmarks: parsed.data.bookmarks,
      revisionQueue: parsed.data.revisionQueue,
      weakTopics: parsed.data.weakTopics,
      updatedAt: new Date().toISOString(),
    };
    map[uid] = next;
    return next;
  });

  sendPrivateJson(res, { synced: true, progress: updated });
});

userRouter.get('/user/bookmarks', requireStudentOrAbove, (req: AuthenticatedRequest, res) => {
  const bookmarks = dbAdapter.getUserProgressMap()[req.user!.uid]?.bookmarks ?? [];
  sendPrivateJson(res, { bookmarks });
});

userRouter.post('/user/bookmarks/sync', requireStudentOrAbove, async (req: AuthenticatedRequest, res) => {
  const parsed = BookmarksSyncSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid bookmarks payload', details: parsed.error.flatten() });
    return;
  }

  const uid = req.user!.uid;
  await dbAdapter.mutateUserProgress((map) => {
    const existing = map[uid] ?? emptyProgress(uid);
    existing.bookmarks = parsed.data.bookmarks;
    existing.updatedAt = new Date().toISOString();
    map[uid] = existing;
  });

  sendPrivateJson(res, { synced: true, bookmarks: parsed.data.bookmarks });
});

userRouter.get('/user/quiz-history', requireStudentOrAbove, (req: AuthenticatedRequest, res) => {
  const quizHistory = dbAdapter.getUserProgressMap()[req.user!.uid]?.quizHistory ?? [];
  sendPrivateJson(res, { quizHistory });
});

userRouter.post('/quiz/submit', requireStudentOrAbove, async (req: AuthenticatedRequest, res) => {
  const parsed = QuizSubmitSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid quiz submission', details: parsed.error.flatten() });
    return;
  }

  const questions = dbAdapter.getQuestions().filter((q) => q.isPublished);
  const attempt = scoreQuizAttempt(
    parsed.data.attemptId,
    parsed.data.examFilter,
    questions,
    parsed.data.answers,
    parsed.data.negativeMarking,
    parsed.data.timeSpentSeconds
  );

  const uid = req.user!.uid;
  await dbAdapter.mutateUserProgress((map) => {
    const existing = map[uid] ?? emptyProgress(uid);
    existing.quizHistory = [...existing.quizHistory, attempt].slice(-50);
    existing.updatedAt = new Date().toISOString();
    map[uid] = existing;
  });

  sendPrivateJson(res, { attempt }, 201);
});

userRouter.post('/reports', requireStudentOrAbove, async (req: AuthenticatedRequest, res) => {
  const parsed = ContentReportSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid report payload', details: parsed.error.flatten() });
    return;
  }

  const reportId = `rep-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  await dbAdapter.mutateReports((reports) => {
    reports.unshift({
      reportId,
      ...parsed.data,
      reportedByUid: req.user!.uid,
      status: 'OPEN',
      createdAt: new Date().toISOString(),
    });
  });

  sendPrivateJson(res, { reportId, status: 'OPEN' }, 201);
});
