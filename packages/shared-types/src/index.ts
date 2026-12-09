export type ExamType = 'NEET' | 'JEE_MAIN' | 'JEE_ADVANCED';

export type ExamTier = 'NCERT_CORE' | 'JEE_MAIN_ADV' | 'JEE_ADV_SPECIALIZED';

export type DifficultyLevel = 'Easy' | 'Moderate' | 'Difficult' | 'Advanced';

export type VerificationStatus = 'DRAFT' | 'UNDER_REVIEW' | 'VERIFIED' | 'ARCHIVED';

export type UserRole = 'student' | 'verifier' | 'admin';

export type LearningCategoryId =
  | 'named_reactions'
  | 'reagents'
  | 'mechanisms'
  | 'solved_examples'
  | 'conversions'
  | 'important_reactions'
  | 'practice_questions'
  | 'flashcards';

export type ChapterName =
  | 'General Organic Chemistry'
  | 'Hydrocarbons'
  | 'Organic Compounds Containing Halogens'
  | 'Organic Compounds Containing Oxygen'
  | 'Organic Compounds Containing Nitrogen'
  | 'Biomolecules'
  | 'Principles Related to Practical Chemistry';

export type ReactionCategory =
  | 'Carbonyl Chemistry'
  | 'Aromatic Chemistry'
  | 'Alcohols, Ethers and Phenols'
  | 'Carboxylic Acids and Derivatives'
  | 'Reduction Reactions'
  | 'Amines and Nitrogen Chemistry'
  | 'Hydrocarbons and Other Reactions'
  | 'Anti-Addition Reagents'
  | 'Syn-Addition Reagents';

export type ReagentCategory =
  | 'Oxidising Agents'
  | 'Reducing Agents'
  | 'Substitution Reagents'
  | 'Elimination Reagents'
  | 'Addition Reagents'
  | 'Hydrolysis Reagents'
  | 'Halogenation Reagents'
  | 'Dehydrating Agents'
  | 'Aromatic Substitution Reagents'
  | 'Organometallic Reagents'
  | 'Special Reagents';

export type FunctionalGroup =
  | 'Alkane'
  | 'Alkene'
  | 'Alkyne'
  | 'Haloalkane'
  | 'Alcohol'
  | 'Phenol'
  | 'Ether'
  | 'Aldehyde'
  | 'Ketone'
  | 'Carboxylic Acid'
  | 'Acid Chloride'
  | 'Ester'
  | 'Amide'
  | 'Amine'
  | 'Nitro Compound'
  | 'Nitrile'
  | 'Diazonium Salt'
  | 'Aromatic Compound';

export interface SyllabusMapping {
  neet: boolean;
  jeeMain: boolean;
  jeeAdvanced: boolean;
  isAdvancedEnrichment: boolean;
  ncertClass?: '11' | '12';
  ncertChapter?: string;
}

export interface ChemicalStructureNode {
  id: string;
  label: string;
  x: number;
  y: number;
  charge?: string;
  lonePairs?: number;
}

export interface ChemicalBond {
  from: string;
  to: string;
  order: 1 | 2 | 3 | 'aromatic' | 'dashed' | 'wedge';
}

export interface CurvedArrow {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  ctrlX?: number;
  ctrlY?: number;
  type: 'full' | 'fishhook';
}

export interface ChemicalDiagramSpec {
  title?: string;
  width: number;
  height: number;
  nodes: ChemicalStructureNode[];
  bonds: ChemicalBond[];
  curvedArrows?: CurvedArrow[];
  annotations?: Array<{ x: number; y: number; text: string; color?: string }>;
}

export interface SolvedExample {
  exampleId: string;
  title: string;
  question: string;
  reactant: string;
  reagent: string;
  conditions: string;
  expectedProduct: string;
  equation: string;
  stepByStepSolution: string[];
  explanation: string;
  relevantConcept: string;
  commonMistake: string;
  difficulty: DifficultyLevel;
  examType: ExamType;
}

export interface MechanismStep {
  stepNumber: number;
  title: string;
  description: string;
  electronMovement: string;
  intermediate?: string;
  diagram?: ChemicalDiagramSpec;
}

export interface ReactionMechanismDetail {
  summary: string;
  steps: MechanismStep[];
  electronMovement: string;
  intermediates: string[];
  rateDeterminingStep?: string;
  stereochemistry?: string;
}

