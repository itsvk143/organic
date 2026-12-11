import type {
  Conversion,
  ExamType,
  FlashcardItem,
  Mechanism,
  NamedReaction,
  PracticeQuestion,
  QuizAttempt,
  Reagent,
  SpacedRepetitionState,
} from '@organic/shared-types';

export interface SearchResultItem {
  id: string;
  type: 'reaction' | 'reagent' | 'mechanism' | 'conversion';
  title: string;
  subtitle: string;
  equationOrFormula: string;
  score: number;
  tags: string[];
}

function normalizeQuery(q: string): string {
  return q
    .toLowerCase()
    .replace(/what does | do\??|how to convert |convert | into | to /g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function scoreMatch(haystack: string, tokens: string[], rawQuery: string): number {
  const lower = haystack.toLowerCase();
  let score = 0;
  if (lower === rawQuery) score += 100;
  else if (lower.startsWith(rawQuery)) score += 60;
  else if (lower.includes(rawQuery)) score += 40;

  for (const token of tokens) {
    if (token.length < 2) continue;
    if (lower.includes(token)) {
      score += 15;
    }
  }
  return score;
}

export function searchChemistryData(
  query: string,
  data: {
    reactions: NamedReaction[];
    reagents: Reagent[];
    mechanisms: Mechanism[];
    conversions: Conversion[];
  },
  examFilter?: ExamType | 'ALL'
): SearchResultItem[] {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return [];

  const normalized = normalizeQuery(trimmed);
  const tokens = normalized.split(' ').filter((t) => t.length >= 2);
  const results: SearchResultItem[] = [];

  const matchesExam = (mapping: { neet: boolean; jeeMain: boolean; jeeAdvanced: boolean }) => {
    if (!examFilter || examFilter === 'ALL') return true;
    if (examFilter === 'NEET') return mapping.neet;
    if (examFilter === 'JEE_MAIN') return mapping.jeeMain;
    return mapping.jeeAdvanced;
  };

  for (const r of data.reactions) {
    if (!matchesExam(r.syllabusMapping)) continue;
    const text = [
      r.name,
      ...r.aliases,
      r.chapter,
      r.category,
      ...r.reactants,
      ...r.reagents,
      ...r.products,
      ...r.conditions,
      r.equation,
    ].join(' ');
    const score = scoreMatch(text, tokens, trimmed);
    if (score > 0) {
      results.push({
        id: r.reactionId,
        type: 'reaction',
        title: r.name,
        subtitle: `${r.category} • ${r.chapter}`,
        equationOrFormula: r.equation,
        score: score + (r.name.toLowerCase().includes(normalized) ? 30 : 0),
        tags: [r.difficulty, ...r.reagents.slice(0, 2)],
      });
    }
  }

  for (const rg of data.reagents) {
    if (!matchesExam(rg.syllabusMapping)) continue;
    const transformText = rg.transformations
      .map((t) => `${t.startingGroup} ${t.product} ${t.conditions}`)
      .join(' ');
    const text = [
      rg.name,
      rg.formula,
      rg.abbreviation,
      rg.category,
      ...rg.compatibleFunctionalGroups,
      transformText,
    ].join(' ');
    const score = scoreMatch(text, tokens, trimmed);
    if (score > 0) {
      results.push({
        id: rg.reagentId,
        type: 'reagent',
        title: `${rg.name} (${rg.abbreviation})`,
        subtitle: `${rg.category} • ${rg.redoxProperty}`,
        equationOrFormula: rg.formula,
        score: score + (rg.abbreviation.toLowerCase() === trimmed ? 50 : 0),
        tags: [rg.redoxProperty, ...rg.compatibleFunctionalGroups.slice(0, 2)],
      });
    }
  }

  for (const m of data.mechanisms) {
    if (!matchesExam(m.syllabusMapping)) continue;
    const text = `${m.name} ${m.category} ${m.summary} ${m.intermediates.join(' ')} ${m.finalProduct}`;
    const score = scoreMatch(text, tokens, trimmed);
    if (score > 0) {
      results.push({
        id: m.mechanismId,
        type: 'mechanism',
        title: m.name,
        subtitle: `${m.category} • ${m.intermediates.join(', ') || 'Concerted'}`,
        equationOrFormula: m.electronMovement,
        score,
        tags: [m.difficulty, m.category],
      });
    }
  }

  for (const c of data.conversions) {
    if (!matchesExam(c.syllabusMapping)) continue;
    const text = `${c.title} ${c.startingGroup} ${c.targetGroup} ${c.reagents.join(' ')} ${c.intermediates.join(' ')}`;
    const score = scoreMatch(text, tokens, trimmed);
    if (score > 0) {
      results.push({
        id: c.conversionId,
        type: 'conversion',
        title: `${c.startingGroup} → ${c.targetGroup}`,
        subtitle: c.title,
        equationOrFormula: c.reagents.join(' → '),
        score:
          score +
          (trimmed.includes(c.startingGroup.toLowerCase()) &&
          trimmed.includes(c.targetGroup.toLowerCase())
            ? 45
            : 0),
        tags: [c.difficulty, `${c.pathway.length} steps`],
      });
    }
  }

  return results.sort((a, b) => b.score - a.score).slice(0, 30);
}

export function calculateSm2NextReview(
  prev: SpacedRepetitionState | undefined,
  flashcardId: string,
  rating: 'know_it' | 'need_revision' | 'difficult',
  now: Date = new Date()
): SpacedRepetitionState {
  const quality = rating === 'know_it' ? 5 : rating === 'need_revision' ? 3 : 1;
  let easeFactor = prev?.easeFactor ?? 2.5;
  let repetitions = prev?.repetitions ?? 0;
  let intervalDays = prev?.intervalDays ?? 1;

  if (quality < 3) {
    repetitions = 0;
    intervalDays = 1;
  } else {
    if (repetitions === 0) intervalDays = 1;
    else if (repetitions === 1) intervalDays = 6;
    else intervalDays = Math.round(intervalDays * easeFactor);
    repetitions += 1;
  }

  easeFactor = Math.max(1.3, easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)));

  const nextDate = new Date(now.getTime() + intervalDays * 24 * 60 * 60 * 1000);

  return {
    flashcardId,
    rating,
    easeFactor: Number(easeFactor.toFixed(2)),
    intervalDays,
    repetitions,
    nextReviewAt: nextDate.toISOString(),
    lastReviewedAt: now.toISOString(),
  };
}

