import fs from 'node:fs';
import path from 'node:path';
import {
  CONVERSIONS,
  MECHANISMS,
  NAMED_REACTIONS,
  PRACTICE_QUESTIONS,
  REAGENTS,
} from '@organic/chemistry-data';
import type {
  AuditLogEntry,
  ContentReport,
  ContentVersionRecord,
  Conversion,
  DifficultyLevel,
  Mechanism,
  NamedReaction,
  PracticeQuestion,
  Reagent,
  SyllabusMapping,
  UserProfile,
  UserProgress,
  VerificationStatus,
} from '@organic/shared-types';

export interface ReactionSummary {
  reactionId: string;
  name: string;
  aliases: string[];
  chapter: string;
  category: string;
  equation: string;
  reagents: string[];
  conditions: string[];
  structures?: NamedReaction['structures'];
  mechanismSummary?: string;
  stereochemistry?: string;
  importantObservations?: string[];
  difficulty: DifficultyLevel;
  isImportant: boolean;
  syllabusMapping: SyllabusMapping;
  verificationStatus: VerificationStatus;
  isPublished: boolean;
  contentVersion: number;
  exampleCount: number;
}

export interface ReagentSummary {
  reagentId: string;
  name: string;
  formula: string;
  abbreviation: string;
  category: string;
  redoxProperty: Reagent['redoxProperty'];
  chemoselectivity: string;
  compatibleFunctionalGroups: string[];
  syllabusMapping: SyllabusMapping;
  verificationStatus: VerificationStatus;
  isPublished: boolean;
  contentVersion: number;
  exampleCount: number;
}

export interface DatabaseSchema {
  reactions: NamedReaction[];
  reagents: Reagent[];
  mechanisms: Mechanism[];
  conversions: Conversion[];
  questions: PracticeQuestion[];
  users: Record<string, UserProfile>;
  userProgress: Record<string, UserProgress>;
  reports: ContentReport[];
  auditLogs: AuditLogEntry[];
  contentVersions: ContentVersionRecord[];
}

export function toReactionSummary(r: NamedReaction): ReactionSummary {
  return {
    reactionId: r.reactionId,
    name: r.name,
    aliases: r.aliases,
    chapter: r.chapter,
    category: r.category,
    equation: r.equation,
    reagents: r.reagents,
    conditions: r.conditions,
    structures: r.structures,
    mechanismSummary: r.mechanism.summary,
    stereochemistry: r.mechanism.stereochemistry,
    importantObservations: r.importantObservations,
    difficulty: r.difficulty,
    isImportant: r.isImportant,
    syllabusMapping: r.syllabusMapping,
    verificationStatus: r.verificationStatus,
    isPublished: r.isPublished,
    contentVersion: r.contentVersion,
    exampleCount: r.examples.length,
  };
}

export function toReagentSummary(rg: Reagent): ReagentSummary {
  return {
    reagentId: rg.reagentId,
    name: rg.name,
    formula: rg.formula,
    abbreviation: rg.abbreviation,
    category: rg.category,
    redoxProperty: rg.redoxProperty,
    chemoselectivity: rg.selectivity.chemoselectivity,
    compatibleFunctionalGroups: rg.compatibleFunctionalGroups,
    syllabusMapping: rg.syllabusMapping,
    verificationStatus: rg.verificationStatus,
    isPublished: rg.isPublished,
    contentVersion: rg.contentVersion,
    exampleCount: rg.examples.length,
  };
}

export interface DatabaseAdapter {
  getDataDir(): string;
  getReactionIndex(): ReactionSummary[];
  getReactionById(reactionId: string): NamedReaction | null;
  getAllReactionsFull(): NamedReaction[];
  saveReaction(reaction: NamedReaction): Promise<void>;
  deleteReaction(reactionId: string): Promise<boolean>;

  getReagentIndex(): ReagentSummary[];
  getReagentById(reagentId: string): Reagent | null;
  getAllReagentsFull(): Reagent[];
  saveReagent(reagent: Reagent): Promise<void>;
  deleteReagent(reagentId: string): Promise<boolean>;

  getMechanisms(): Mechanism[];
  saveMechanisms(items: Mechanism[]): Promise<void>;
  getConversions(): Conversion[];
  getQuestions(): PracticeQuestion[];
  saveQuestions(items: PracticeQuestion[]): Promise<void>;

  getUsers(): Record<string, UserProfile>;
  mutateUsers<T>(mutator: (users: Record<string, UserProfile>) => T): Promise<T>;

  getUserProgressMap(): Record<string, UserProgress>;
  mutateUserProgress<T>(mutator: (map: Record<string, UserProgress>) => T): Promise<T>;

