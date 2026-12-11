import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import {
  CONVERSIONS,
  LEARNING_CATEGORIES,
  MECHANISMS,
  NAMED_REACTIONS,
  PRACTICE_QUESTIONS,
  REAGENTS,
} from '@organic/chemistry-data';
import {
  NamedReactionInputSchema,
  PracticeQuestionInputSchema,
  ReagentInputSchema,
} from '@organic/validation';
import {
  buildFlashcardsFromData,
  calculateSm2NextReview,
  getReactionOfTheDay,
  REAGENT_COMPARISONS,
  scoreQuizAttempt,
  searchChemistryData,
} from '@organic/shared-utils';
import {
  evaluateHorizontalPageSwipe,
  resolveSwipeDirection,
} from '../apps/mobile/utils/gestureMath';
import { LocalJsonDatabaseAdapter } from '../apps/server/src/database/adapter';
import { app } from '../apps/server/src/app';

describe('Chemistry Data Integrity & Verification', () => {
  it('has 8 learning categories in valid display order', () => {
    expect(LEARNING_CATEGORIES).toHaveLength(8);
    expect(LEARNING_CATEGORIES[0].categoryId).toBe('named_reactions');
  });

  it('has unique reactionIds and >= 3 solved examples for every named reaction', () => {
    const ids = new Set<string>();
    for (const r of NAMED_REACTIONS) {
      expect(ids.has(r.reactionId)).toBe(false);
      ids.add(r.reactionId);
      expect(r.verificationStatus).toBe('VERIFIED');
      expect(r.examples.length).toBeGreaterThanOrEqual(3);
      expect(NamedReactionInputSchema.safeParse(r).success).toBe(true);
    }
  });

  it('has unique reagentIds, transformation matrices, and >= 3 solved examples', () => {
    const ids = new Set<string>();
    for (const rg of REAGENTS) {
      expect(ids.has(rg.reagentId)).toBe(false);
      ids.add(rg.reagentId);
      expect(rg.transformations.length).toBeGreaterThanOrEqual(2);
      expect(rg.examples.length).toBeGreaterThanOrEqual(3);
      expect(ReagentInputSchema.safeParse(rg).success).toBe(true);
    }
  });

  it('validates all 10 practice question types', () => {
    for (const q of PRACTICE_QUESTIONS) {
      expect(PracticeQuestionInputSchema.safeParse(q).success).toBe(true);
    }
  });
});

describe('Offline Search Engine', () => {
  const dataset = {
    reactions: NAMED_REACTIONS,
    reagents: REAGENTS,
    mechanisms: MECHANISMS,
    conversions: CONVERSIONS,
  };

  it('finds PCC for "What does PCC do?"', () => {
    const results = searchChemistryData('What does PCC do?', dataset);
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].id).toBe('pcc');
  });

  it('finds Cannizzaro reaction by name', () => {
    const results = searchChemistryData('Cannizzaro', dataset);
    expect(results.some((r) => r.id === 'cannizzaro-reaction')).toBe(true);
  });

  it('finds Alkane to Alcohol conversion', () => {
    const results = searchChemistryData('Alkane to Alcohol', dataset);
    expect(results.some((r) => r.id === 'alkane-to-alcohol')).toBe(true);
  });
});

describe('Spaced Repetition, Quiz Scoring & Revision', () => {
  it('computes SM-2 intervals for flashcards', () => {
    const first = calculateSm2NextReview(undefined, 'fc-1', 'know_it');
    expect(first.intervalDays).toBe(1);
    expect(first.repetitions).toBe(1);

    const second = calculateSm2NextReview(first, 'fc-1', 'know_it');
    expect(second.intervalDays).toBe(6);

    const reset = calculateSm2NextReview(second, 'fc-1', 'difficult');
    expect(reset.intervalDays).toBe(1);
    expect(reset.repetitions).toBe(0);
  });

  it('scores quiz attempts with negative marking and extracts weak topics', () => {
    const q1 = PRACTICE_QUESTIONS[0];
    const q2 = PRACTICE_QUESTIONS[1];
    const wrongOption = (q2.correctAnswer + 1) % 4;

    const attempt = scoreQuizAttempt(
      'att-1',
      'ALL',
      PRACTICE_QUESTIONS,
      [
        { questionId: q1.questionId, selectedOption: q1.correctAnswer },
        { questionId: q2.questionId, selectedOption: wrongOption },
      ],
      1,
      120
    );

    expect(attempt.correctCount).toBe(1);
    expect(attempt.incorrectCount).toBe(1);
    expect(attempt.score).toBe(3);
    expect(attempt.weakTopicIds.length).toBe(1);
  });

  it('builds flashcards and selects reaction of the day', () => {
    const cards = buildFlashcardsFromData(NAMED_REACTIONS, REAGENTS);
    expect(cards.length).toBe(NAMED_REACTIONS.length + REAGENTS.length);
    expect(getReactionOfTheDay(NAMED_REACTIONS)).not.toBeNull();
    expect(REAGENT_COMPARISONS.length).toBeGreaterThanOrEqual(5);
  });
});