export function scoreQuizAttempt(
  attemptId: string,
  examFilter: ExamType | 'ALL',
  questions: PracticeQuestion[],
  answers: Array<{ questionId: string; selectedOption: number }>,
  negativeMarking: number,
  timeSpentSeconds: number
): QuizAttempt {
  const questionMap = new Map(questions.map((q) => [q.questionId, q]));
  let correctCount = 0;
  let incorrectCount = 0;
  let unansweredCount = 0;
  const weakTopicIds: string[] = [];

  for (const ans of answers) {
    const q = questionMap.get(ans.questionId);
    if (!q) continue;
    if (ans.selectedOption === -1) {
      unansweredCount += 1;
    } else if (ans.selectedOption === q.correctAnswer) {
      correctCount += 1;
    } else {
      incorrectCount += 1;
      weakTopicIds.push(q.reactionId || q.reagentId || q.topic);
    }
  }

  const maxScore = answers.length * 4;
  const score = correctCount * 4 - incorrectCount * negativeMarking;

  return {
    attemptId,
    date: new Date().toISOString(),
    examFilter,
    totalQuestions: answers.length,
    correctCount,
    incorrectCount,
    unansweredCount,
    negativeMarking,
    score,
    maxScore,
    timeSpentSeconds,
    weakTopicIds: Array.from(new Set(weakTopicIds)),
  };
}