  getReports(): ContentReport[];
  mutateReports<T>(mutator: (reports: ContentReport[]) => T): Promise<T>;

  getAuditLogs(): AuditLogEntry[];
  appendAuditLog(entry: AuditLogEntry): Promise<void>;

  getContentVersions(): ContentVersionRecord[];
  resetWithSeed(): {
    reactions: number;
    reagents: number;
    mechanisms: number;
    conversions: number;
    questions: number;
  };
  backup(destDir: string): string;
}

export class LocalJsonDatabaseAdapter implements DatabaseAdapter {
  private writeChain: Promise<void> = Promise.resolve();

  getDataDir(): string {
    if (process.env.LOCAL_DB_DIR) {
      return path.resolve(process.env.LOCAL_DB_DIR);
    }
    if (process.env.LOCAL_DB_PATH) {
      const p = path.resolve(process.env.LOCAL_DB_PATH);
      return p.endsWith('.json') ? path.dirname(p) : p;
    }
    return path.join(process.cwd(), '.data');
  }

  private ensureInitialized(): void {
    const dir = this.getDataDir();
    const rxnIdx = path.join(dir, 'reactions', 'index.json');
    const regIdx = path.join(dir, 'reagents', 'index.json');
    if (!fs.existsSync(rxnIdx) || !fs.existsSync(regIdx)) {
      this.writeSeedToDisk(dir);
    }
  }

