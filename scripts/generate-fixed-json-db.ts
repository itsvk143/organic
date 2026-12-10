import fs from 'node:fs';
import path from 'node:path';
import {
  CONVERSIONS,
  LEARNING_CATEGORIES,
  MECHANISMS,
  NAMED_REACTIONS,
  PRACTICE_QUESTIONS,
  REAGENTS,
} from '@organic/chemistry-data';
import type { NamedReaction, Reagent } from '@organic/shared-types';
import {
  NamedReactionInputSchema,
  PracticeQuestionInputSchema,
  ReagentInputSchema,
} from '@organic/validation';

const ROOT_DATA_DIR = path.resolve(process.cwd(), 'data');
const WEB_PUBLIC_DATA_DIR = path.resolve(process.cwd(), 'apps/web/public/data');

function toReactionSummary(r: NamedReaction) {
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

function toReagentSummary(rg: Reagent) {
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

function assertUniqueIds<T>(items: T[], getId: (item: T) => string, label: string): void {
  const seen = new Set<string>();
  for (const item of items) {
    const id = getId(item);
    if (!id || seen.has(id)) {
      throw new Error(`Duplicate or empty ${label} ID: "${id}"`);
    }
    seen.add(id);
  }
}

function detectDuplicateQuestions(): void {
  const seenPrompts = new Set<string>();
  for (const q of PRACTICE_QUESTIONS) {
    const norm = q.question.trim().toLowerCase().replace(/\s+/g, ' ');
    if (seenPrompts.has(norm)) {
      throw new Error(`Duplicate practice question text detected: "${q.question}"`);
    }
    seenPrompts.add(norm);
  }
}

function writeJson(baseDir: string, relPath: string, data: unknown): void {
  const filePath = path.join(baseDir, relPath);
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
}

function main(): void {
  assertUniqueIds(NAMED_REACTIONS, (r) => r.reactionId, 'reaction');
  assertUniqueIds(REAGENTS, (r) => r.reagentId, 'reagent');
  assertUniqueIds(MECHANISMS, (m) => m.mechanismId, 'mechanism');
  assertUniqueIds(CONVERSIONS, (c) => c.conversionId, 'conversion');
  assertUniqueIds(PRACTICE_QUESTIONS, (q) => q.questionId, 'question');
  detectDuplicateQuestions();

  for (const r of NAMED_REACTIONS) NamedReactionInputSchema.parse(r);
  for (const rg of REAGENTS) ReagentInputSchema.parse(rg);
  for (const q of PRACTICE_QUESTIONS) PracticeQuestionInputSchema.parse(q);

  const now = new Date().toISOString();
  const contentIndex = {
    generatedAt: now,
    storageMode: 'static-fixed-json',
    counts: {
      reactions: NAMED_REACTIONS.length,
      reagents: REAGENTS.length,
      mechanisms: MECHANISMS.length,
      conversions: CONVERSIONS.length,
      questions: PRACTICE_QUESTIONS.length,
    },
    categories: LEARNING_CATEGORIES,
    versions: [
      { collection: 'reactions', version: 1, lastUpdatedAt: now, recordCount: NAMED_REACTIONS.length },
      { collection: 'reagents', version: 1, lastUpdatedAt: now, recordCount: REAGENTS.length },
      { collection: 'mechanisms', version: 1, lastUpdatedAt: now, recordCount: MECHANISMS.length },
      { collection: 'conversions', version: 1, lastUpdatedAt: now, recordCount: CONVERSIONS.length },
      { collection: 'questions', version: 1, lastUpdatedAt: now, recordCount: PRACTICE_QUESTIONS.length },
    ],
    reactionSummaries: NAMED_REACTIONS.map(toReactionSummary),
    reagentSummaries: REAGENTS.map(toReagentSummary),
  };

  for (const dir of [ROOT_DATA_DIR, WEB_PUBLIC_DATA_DIR]) {
    writeJson(dir, 'reactions.json', NAMED_REACTIONS);
    writeJson(dir, 'reagents.json', REAGENTS);
    writeJson(dir, 'mechanisms.json', MECHANISMS);
    writeJson(dir, 'conversions.json', CONVERSIONS);
    writeJson(dir, 'questions.json', PRACTICE_QUESTIONS);
    writeJson(dir, 'content-index.json', contentIndex);
    for (const r of NAMED_REACTIONS) {
      writeJson(dir, `reactions/${r.reactionId}.json`, r);
    }
    for (const rg of REAGENTS) {
      writeJson(dir, `reagents/${rg.reagentId}.json`, rg);
    }
  }

  console.log(
    `Generated static Fixed JSON database in ${ROOT_DATA_DIR} & ${WEB_PUBLIC_DATA_DIR}: ${NAMED_REACTIONS.length} reactions, ${REAGENTS.length} reagents, ${MECHANISMS.length} mechanisms, ${CONVERSIONS.length} conversions, ${PRACTICE_QUESTIONS.length} questions.`
  );
}

main();