describe('4-Directional Shorts Gesture Recognition', () => {
  it('detects UP, DOWN, LEFT, RIGHT correctly', () => {
    expect(resolveSwipeDirection(0, -100, 0, -500)).toBe('UP');
    expect(resolveSwipeDirection(0, 100, 0, 500)).toBe('DOWN');
    expect(resolveSwipeDirection(-100, 0, -500, 0)).toBe('LEFT');
    expect(resolveSwipeDirection(100, 0, 500, 0)).toBe('RIGHT');
  });

  it('rejects small accidental touches and ambiguous diagonal swipes', () => {
    expect(resolveSwipeDirection(5, -8, 10, -20)).toBe('NONE');
    expect(resolveSwipeDirection(80, -78, 300, -300)).toBe('NONE');
    expect(resolveSwipeDirection(0, -25, 0, -100)).toBe('NONE');
  });

  it('evaluates horizontal page swipe thresholds, velocity, and boundaries', () => {
    expect(
      evaluateHorizontalPageSwipe({
        dx: -100,
        dy: 5,
        vxPxPerSec: -200,
        containerWidth: 360,
        currentIndex: 0,
        totalItems: 10,
      })
    ).toBe('NEXT');

    expect(
      evaluateHorizontalPageSwipe({
        dx: -30,
        dy: 0,
        vxPxPerSec: -600,
        containerWidth: 360,
        currentIndex: 2,
        totalItems: 10,
      })
    ).toBe('NEXT');

    expect(
      evaluateHorizontalPageSwipe({
        dx: 100,
        dy: 0,
        vxPxPerSec: 150,
        containerWidth: 360,
        currentIndex: 2,
        totalItems: 10,
      })
    ).toBe('PREV');

    // Short slow swipe cancels
    expect(
      evaluateHorizontalPageSwipe({
        dx: -40,
        dy: 0,
        vxPxPerSec: -100,
        containerWidth: 360,
        currentIndex: 2,
        totalItems: 10,
      })
    ).toBe('CANCEL');

    // Boundary checks
    expect(
      evaluateHorizontalPageSwipe({
        dx: 150,
        dy: 0,
        vxPxPerSec: 800,
        containerWidth: 360,
        currentIndex: 0,
        totalItems: 10,
      })
    ).toBe('CANCEL');
    expect(
      evaluateHorizontalPageSwipe({
        dx: -150,
        dy: 0,
        vxPxPerSec: -800,
        containerWidth: 360,
        currentIndex: 9,
        totalItems: 10,
      })
    ).toBe('CANCEL');

    // Vertical swipe cancels
    expect(
      evaluateHorizontalPageSwipe({
        dx: 10,
        dy: -160,
        vxPxPerSec: 0,
        containerWidth: 360,
        currentIndex: 2,
        totalItems: 10,
      })
    ).toBe('CANCEL');
  });
});