  private writeAtomic(filePath: string, data: unknown): void {
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const tmpPath = `${filePath}.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2, 6)}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf-8');
    fs.renameSync(tmpPath, filePath);
  }

  private readJsonFile<T>(filePath: string, fallback: T): T {
    if (!fs.existsSync(filePath)) return fallback;
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw) as T;
  }

  private enqueueWrite<T>(fn: () => T): Promise<T> {
    let result!: T;
    const next = this.writeChain.then(() => {
      result = fn();
    });
    this.writeChain = next.catch(() => undefined);
    return next.then(() => result);
  }

  private writeSeedToDisk(dir: string): void {
    const now = new Date().toISOString();

    // 1. Write individual named reaction JSON files + lightweight index
    const rxnSummaries: ReactionSummary[] = [];
    for (const r of NAMED_REACTIONS) {
      this.writeAtomic(path.join(dir, 'reactions', `${r.reactionId}.json`), r);
      rxnSummaries.push(toReactionSummary(r));
    }
    this.writeAtomic(path.join(dir, 'reactions', 'index.json'), rxnSummaries);

    // 2. Write individual reagent JSON files + lightweight index
    const regSummaries: ReagentSummary[] = [];
    for (const rg of REAGENTS) {
      this.writeAtomic(path.join(dir, 'reagents', `${rg.reagentId}.json`), rg);
      regSummaries.push(toReagentSummary(rg));
    }
    this.writeAtomic(path.join(dir, 'reagents', 'index.json'), regSummaries);

    // 3. Write remaining collections
    this.writeAtomic(path.join(dir, 'mechanisms.json'), MECHANISMS);
    this.writeAtomic(path.join(dir, 'conversions.json'), CONVERSIONS);
    this.writeAtomic(path.join(dir, 'questions.json'), PRACTICE_QUESTIONS);
    this.writeAtomic(path.join(dir, 'users.json'), {});
    this.writeAtomic(path.join(dir, 'user-progress.json'), {});
    this.writeAtomic(path.join(dir, 'reports.json'), []);
    this.writeAtomic(path.join(dir, 'audit-logs.json'), []);
    this.writeAtomic(path.join(dir, 'content-versions.json'), [
      { collection: 'reactions', version: 1, lastUpdatedAt: now, recordCount: NAMED_REACTIONS.length },
      { collection: 'reagents', version: 1, lastUpdatedAt: now, recordCount: REAGENTS.length },
      { collection: 'mechanisms', version: 1, lastUpdatedAt: now, recordCount: MECHANISMS.length },
      { collection: 'conversions', version: 1, lastUpdatedAt: now, recordCount: CONVERSIONS.length },
      { collection: 'questions', version: 1, lastUpdatedAt: now, recordCount: PRACTICE_QUESTIONS.length },
    ]);
  }

  private bumpVersion(collection: ContentVersionRecord['collection'], recordCount: number): void {
    const dir = this.getDataDir();
    const verPath = path.join(dir, 'content-versions.json');
    const versions = this.readJsonFile<ContentVersionRecord[]>(verPath, []);
    const now = new Date().toISOString();
    const existing = versions.find((v) => v.collection === collection);
    if (existing) {
      existing.version += 1;
      existing.lastUpdatedAt = now;
      existing.recordCount = recordCount;
    } else {
      versions.push({ collection, version: 1, lastUpdatedAt: now, recordCount });
    }
    this.writeAtomic(verPath, versions);
  }

  // --- Per-file Reaction Operations ---
  getReactionIndex(): ReactionSummary[] {
    this.ensureInitialized();
    return this.readJsonFile<ReactionSummary[]>(
      path.join(this.getDataDir(), 'reactions', 'index.json'),
      []
    );
  }

  getReactionById(reactionId: string): NamedReaction | null {
    this.ensureInitialized();
    const safeId = path.basename(reactionId);
    const filePath = path.join(this.getDataDir(), 'reactions', `${safeId}.json`);
    if (!fs.existsSync(filePath)) return null;
    return this.readJsonFile<NamedReaction | null>(filePath, null);
  }

  getAllReactionsFull(): NamedReaction[] {
    const index = this.getReactionIndex();
    return index
      .map((s) => this.getReactionById(s.reactionId))
      .filter((r): r is NamedReaction => r !== null);
  }

  async saveReaction(reaction: NamedReaction): Promise<void> {
    await this.enqueueWrite(() => {
      this.ensureInitialized();
      const dir = this.getDataDir();
      this.writeAtomic(path.join(dir, 'reactions', `${reaction.reactionId}.json`), reaction);

      const index = this.readJsonFile<ReactionSummary[]>(path.join(dir, 'reactions', 'index.json'), []);
      const summary = toReactionSummary(reaction);
      const idx = index.findIndex((x) => x.reactionId === reaction.reactionId);
      if (idx === -1) index.push(summary);
      else index[idx] = summary;
      this.writeAtomic(path.join(dir, 'reactions', 'index.json'), index);
      this.bumpVersion('reactions', index.length);
    });
  }

  async deleteReaction(reactionId: string): Promise<boolean> {
    return this.enqueueWrite(() => {
      this.ensureInitialized();
      const dir = this.getDataDir();
      const safeId = path.basename(reactionId);
      const filePath = path.join(dir, 'reactions', `${safeId}.json`);
      if (!fs.existsSync(filePath)) return false;
      fs.unlinkSync(filePath);

      const index = this.readJsonFile<ReactionSummary[]>(path.join(dir, 'reactions', 'index.json'), []);
      const next = index.filter((x) => x.reactionId !== safeId);
      this.writeAtomic(path.join(dir, 'reactions', 'index.json'), next);
      this.bumpVersion('reactions', next.length);
      return true;
    });
  }

  // --- Per-file Reagent Operations ---
  getReagentIndex(): ReagentSummary[] {
    this.ensureInitialized();
    return this.readJsonFile<ReagentSummary[]>(
      path.join(this.getDataDir(), 'reagents', 'index.json'),
      []
    );
  }

  getReagentById(reagentId: string): Reagent | null {
    this.ensureInitialized();
    const safeId = path.basename(reagentId);
    const filePath = path.join(this.getDataDir(), 'reagents', `${safeId}.json`);
    if (!fs.existsSync(filePath)) return null;
    return this.readJsonFile<Reagent | null>(filePath, null);
  }

  getAllReagentsFull(): Reagent[] {
    const index = this.getReagentIndex();
    return index
      .map((s) => this.getReagentById(s.reagentId))
      .filter((rg): rg is Reagent => rg !== null);
  }

  async saveReagent(reagent: Reagent): Promise<void> {
    await this.enqueueWrite(() => {
      this.ensureInitialized();
      const dir = this.getDataDir();
      this.writeAtomic(path.join(dir, 'reagents', `${reagent.reagentId}.json`), reagent);

      const index = this.readJsonFile<ReagentSummary[]>(path.join(dir, 'reagents', 'index.json'), []);
      const summary = toReagentSummary(reagent);
      const idx = index.findIndex((x) => x.reagentId === reagent.reagentId);
      if (idx === -1) index.push(summary);
      else index[idx] = summary;
      this.writeAtomic(path.join(dir, 'reagents', 'index.json'), index);
      this.bumpVersion('reagents', index.length);
    });
  }

  async deleteReagent(reagentId: string): Promise<boolean> {
    return this.enqueueWrite(() => {
      this.ensureInitialized();
      const dir = this.getDataDir();
      const safeId = path.basename(reagentId);
      const filePath = path.join(dir, 'reagents', `${safeId}.json`);
      if (!fs.existsSync(filePath)) return false;
      fs.unlinkSync(filePath);

      const index = this.readJsonFile<ReagentSummary[]>(path.join(dir, 'reagents', 'index.json'), []);
      const next = index.filter((x) => x.reagentId !== safeId);
      this.writeAtomic(path.join(dir, 'reagents', 'index.json'), next);
      this.bumpVersion('reagents', next.length);
      return true;
    });
  }

  // --- Other Collections ---
  getMechanisms(): Mechanism[] {
    this.ensureInitialized();
    return this.readJsonFile<Mechanism[]>(path.join(this.getDataDir(), 'mechanisms.json'), []);
  }

  async saveMechanisms(items: Mechanism[]): Promise<void> {
    await this.enqueueWrite(() => {
      this.ensureInitialized();
      this.writeAtomic(path.join(this.getDataDir(), 'mechanisms.json'), items);
      this.bumpVersion('mechanisms', items.length);
    });
  }

  getConversions(): Conversion[] {
    this.ensureInitialized();
    return this.readJsonFile<Conversion[]>(path.join(this.getDataDir(), 'conversions.json'), []);
  }

  getQuestions(): PracticeQuestion[] {
    this.ensureInitialized();
    return this.readJsonFile<PracticeQuestion[]>(path.join(this.getDataDir(), 'questions.json'), []);
  }

  async saveQuestions(items: PracticeQuestion[]): Promise<void> {
    await this.enqueueWrite(() => {
      this.ensureInitialized();
      this.writeAtomic(path.join(this.getDataDir(), 'questions.json'), items);
      this.bumpVersion('questions', items.length);
    });
  }

  getUsers(): Record<string, UserProfile> {
    this.ensureInitialized();
    return this.readJsonFile<Record<string, UserProfile>>(path.join(this.getDataDir(), 'users.json'), {});
  }

  mutateUsers<T>(mutator: (users: Record<string, UserProfile>) => T): Promise<T> {
    return this.enqueueWrite(() => {
      this.ensureInitialized();
      const filePath = path.join(this.getDataDir(), 'users.json');
      const users = this.readJsonFile<Record<string, UserProfile>>(filePath, {});
      const res = mutator(users);
      this.writeAtomic(filePath, users);
      return res;
    });
  }

  getUserProgressMap(): Record<string, UserProgress> {
    this.ensureInitialized();
    return this.readJsonFile<Record<string, UserProgress>>(
      path.join(this.getDataDir(), 'user-progress.json'),
      {}
    );
  }

  mutateUserProgress<T>(mutator: (map: Record<string, UserProgress>) => T): Promise<T> {
    return this.enqueueWrite(() => {
      this.ensureInitialized();
      const filePath = path.join(this.getDataDir(), 'user-progress.json');
      const map = this.readJsonFile<Record<string, UserProgress>>(filePath, {});
      const res = mutator(map);
      this.writeAtomic(filePath, map);
      return res;
    });
  }

  getReports(): ContentReport[] {
    this.ensureInitialized();
    return this.readJsonFile<ContentReport[]>(path.join(this.getDataDir(), 'reports.json'), []);
  }

  mutateReports<T>(mutator: (reports: ContentReport[]) => T): Promise<T> {
    return this.enqueueWrite(() => {
      this.ensureInitialized();
      const filePath = path.join(this.getDataDir(), 'reports.json');
      const reports = this.readJsonFile<ContentReport[]>(filePath, []);
      const res = mutator(reports);
      this.writeAtomic(filePath, reports);
      return res;
    });
  }

  getAuditLogs(): AuditLogEntry[] {
    this.ensureInitialized();
    return this.readJsonFile<AuditLogEntry[]>(path.join(this.getDataDir(), 'audit-logs.json'), []);
  }

  appendAuditLog(entry: AuditLogEntry): Promise<void> {
    return this.enqueueWrite(() => {
      this.ensureInitialized();
      const filePath = path.join(this.getDataDir(), 'audit-logs.json');
      const logs = this.readJsonFile<AuditLogEntry[]>(filePath, []);
      logs.unshift(entry);
      this.writeAtomic(filePath, logs.slice(0, 500));
    });
  }

  getContentVersions(): ContentVersionRecord[] {
    this.ensureInitialized();
    return this.readJsonFile<ContentVersionRecord[]>(
      path.join(this.getDataDir(), 'content-versions.json'),
      []
    );
  }

  resetWithSeed() {
    const dir = this.getDataDir();
    this.writeSeedToDisk(dir);
    return {
      reactions: NAMED_REACTIONS.length,
      reagents: REAGENTS.length,
      mechanisms: MECHANISMS.length,
      conversions: CONVERSIONS.length,
      questions: PRACTICE_QUESTIONS.length,
    };
  }

  backup(destDir: string): string {
    this.ensureInitialized();
    const resolved = path.resolve(destDir);
    fs.cpSync(this.getDataDir(), resolved, { recursive: true });
    return resolved;
  }
}

export const dbAdapter: DatabaseAdapter = new LocalJsonDatabaseAdapter();

export async function ensureDatabaseReady(): Promise<void> {
  // Local JSON database initializes synchronously on first read.
}