export function buildFlashcardsFromData(
  reactions: NamedReaction[],
  reagents: Reagent[]
): FlashcardItem[] {
  const cards: FlashcardItem[] = [];

  for (const r of reactions) {
    cards.push({
      flashcardId: `fc-rxn-${r.reactionId}`,
      sourceType: 'reaction',
      sourceId: r.reactionId,
      frontPrompt: r.name,
      frontSubtitle: `${r.category} • ${r.reactants.join(' + ')}`,
      backReagent: r.reagents.join(', '),
      backConditions: r.conditions.join('; '),
      backProduct: r.products.join(', '),
      backEquation: r.equation,
      backKeyConcept: r.importantObservations[0] || r.mechanism.summary,
      chapter: r.chapter,
      examMapping: r.syllabusMapping,
    });
  }

  for (const rg of reagents) {
    const firstTransform = rg.transformations[0];
    cards.push({
      flashcardId: `fc-reg-${rg.reagentId}`,
      sourceType: 'reagent',
      sourceId: rg.reagentId,
      frontPrompt: `${rg.name} (${rg.abbreviation})`,
      frontSubtitle: `${rg.category} • ${rg.formula}`,
      backReagent: `${rg.formula} (${rg.redoxProperty})`,
      backConditions: rg.reactionConditions.join('; '),
      backProduct: firstTransform
        ? `${firstTransform.startingGroup} → ${firstTransform.product}`
        : rg.compatibleFunctionalGroups.join(', '),
      backEquation: firstTransform
        ? `${firstTransform.startingExample} → ${firstTransform.productExample}`
        : rg.mechanismSummary,
      backKeyConcept: rg.selectivity.chemoselectivity,
      chapter: 'Organic Compounds Containing Oxygen',
      examMapping: rg.syllabusMapping,
    });
  }

  return cards;
}

export function getReactionOfTheDay(reactions: NamedReaction[], date: Date = new Date()): NamedReaction | null {
  if (reactions.length === 0) return null;
  const daySeed = Math.floor(date.getTime() / (1000 * 60 * 60 * 24));
  return reactions[daySeed % reactions.length];
}

export interface ReagentComparison {
  id: string;
  title: string;
  reagentA: { name: string; points: string[] };
  reagentB: { name: string; points: string[] };
  examTip: string;
}

