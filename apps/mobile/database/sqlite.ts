import * as SQLite from 'expo-sqlite';
import {
  CONVERSIONS,
  MECHANISMS,
  NAMED_REACTIONS,
  PRACTICE_QUESTIONS,
  REAGENTS,
} from '@organic/chemistry-data';
import type {
  Conversion,
  Mechanism,
  NamedReaction,
  PracticeQuestion,
  Reagent,
} from '@organic/shared-types';

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = SQLite.openDatabaseAsync('organic_chemistry_offline.db');
  }
  return dbPromise;
}

export async function initOfflineDatabase(): Promise<void> {
  try {
    const db = await getDb();
    await db.execAsync(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS named_reactions (
        reactionId TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        chapter TEXT NOT NULL,
        category TEXT NOT NULL,
        contentVersion INTEGER NOT NULL DEFAULT 1,
        payload TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS reagents (
        reagentId TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        abbreviation TEXT NOT NULL,
        category TEXT NOT NULL,
        contentVersion INTEGER NOT NULL DEFAULT 1,
        payload TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS mechanisms (
        mechanismId TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        category TEXT NOT NULL,
        contentVersion INTEGER NOT NULL DEFAULT 1,
        payload TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS conversions (
        conversionId TEXT PRIMARY KEY,
        startingGroup TEXT NOT NULL,
        targetGroup TEXT NOT NULL,
        contentVersion INTEGER NOT NULL DEFAULT 1,
        payload TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS practice_questions (
        questionId TEXT PRIMARY KEY,
        examType TEXT NOT NULL,
        difficulty TEXT NOT NULL,
        contentVersion INTEGER NOT NULL DEFAULT 1,
        payload TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS content_meta (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
    `);

    const countRow = await db.getFirstAsync<{ cnt: number }>(
      'SELECT COUNT(*) as cnt FROM named_reactions'
    );
    if (!countRow || countRow.cnt === 0) {
      await seedLocalSqlite(db);
    }
  } catch (err) {
    console.warn('[SQLite] Offline DB init fallback:', err instanceof Error ? err.message : 'Unknown');
  }
}

async function seedLocalSqlite(db: SQLite.SQLiteDatabase): Promise<void> {
  await db.withTransactionAsync(async () => {
    for (const r of NAMED_REACTIONS) {
      await db.runAsync(
        'INSERT OR REPLACE INTO named_reactions (reactionId, name, chapter, category, contentVersion, payload) VALUES (?, ?, ?, ?, ?, ?)',
        [r.reactionId, r.name, r.chapter, r.category, r.contentVersion, JSON.stringify(r)]
      );
    }
    for (const rg of REAGENTS) {
      await db.runAsync(
        'INSERT OR REPLACE INTO reagents (reagentId, name, abbreviation, category, contentVersion, payload) VALUES (?, ?, ?, ?, ?, ?)',
        [rg.reagentId, rg.name, rg.abbreviation, rg.category, rg.contentVersion, JSON.stringify(rg)]
      );
    }
    for (const m of MECHANISMS) {
      await db.runAsync(
        'INSERT OR REPLACE INTO mechanisms (mechanismId, name, category, contentVersion, payload) VALUES (?, ?, ?, ?, ?)',
        [m.mechanismId, m.name, m.category, m.contentVersion, JSON.stringify(m)]
      );
    }
    for (const c of CONVERSIONS) {
      await db.runAsync(
        'INSERT OR REPLACE INTO conversions (conversionId, startingGroup, targetGroup, contentVersion, payload) VALUES (?, ?, ?, ?, ?)',
        [c.conversionId, c.startingGroup, c.targetGroup, c.contentVersion, JSON.stringify(c)]
      );
    }
    for (const q of PRACTICE_QUESTIONS) {
      await db.runAsync(
        'INSERT OR REPLACE INTO practice_questions (questionId, examType, difficulty, contentVersion, payload) VALUES (?, ?, ?, ?, ?)',
        [q.questionId, q.examType, q.difficulty, q.contentVersion, JSON.stringify(q)]
      );
    }
    await db.runAsync('INSERT OR REPLACE INTO content_meta (key, value) VALUES (?, ?)', [
      'localContentVersion',
      '1',
    ]);
  });
}

export async function loadOfflineContent(): Promise<{
  reactions: NamedReaction[];
  reagents: Reagent[];
  mechanisms: Mechanism[];
  conversions: Conversion[];
  questions: PracticeQuestion[];
}> {
  try {
    const db = await getDb();
    const [rxnRows, regRows, mechRows, convRows, qRows] = await Promise.all([
      db.getAllAsync<{ payload: string }>('SELECT payload FROM named_reactions'),
      db.getAllAsync<{ payload: string }>('SELECT payload FROM reagents'),
      db.getAllAsync<{ payload: string }>('SELECT payload FROM mechanisms'),
      db.getAllAsync<{ payload: string }>('SELECT payload FROM conversions'),
      db.getAllAsync<{ payload: string }>('SELECT payload FROM practice_questions'),
    ]);

    if (rxnRows.length === 0) {
      return {
        reactions: NAMED_REACTIONS,
        reagents: REAGENTS,
        mechanisms: MECHANISMS,
        conversions: CONVERSIONS,
        questions: PRACTICE_QUESTIONS,
      };
    }

    return {
      reactions: rxnRows.map((r) => JSON.parse(r.payload) as NamedReaction),
      reagents: regRows.map((r) => JSON.parse(r.payload) as Reagent),
      mechanisms: mechRows.map((m) => JSON.parse(m.payload) as Mechanism),
      conversions: convRows.map((c) => JSON.parse(c.payload) as Conversion),
      questions: qRows.map((q) => JSON.parse(q.payload) as PracticeQuestion),
    };
  } catch {
    return {
      reactions: NAMED_REACTIONS,
      reagents: REAGENTS,
      mechanisms: MECHANISMS,
      conversions: CONVERSIONS,
      questions: PRACTICE_QUESTIONS,
    };
  }
}

export async function syncIncrementalFromApi(apiBaseUrl: string): Promise<{ updated: boolean }> {
  try {
    const db = await getDb();
    const meta = await db.getFirstAsync<{ value: string }>(
      'SELECT value FROM content_meta WHERE key = ?',
      ['localContentVersion']
    );
    const localVersion = Number(meta?.value ?? 1);

    const res = await fetch(`${apiBaseUrl}/api/content/updates?sinceVersion=${localVersion}`);
    if (!res.ok) return { updated: false };

    const data = (await res.json()) as {
      updates?: {
        reactions?: NamedReaction[];
        reagents?: Reagent[];
        mechanisms?: Mechanism[];
        conversions?: Conversion[];
        questions?: PracticeQuestion[];
      };
    };

    const updates = data.updates;
    if (!updates) return { updated: false };

    let maxVersion = localVersion;
    let hasChanges = false;

    await db.withTransactionAsync(async () => {
      for (const r of updates.reactions ?? []) {
        hasChanges = true;
        maxVersion = Math.max(maxVersion, r.contentVersion);
        await db.runAsync(
          'INSERT OR REPLACE INTO named_reactions (reactionId, name, chapter, category, contentVersion, payload) VALUES (?, ?, ?, ?, ?, ?)',
          [r.reactionId, r.name, r.chapter, r.category, r.contentVersion, JSON.stringify(r)]
        );
      }
      for (const rg of updates.reagents ?? []) {
        hasChanges = true;
        maxVersion = Math.max(maxVersion, rg.contentVersion);
        await db.runAsync(
          'INSERT OR REPLACE INTO reagents (reagentId, name, abbreviation, category, contentVersion, payload) VALUES (?, ?, ?, ?, ?, ?)',
          [rg.reagentId, rg.name, rg.abbreviation, rg.category, rg.contentVersion, JSON.stringify(rg)]
        );
      }
      if (hasChanges) {
        await db.runAsync('INSERT OR REPLACE INTO content_meta (key, value) VALUES (?, ?)', [
          'localContentVersion',
          String(maxVersion),
        ]);
      }
    });

    return { updated: hasChanges };
  } catch {
    return { updated: false };
  }
}
