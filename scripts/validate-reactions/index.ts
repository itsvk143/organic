import {
  CONVERSIONS,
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

function assertUniqueIds(items: Array<{ id: string }>, label: string) {
  const seen = new Set<string>();
  for (const item of items) {
    if (seen.has(item.id)) {
      throw new Error(`Duplicate ${label} ID detected: ${item.id}`);
    }
    seen.add(item.id);
  }
}

function main() {
  console.log('Validating Organic Chemistry dataset...');

  assertUniqueIds(
    NAMED_REACTIONS.map((r) => ({ id: r.reactionId })),
    'NamedReaction'
  );
  assertUniqueIds(
    REAGENTS.map((r) => ({ id: r.reagentId })),
    'Reagent'
  );
  assertUniqueIds(
    MECHANISMS.map((m) => ({ id: m.mechanismId })),
    'Mechanism'
  );
  assertUniqueIds(
    CONVERSIONS.map((c) => ({ id: c.conversionId })),
    'Conversion'
  );
  assertUniqueIds(
    PRACTICE_QUESTIONS.map((q) => ({ id: q.questionId })),
    'PracticeQuestion'
  );

  for (const r of NAMED_REACTIONS) {
    const res = NamedReactionInputSchema.safeParse(r);
    if (!res.success) {
      throw new Error(`Reaction ${r.reactionId} failed schema validation: ${res.error.message}`);
    }
  }

  for (const rg of REAGENTS) {
    const res = ReagentInputSchema.safeParse(rg);
    if (!res.success) {
      throw new Error(`Reagent ${rg.reagentId} failed schema validation: ${res.error.message}`);
    }
  }

  for (const q of PRACTICE_QUESTIONS) {
    const res = PracticeQuestionInputSchema.safeParse(q);
    if (!res.success) {
      throw new Error(`Question ${q.questionId} failed schema validation: ${res.error.message}`);
    }
  }

  console.log(
    `Validation PASSED: ${NAMED_REACTIONS.length} reactions, ${REAGENTS.length} reagents, ${MECHANISMS.length} mechanisms, ${CONVERSIONS.length} conversions, ${PRACTICE_QUESTIONS.length} questions.`
  );
}

main();