describe('Express Per-File DatabaseAdapter & Concurrent Writes', () => {
  it('writes separate JSON files per reaction and reagent, handles concurrent writes, and bumps versions', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'organic-adapter-'));
    process.env.LOCAL_DB_DIR = tmpDir;
    const adapter = new LocalJsonDatabaseAdapter();

    const initial = adapter.resetWithSeed();
    expect(initial.reagents).toBe(REAGENTS.length);
    expect(fs.existsSync(path.join(tmpDir, 'reactions', 'aldol-condensation.json'))).toBe(true);
    expect(fs.existsSync(path.join(tmpDir, 'reagents', 'pcc.json'))).toBe(true);
    expect(fs.existsSync(path.join(tmpDir, 'reactions', 'index.json'))).toBe(true);
    expect(fs.existsSync(path.join(tmpDir, 'reagents', 'index.json'))).toBe(true);

    const singleRxn = adapter.getReactionById('aldol-condensation');
    expect(singleRxn?.name).toBe('Aldol Condensation');
    const singleReg = adapter.getReagentById('pcc');
    expect(singleReg?.abbreviation).toBe('PCC');

    await Promise.all([
      adapter.mutateUsers((users) => {
        users['u1'] = {
          firebaseUid: 'u1',
          email: 's1@test.com',
          displayName: 'S1',
          role: 'student',
          preferredExam: 'NEET',
          createdAt: new Date().toISOString(),
          lastLoginAt: new Date().toISOString(),
        };
      }),
      adapter.mutateUsers((users) => {
        users['u2'] = {
          firebaseUid: 'u2',
          email: 's2@test.com',
          displayName: 'S2',
          role: 'student',
          preferredExam: 'JEE_MAIN',
          createdAt: new Date().toISOString(),
          lastLoginAt: new Date().toISOString(),
        };
      }),
      adapter.saveReaction({ ...singleRxn!, contentVersion: singleRxn!.contentVersion + 1 }),
    ]);

    const users = adapter.getUsers();
    expect(users['u1']?.preferredExam).toBe('NEET');
    expect(users['u2']?.preferredExam).toBe('JEE_MAIN');
    expect(adapter.getContentVersions().find((v) => v.collection === 'reactions')?.version).toBe(2);

    const backupDir = adapter.backup(`${tmpDir}-backup`);
    expect(fs.existsSync(path.join(backupDir, 'reagents', 'pcc.json'))).toBe(true);

    delete process.env.LOCAL_DB_DIR;
    fs.rmSync(tmpDir, { recursive: true, force: true });
    fs.rmSync(backupDir, { recursive: true, force: true });
  });
});

describe('Express REST API Integration', () => {
  it('serves public chemistry endpoints, search, conversions, and enforces auth', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'organic-api-'));
    process.env.LOCAL_DB_DIR = tmpDir;
    process.env.LOCAL_ADMIN_SECRET = 'test-secret-123';

    const health = await request(app).get('/api/health');
    expect(health.status).toBe(200);
    expect(health.body.status).toBe('ok');

    const rxns = await request(app).get('/api/reactions');
    expect(rxns.status).toBe(200);
    expect(rxns.body.items.length).toBe(NAMED_REACTIONS.length);

    const singleRxn = await request(app).get('/api/reactions/aldol-condensation');
    expect(singleRxn.status).toBe(200);
    expect(singleRxn.body.reactionId).toBe('aldol-condensation');

    const reagents = await request(app).get('/api/reagents');
    expect(reagents.status).toBe(200);
    expect(reagents.body.items.length).toBe(REAGENTS.length);

    const pccTrans = await request(app).get('/api/reagents/pcc/transformations');
    expect(pccTrans.status).toBe(200);
    expect(pccTrans.body.reagentId).toBe('pcc');

    const search = await request(app).get('/api/reactions/search?q=PCC');
    expect(search.status).toBe(200);
    expect(search.body.results.length).toBeGreaterThan(0);

    const conv = await request(app)
      .post('/api/conversions/search')
      .send({ startingGroup: 'Alkane', targetGroup: 'Alcohol' });
    expect(conv.status).toBe(200);
    expect(conv.body.total).toBeGreaterThan(0);

    const unauth = await request(app).get('/api/admin/audit');
    expect(unauth.status).toBe(401);

    const verify = await request(app)
      .post('/api/admin/content/verify')
      .set('Authorization', 'Bearer test-secret-123')
      .send({
        targetCollection: 'reactions',
        targetId: 'aldol-condensation',
        verificationStatus: 'VERIFIED',
        isPublished: true,
      });
    expect(verify.status).toBe(200);

    const audit = await request(app)
      .get('/api/admin/audit')
      .set('Authorization', 'Bearer test-secret-123');
    expect(audit.status).toBe(200);
    expect(audit.body.logs.length).toBeGreaterThan(0);

    delete process.env.LOCAL_DB_DIR;
    delete process.env.LOCAL_ADMIN_SECRET;
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });
});