export const REAGENT_COMPARISONS: ReagentComparison[] = [
  {
    id: 'pcc-vs-kmno4',
    title: 'PCC vs Acidic/Alkaline KMnO4',
    reagentA: {
      name: 'PCC (Pyridinium Chlorochromate)',
      points: [
        'Mild, anhydrous oxidising agent (CH2Cl2 solvent)',
        '1° Alcohol → Aldehyde (stops at aldehyde, no over-oxidation)',
        '2° Alcohol → Ketone',
        '3° Alcohol → No reaction',
        'Does NOT cleave C=C double bonds',
      ],
    },
    reagentB: {
      name: 'KMnO4 / H+ or OH- (heat)',
      points: [
        'Strong oxidising agent in aqueous medium',
        '1° Alcohol → Carboxylic Acid',
        '2° Alcohol → Ketone',
        'Cleaves C=C double bonds (oxidative ozonolysis-like cleavage)',
        'Oxidises alkylbenzenes with α-H → Benzoic acid',
      ],
    },
    examTip: 'Always check whether water is present! Anhydrous PCC stops at aldehyde; aqueous KMnO4 or Jones reagent goes all the way to carboxylic acid.',
  },
  {
    id: 'lialh4-vs-nabh4',
    title: 'LiAlH4 vs NaBH4',
    reagentA: {
      name: 'LiAlH4 (Lithium Aluminium Hydride)',
      points: [
        'Very strong reducing agent; must use dry ether / THF (reacts violently with H2O/ROH)',
        'Reduces Aldehydes, Ketones, Carboxylic Acids, Esters, Acid Chlorides → Alcohols',
        'Reduces Amides & Nitriles → Amines',
        'Does NOT normally reduce isolated C=C or C≡C (except cinnamyl systems)',
      ],
    },
    reagentB: {
      name: 'NaBH4 (Sodium Borohydride)',
      points: [
        'Mild, chemoselective reducing agent; works in protic solvents (MeOH, EtOH, H2O)',
        'Reduces ONLY Aldehydes, Ketones, and Acid Chlorides',
        'Does NOT reduce Carboxylic Acids, Esters, Amides, or Nitriles',
        'Ideal for selective reduction of keto-esters',
      ],
    },
    examTip: 'In a molecule containing both a ketone and an ester, NaBH4 selectively reduces only the ketone while leaving the ester intact.',
  },
  {
    id: 'aq-koh-vs-alc-koh',
    title: 'Aqueous KOH vs Alcoholic KOH',
    reagentA: {
      name: 'Aqueous KOH (aq. KOH)',
      points: [
        'Promotes Nucleophilic Substitution (SN1 / SN2)',
        'Alkyl halide (R-X) → Alcohol (R-OH)',
        'OH- acts primarily as a nucleophile in polar protic water',
      ],
    },
    reagentB: {
      name: 'Alcoholic KOH (alc. KOH / Δ)',
      points: [
        'Promotes β-Elimination (Dehydrohalogenation, E2)',
        'Alkyl halide (R-CH2-CH2-X) → Alkene (R-CH=CH2)',
        'Alkoxide (RO-) + heat favours Zaitsev (more substituted) alkene',
      ],
    },
    examTip: 'NCERT favourite trap: aq. KOH gives substitution (alcohol), whereas alc. KOH with Δ gives elimination (alkene).',
  },
  {
    id: 'h2-ni-vs-na-nh3',
    title: 'H2 / Lindlar Catalyst vs Na / liq. NH3 (Birch)',
    reagentA: {
      name: 'H2 / Pd-BaSO4 (Lindlar Catalyst)',
      points: [
        'Syn-addition of H2 to internal alkyne',
        'Produces cis-Alkene (Z-alkene) stereoselectively',
        'Poisoned catalyst prevents over-reduction to alkane',
      ],
    },
    reagentB: {
      name: 'Na / liquid NH3 (Birch Reduction)',
      points: [
        'Anti-addition via radical anion intermediate',
        'Internal alkyne → trans-Alkene (E-alkene)',
        'Terminal alkynes form sodium acetylide instead of reduction',
      ],
    },
    examTip: 'Remember: Lindlar = cis-alkene; Na/liq. NH3 = trans-alkene. With terminal alkynes, Na/NH3 acts as a base!',
  },
  {
    id: 'ozonolysis-reductive-vs-oxidative',
    title: 'Reductive Ozonolysis vs Oxidative Ozonolysis',
    reagentA: {
      name: 'O3 followed by Zn / H2O or (CH3)2S',
      points: [
        'Reductive workup cleaves ozonide without further oxidation',
        'Terminal =CH2 → Formaldehyde (HCHO)',
        'Disubstituted =CHR → Aldehyde (RCHO)',
        'Trisubstituted =CR2 → Ketone (R2C=O)',
      ],
    },
    reagentB: {
      name: 'O3 followed by H2O2 (or KMnO4 / H+)',
      points: [
        'Oxidative workup oxidises any aldehyde formed into carboxylic acid',
        'Terminal =CH2 → CO2 + H2O',
        '=CHR → Carboxylic acid (RCOOH)',
        '=CR2 → Ketone (R2C=O, cannot be oxidised further)',
      ],
    },
    examTip: 'Check the second step after O3: Zn/H2O or Me2S gives aldehydes; H2O2 gives carboxylic acids (and CO2 from =CH2).',
  },
];

export const UNIFIED_COLORS = {
  primaryNavy: '#122957',
  primaryBlue: '#245BEA',
  pageBackground: '#F3F6FC',
  cardBackground: '#FFFFFF',
  primaryText: '#17233D',
  secondaryText: '#64748B',
  success: '#15956B',
  border: '#DCE3EC',
} as const;

export interface UnifiedModuleSpec {
  id: 'named_reactions' | 'reagent_handbook' | 'mechanisms' | 'conversion_explorer';
  title: string;
  description: string;
  webRoute: string;
  iconName: 'book' | 'beaker' | 'git-branch' | 'git-compare';
}