export interface NamedReaction {
  reactionId: string;
  name: string;
  aliases: string[];
  chapter: ChapterName;
  category: ReactionCategory;
  reactants: string[];
  reagents: string[];
  catalysts: string[];
  conditions: string[];
  products: string[];
  equation: string;
  structures: {
    reactantDiagram?: ChemicalDiagramSpec;
    reactantDiagrams?: ChemicalDiagramSpec[];
    reagentDiagram?: ChemicalDiagramSpec;
    intermediateDiagram?: ChemicalDiagramSpec;
    productDiagram?: ChemicalDiagramSpec;
    productDiagrams?: ChemicalDiagramSpec[];
    schemeSvg?: string;
  };
  mechanism: ReactionMechanismDetail;
  examples: SolvedExample[];
  limitations: string[];
  exceptions: string[];
  importantObservations: string[];
  relatedReactions: string[];
  syllabusMapping: SyllabusMapping;
  difficulty: DifficultyLevel;
  isImportant: boolean;
  sourceReferences: string[];
  verificationStatus: VerificationStatus;
  verifiedBy?: string;
  lastVerifiedAt?: string;
  contentVersion: number;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ReagentTransformation {
  startingGroup: string;
  startingExample: string;
  product: string;
  productExample: string;
  conditions: string;
  exceptions?: string;
  notes?: string;
}

export interface Reagent {
  reagentId: string;
  name: string;
  formula: string;
  abbreviation: string;
  category: ReagentCategory;
  redoxProperty: 'Oxidising' | 'Reducing' | 'Neutral' | 'Acidic' | 'Basic' | 'Lewis Acid' | 'Nucleophilic' | 'Electrophilic';
  reactionType: string[];
  compatibleFunctionalGroups: string[];
  transformations: ReagentTransformation[];
  reactionConditions: string[];
  mechanismSummary: string;
  selectivity: {
    chemoselectivity: string;
    regioselectivity: string;
    stereoselectivity: string;
  };
  exceptions: string[];
  commonExamTraps: string[];
  examples: SolvedExample[];
  relatedReactions: string[];
  syllabusMapping: SyllabusMapping;
  difficulty: DifficultyLevel;
  examSequence?: number;
  examTier?: ExamTier;
  sourceReferences: string[];
  verificationStatus: VerificationStatus;
  verifiedBy?: string;
  lastVerifiedAt?: string;
  contentVersion: number;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Mechanism {
  mechanismId: string;
  name: string;
  category: string;
  summary: string;
  kinetics?: string;
  stereochemistry?: string;
  solventEffect?: string;
  rearrangementPossible: boolean;
  steps: MechanismStep[];
  electronMovement: string;
  intermediates: string[];
  finalProduct: string;
  examples: SolvedExample[];
  syllabusMapping: SyllabusMapping;
  difficulty: DifficultyLevel;
  examSequence?: number;
  examTier?: ExamTier;
  sourceReferences: string[];
  verificationStatus: VerificationStatus;
  contentVersion: number;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ConversionStep {
  stepNumber: number;
  from: string;
  to: string;
  reagent: string;
  conditions: string;
  equation: string;
  reactionName?: string;
  mechanismNote?: string;
}

export interface Conversion {
  conversionId: string;
  startingGroup: FunctionalGroup;
  targetGroup: FunctionalGroup;
  title: string;
  pathway: ConversionStep[];
  alternativePathways?: ConversionStep[][];
  intermediates: string[];
  reagents: string[];
  conditions: string[];
  limitations: string[];
  examples: SolvedExample[];
  syllabusMapping: SyllabusMapping;
  difficulty: DifficultyLevel;
  examSequence?: number;
  examTier?: ExamTier;
  sourceReferences: string[];
  verificationStatus: VerificationStatus;
  contentVersion: number;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export type QuestionType =
  | 'IDENTIFY_REAGENT'
  | 'PREDICT_PRODUCT'
  | 'IDENTIFY_REACTION_NAME'
  | 'COMPLETE_REACTION'
  | 'IDENTIFY_INCORRECT'
  | 'ARRANGE_STEPS'
  | 'MATCH_TRANSFORMATION'
  | 'MULTI_STEP_CONVERSION'
  | 'ASSERTION_REASON'
  | 'MECHANISM_BASED';

export interface PracticeQuestion {
  questionId: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  topic: string;
  chapter: ChapterName;
  reactionId?: string;
  reagentId?: string;
  difficulty: DifficultyLevel;
  examType: ExamType;
  questionType: QuestionType;
  sourceReference: string;
  verificationStatus: VerificationStatus;
  contentVersion: number;
  isPublished: boolean;
}

export interface FlashcardItem {
  flashcardId: string;
  sourceType: 'reaction' | 'reagent';
  sourceId: string;
  frontPrompt: string;
  frontSubtitle: string;
  backReagent: string;
  backConditions: string;
  backProduct: string;
  backEquation: string;
  backKeyConcept: string;
  chapter: ChapterName;
  examMapping: SyllabusMapping;
}

export interface SpacedRepetitionState {
  flashcardId: string;
  rating: 'know_it' | 'need_revision' | 'difficult';
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  nextReviewAt: string;
  lastReviewedAt: string;
}

export interface QuizAttempt {
  attemptId: string;
  date: string;
  examFilter: ExamType | 'ALL';
  totalQuestions: number;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  negativeMarking: number;
  score: number;
  maxScore: number;
  timeSpentSeconds: number;
  weakTopicIds: string[];
}

export interface UserProfile {
  firebaseUid: string;
  email: string;
  displayName: string;
  role: UserRole;
  preferredExam: ExamType;
  createdAt: string;
  lastLoginAt: string;
}

export interface UserProgress {
  firebaseUid: string;
  currentCategory: LearningCategoryId;
  currentCardByCategory: Record<LearningCategoryId, number>;
  completedTopics: string[];
  bookmarks: string[];
  revisionQueue: string[];
  quizHistory: QuizAttempt[];
  weakTopics: Record<string, number>;
  flashcardStates: Record<string, SpacedRepetitionState>;
  updatedAt: string;
}

export interface ContentVersionRecord {
  collection: 'reactions' | 'reagents' | 'mechanisms' | 'conversions' | 'questions';
  version: number;
  lastUpdatedAt: string;
  recordCount: number;
}

export interface ContentReport {
  reportId: string;
  targetType: 'reaction' | 'reagent' | 'mechanism' | 'conversion' | 'question';
  targetId: string;
  reportedByUid: string;
  reason: string;
  details: string;
  status: 'OPEN' | 'RESOLVED' | 'DISMISSED';
  createdAt: string;
  resolvedAt?: string;
}

export interface AuditLogEntry {
  auditId: string;
  actorUid: string;
  actorEmail: string;
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'VERIFY' | 'PUBLISH' | 'IMPORT';
  targetCollection: string;
  targetId: string;
  summary: string;
  timestamp: string;
}

export interface CategoryMeta {
  categoryId: LearningCategoryId;
  name: string;
  shortName: string;
  displayOrder: number;
  description: string;
  isActive: boolean;
}
