import { z } from 'zod';

export const ExamTypeSchema = z.enum(['NEET', 'JEE_MAIN', 'JEE_ADVANCED']);
export const DifficultyLevelSchema = z.enum(['Easy', 'Moderate', 'Difficult', 'Advanced']);
export const VerificationStatusSchema = z.enum(['DRAFT', 'UNDER_REVIEW', 'VERIFIED', 'ARCHIVED']);
export const ChapterNameSchema = z.enum([
  'General Organic Chemistry',
  'Hydrocarbons',
  'Organic Compounds Containing Halogens',
  'Organic Compounds Containing Oxygen',
  'Organic Compounds Containing Nitrogen',
  'Biomolecules',
  'Principles Related to Practical Chemistry',
]);

export const SyllabusMappingSchema = z.object({
  neet: z.boolean(),
  jeeMain: z.boolean(),
  jeeAdvanced: z.boolean(),
  isAdvancedEnrichment: z.boolean(),
  ncertClass: z.enum(['11', '12']).optional(),
  ncertChapter: z.string().optional(),
});

export const SolvedExampleSchema = z.object({
  exampleId: z.string().min(1),
  title: z.string().min(1),
  question: z.string().min(5),
  reactant: z.string().min(1),
  reagent: z.string().min(1),
  conditions: z.string().min(1),
  expectedProduct: z.string().min(1),
  equation: z.string().min(3),
  stepByStepSolution: z.array(z.string().min(1)).min(1),
  explanation: z.string().min(5),
  relevantConcept: z.string().min(1),
  commonMistake: z.string().min(1),
  difficulty: DifficultyLevelSchema,
  examType: ExamTypeSchema,
});

export const MechanismStepSchema = z.object({
  stepNumber: z.number().int().positive(),
  title: z.string().min(1),
  description: z.string().min(1),
  electronMovement: z.string().min(1),
  intermediate: z.string().optional(),
});

export const NamedReactionInputSchema = z.object({
  reactionId: z.string().min(2).regex(/^[a-z0-9-]+$/),
  name: z.string().min(2),
  aliases: z.array(z.string()).default([]),
  chapter: ChapterNameSchema,
  category: z.enum([
    'Carbonyl Chemistry',
    'Aromatic Chemistry',
    'Alcohols, Ethers and Phenols',
    'Carboxylic Acids and Derivatives',
    'Reduction Reactions',
    'Amines and Nitrogen Chemistry',
    'Hydrocarbons and Other Reactions',
    'Anti-Addition Reagents',
    'Syn-Addition Reagents',
  ]),
  reactants: z.array(z.string().min(1)).min(1),
  reagents: z.array(z.string().min(1)).min(1),
  catalysts: z.array(z.string()).default([]),
  conditions: z.array(z.string().min(1)).min(1),
  products: z.array(z.string().min(1)).min(1),
  equation: z.string().min(5),
  mechanism: z.object({
    summary: z.string().min(5),
    steps: z.array(MechanismStepSchema).min(1),
    electronMovement: z.string().min(3),
    intermediates: z.array(z.string()),
    rateDeterminingStep: z.string().optional(),
    stereochemistry: z.string().optional(),
  }),
  examples: z.array(SolvedExampleSchema).min(3, 'At least 3 verified solved examples are required'),
  limitations: z.array(z.string()).default([]),
  exceptions: z.array(z.string()).default([]),
  importantObservations: z.array(z.string()).default([]),
  relatedReactions: z.array(z.string()).default([]),
  syllabusMapping: SyllabusMappingSchema,
  difficulty: DifficultyLevelSchema,
  isImportant: z.boolean().default(true),
  sourceReferences: z.array(z.string().min(1)).min(1),
  verificationStatus: VerificationStatusSchema.default('DRAFT'),
  isPublished: z.boolean().default(false),
});

export const ReagentTransformationSchema = z.object({
  startingGroup: z.string().min(1),
  startingExample: z.string().min(1),
  product: z.string().min(1),
  productExample: z.string().min(1),
  conditions: z.string().min(1),
  exceptions: z.string().optional(),
  notes: z.string().optional(),
});