export const UNIFIED_MODULES: readonly UnifiedModuleSpec[] = [
  {
    id: 'named_reactions',
    title: 'Named Reactions',
    description:
      'NCERT, JEE Main, JEE Advanced and NEET named reactions with mechanisms, exceptions and solved examples.',
    webRoute: '/reactions',
    iconName: 'book',
  },
  {
    id: 'reagent_handbook',
    title: 'Reagent Handbook',
    description: '300 sequenced reagents with chemoselectivity and transformation matrices.',
    webRoute: '/reagents',
    iconName: 'beaker',
  },
  {
    id: 'mechanisms',
    title: 'Mechanisms',
    description: 'Organic reaction mechanisms with detailed stepwise explanations.',
    webRoute: '/mechanisms',
    iconName: 'git-branch',
  },
  {
    id: 'conversion_explorer',
    title: 'Conversion Explorer',
    description: 'Multi-step organic synthesis pathways across functional groups.',
    webRoute: '/conversions',
    iconName: 'git-compare',
  },
] as const;

export interface ParsedSingleArrowEquation {
  left: string;
  arrowLabel: string | null;
  right: string;
}

const SINGLE_ARROW_RE = /──(?:\(([^)]*)\))?──▶|─+▶|→|--->|-->|->|⇌/g;

/**
 * Splits a single-arrow chemical equation into left side, optional arrow label, and right side
 * so the reaction arrow can be rendered centered in the middle. Returns null for multi-step equations.
 */
export function splitEquationAtArrow(equation: string): ParsedSingleArrowEquation | null {
  const matches = Array.from(equation.matchAll(SINGLE_ARROW_RE));
  if (matches.length !== 1) return null;
  const match = matches[0];
  const idx = match.index ?? -1;
  if (idx < 0) return null;

  const left = equation.slice(0, idx).trim();
  const right = equation.slice(idx + match[0].length).trim();
  if (!left || !right) return null;

  const arrowLabel = match[1]?.trim() || null;
  return { left, arrowLabel, right };
}

export function calculateMasteredProgress(masteredCount: number, totalCards: number): number {
  if (totalCards <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((masteredCount / totalCards) * 100)));
}

export interface InfoCardPalette {
  background: string;
  heading: string;
  border: string;
  text: string;
}

export const REACTION_INFO_CARD_TOKENS: Record<
  'light' | 'dark',
  {
    reactants: InfoCardPalette;
    reagents: InfoCardPalette;
    conditions: InfoCardPalette;
    products: InfoCardPalette;
    observations: InfoCardPalette;
    stereochemistry: InfoCardPalette;
  }
> = {
  light: {
    reactants: {
      background: '#EFF6FF',
      heading: '#1D4ED8',
      border: '#BFDBFE',
      text: '#1E3A8A',
    },
    reagents: {
      background: '#FEF2F2',
      heading: '#DC2626',
      border: '#FECACA',
      text: '#B91C1C',
    },
    conditions: {
      background: '#F5F3FF',
      heading: '#7C3AED',
      border: '#DDD6FE',
      text: '#5B21B6',
    },
    products: {
      background: '#ECFDF5',
      heading: '#047857',
      border: '#A7F3D0',
      text: '#065F46',
    },
    observations: {
      background: '#FFFBEB',
      heading: '#B45309',
      border: '#FDE68A',
      text: '#78350F',
    },
    stereochemistry: {
      background: '#ECFDF5',
      heading: '#047857',
      border: '#A7F3D0',
      text: '#065F46',
    },
  },
  dark: {
    reactants: {
      background: '#172554',
      heading: '#93C5FD',
      border: '#1E40AF',
      text: '#DBEAFE',
    },
    reagents: {
      background: '#450A0A',
      heading: '#FCA5A5',
      border: '#991B1B',
      text: '#FECACA',
    },
    conditions: {
      background: '#2E1065',
      heading: '#C4B5FD',
      border: '#5B21B6',
      text: '#EDE9FE',
    },
    products: {
      background: '#064E3B',
      heading: '#6EE7B7',
      border: '#047857',
      text: '#D1FAE5',
    },
    observations: {
      background: '#451A03',
      heading: '#FCD34D',
      border: '#92400E',
      text: '#FEF3C7',
    },
    stereochemistry: {
      background: '#064E3B',
      heading: '#6EE7B7',
      border: '#047857',
      text: '#D1FAE5',
    },
  },
};