export const ReagentInputSchema = z.object({
  reagentId: z.string().min(2).regex(/^[a-z0-9-]+$/),
  name: z.string().min(2),
  formula: z.string().min(1),
  abbreviation: z.string().min(1),
  category: z.enum([
    'Oxidising Agents',
    'Reducing Agents',
    'Substitution Reagents',
    'Elimination Reagents',
    'Addition Reagents',
    'Hydrolysis Reagents',
    'Halogenation Reagents',
    'Dehydrating Agents',
    'Aromatic Substitution Reagents',
    'Organometallic Reagents',
    'Special Reagents',
  ]),
  redoxProperty: z.enum([
    'Oxidising',
    'Reducing',
    'Neutral',
    'Acidic',
    'Basic',
    'Lewis Acid',
    'Nucleophilic',
    'Electrophilic',
  ]),
  reactionType: z.array(z.string().min(1)).min(1),
  compatibleFunctionalGroups: z.array(z.string().min(1)).min(1),
  transformations: z.array(ReagentTransformationSchema).min(1),
  reactionConditions: z.array(z.string().min(1)).min(1),
  mechanismSummary: z.string().min(5),
  selectivity: z.object({
    chemoselectivity: z.string().min(1),
    regioselectivity: z.string().min(1),
    stereoselectivity: z.string().min(1),
  }),
  exceptions: z.array(z.string()).default([]),
  commonExamTraps: z.array(z.string()).default([]),
  examples: z.array(SolvedExampleSchema).min(3, 'At least 3 solved examples are required'),
  relatedReactions: z.array(z.string()).default([]),
  syllabusMapping: SyllabusMappingSchema,
  difficulty: DifficultyLevelSchema,
  examSequence: z.number().int().min(1).max(1000).optional(),
  examTier: z.enum(['NCERT_CORE', 'JEE_MAIN_ADV', 'JEE_ADV_SPECIALIZED']).optional(),
  sourceReferences: z.array(z.string().min(1)).min(1),
  verificationStatus: VerificationStatusSchema.default('DRAFT'),
  isPublished: z.boolean().default(false),
});

export const PracticeQuestionInputSchema = z.object({
  questionId: z.string().min(2).regex(/^[a-z0-9-]+$/),
  question: z.string().min(5),
  options: z.array(z.string().min(1)).length(4),
  correctAnswer: z.number().int().min(0).max(3),
  explanation: z.string().min(5),
  topic: z.string().min(1),
  chapter: ChapterNameSchema,
  reactionId: z.string().optional(),
  reagentId: z.string().optional(),
  difficulty: DifficultyLevelSchema,
  examType: ExamTypeSchema,
  questionType: z.enum([
    'IDENTIFY_REAGENT',
    'PREDICT_PRODUCT',
    'IDENTIFY_REACTION_NAME',
    'COMPLETE_REACTION',
    'IDENTIFY_INCORRECT',
    'ARRANGE_STEPS',
    'MATCH_TRANSFORMATION',
    'MULTI_STEP_CONVERSION',
    'ASSERTION_REASON',
    'MECHANISM_BASED',
  ]),
  sourceReference: z.string().min(1),
  verificationStatus: VerificationStatusSchema.default('DRAFT'),
  isPublished: z.boolean().default(false),
});

export const ConversionSearchSchema = z.object({
  startingGroup: z.string().min(1),
  targetGroup: z.string().min(1),
});

export const ProgressSyncSchema = z.object({
  currentCategory: z.enum([
    'named_reactions',
    'reagents',
    'mechanisms',
    'solved_examples',
    'conversions',
    'important_reactions',
    'practice_questions',
    'flashcards',
  ]),
  currentCardByCategory: z.record(z.string(), z.number().int().min(0)),
  completedTopics: z.array(z.string()),
  bookmarks: z.array(z.string()),
  revisionQueue: z.array(z.string()).optional().default([]),
  weakTopics: z.record(z.string(), z.number()).optional().default({}),
  updatedAt: z.string(),
});

export const BookmarksSyncSchema = z.object({
  bookmarks: z.array(z.string()),
});

export const QuizSubmitSchema = z.object({
  attemptId: z.string().min(1),
  examFilter: z.union([ExamTypeSchema, z.literal('ALL')]),
  answers: z.array(
    z.object({
      questionId: z.string().min(1),
      selectedOption: z.number().int().min(-1).max(3),
    })
  ),
  negativeMarking: z.number().min(0).max(2).default(1),
  timeSpentSeconds: z.number().int().min(0),
});

export const VerifyContentSchema = z.object({
  targetCollection: z.enum(['reactions', 'reagents', 'mechanisms', 'conversions', 'questions']),
  targetId: z.string().min(1),
  verificationStatus: VerificationStatusSchema,
  isPublished: z.boolean(),
  notes: z.string().optional(),
});

export const ContentReportSchema = z.object({
  targetType: z.enum(['reaction', 'reagent', 'mechanism', 'conversion', 'question']),
  targetId: z.string().min(1),
  reason: z.string().min(3),
  details: z.string().min(5),
});
