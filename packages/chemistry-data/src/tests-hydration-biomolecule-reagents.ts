import type {
  DifficultyLevel,
  ExamType,
  Reagent,
  ReagentCategory,
  ReagentTransformation,
  SolvedExample,
  SyllabusMapping,
} from '@organic/shared-types';

const NOW = '2026-12-08T00:00:00.000Z';

interface SeedSpec {
  reagentId: string;
  name: string;
  formula: string;
  abbreviation: string;
  category: ReagentCategory;
  redoxProperty: Reagent['redoxProperty'];
  reactionType: string[];
  compatibleFunctionalGroups: string[];
  transformations: Array<{ substrate: string; product: string; condition: string }>;
  reactionConditions: string[];
  mechanismSummary: string;
  chemoselectivity: string;
  regioselectivity: string;
  stereoselectivity: string;
  exceptions: string[];
  commonExamTraps: string[];
  examples: Array<{
    title: string;
    question: string;
    reactant: string;
    conditions: string;
    expectedProduct: string;
    equation: string;
    steps: string[];
    explanation: string;
    concept: string;
    mistake: string;
    difficulty: DifficultyLevel;
    examType: ExamType;
  }>;
  ncertClass?: '11' | '12';
  ncertChapter?: string;
  isAdvanced?: boolean;
  difficulty: DifficultyLevel;
  sourceReferences: string[];
}

function buildReagent(spec: SeedSpec): Reagent {
  const examples: SolvedExample[] = spec.examples.map((ex, i) => ({
    exampleId: `${spec.reagentId}-ex-${i + 1}`,
    title: ex.title,
    question: ex.question,
    reactant: ex.reactant,
    reagent: spec.abbreviation,
    conditions: ex.conditions,
    expectedProduct: ex.expectedProduct,
    equation: ex.equation,
    stepByStepSolution: ex.steps,
    explanation: ex.explanation,
    relevantConcept: ex.concept,
    commonMistake: ex.mistake,
    difficulty: ex.difficulty,
    examType: ex.examType,
  }));

  const transformations: ReagentTransformation[] = spec.transformations.map((t) => ({
    startingGroup: t.substrate,
    startingExample: t.substrate,
    product: t.product,
    productExample: t.product,
    conditions: t.condition,
  }));

  const syllabusMapping: SyllabusMapping = {
    neet: !spec.isAdvanced,
    jeeMain: true,
    jeeAdvanced: true,
    isAdvancedEnrichment: Boolean(spec.isAdvanced),
    ncertClass: spec.ncertClass ?? '12',
    ncertChapter: spec.ncertChapter ?? 'Biomolecules',
  };

  return {
    reagentId: spec.reagentId,
    name: spec.name,
    formula: spec.formula,
    abbreviation: spec.abbreviation,
    category: spec.category,
    redoxProperty: spec.redoxProperty,
    reactionType: spec.reactionType,
    compatibleFunctionalGroups: spec.compatibleFunctionalGroups,
    transformations,
    reactionConditions: spec.reactionConditions,
    mechanismSummary: spec.mechanismSummary,
    selectivity: {
      chemoselectivity: spec.chemoselectivity,
      regioselectivity: spec.regioselectivity,
      stereoselectivity: spec.stereoselectivity,
    },
    exceptions: spec.exceptions,
    commonExamTraps: spec.commonExamTraps,
    examples,
    relatedReactions: [],
    syllabusMapping,
    difficulty: spec.difficulty,
    sourceReferences: spec.sourceReferences,
    verificationStatus: 'VERIFIED',
    verifiedBy: 'curriculum-team',
    lastVerifiedAt: NOW,
    contentVersion: 1,
    isPublished: true,
    createdAt: NOW,
    updatedAt: NOW,
  };
}

function makeQuickExamples(
  abbr: string,
  ex1: [string, string, string, string, DifficultyLevel, ExamType],
  ex2: [string, string, string, string, DifficultyLevel, ExamType],
  ex3: [string, string, string, string, DifficultyLevel, ExamType]
): SeedSpec['examples'] {
  return [ex1, ex2, ex3].map(([title, reactant, expectedProduct, explanation, difficulty, examType]) => ({
    title,
    question: `Predict the outcome when ${reactant} is treated with ${abbr}.`,
    reactant,
    conditions: abbr,
    expectedProduct,
    equation: `${reactant} --(${abbr})--> ${expectedProduct}`,
    steps: [`Treat ${reactant} with ${abbr}.`, `Observe ${expectedProduct}.`],
    explanation,
    concept: title,
    mistake: `Misidentifying product or test observation for ${abbr}.`,
    difficulty,
    examType,
  }));
}

export const EXTRA_TESTS_HYDRATION_BIOMOLECULE_REAGENTS: Reagent[] = [
  // 266. HgSO4 / dil. H2SO4 (Kucherov Reaction)
  buildReagent({
    reagentId: 'kucherov-hgso4-h2so4',
    name: 'Mercuric Sulfate + Dilute H2SO4 (Kucherov)',
    formula: 'HgSO4 / dil. H2SO4',
    abbreviation: 'HgSO4 / H2SO4',
    category: 'Addition Reagents',
    redoxProperty: 'Acidic',
    reactionType: ['Kucherov Alkyne Hydration', 'Markovnikov Addition'],
    compatibleFunctionalGroups: ['Alkyne'],
    transformations: [
      { substrate: 'Acetylene (HC≡CH)', product: 'Acetaldehyde (CH3CHO)', condition: 'HgSO4 / dil. H2SO4, 333 K' },
      { substrate: 'Propyne (CH3C≡CH)', product: 'Acetone (CH3COCH3)', condition: 'HgSO4 / dil. H2SO4, 333 K' },
    ],
    reactionConditions: ['1% HgSO4 in 20–40% H2SO4', '333 K (60 °C)'],
    mechanismSummary: 'Hg2+ coordinates to the alkyne π-bond to form a cyclic mercurinium ion; Markovnikov H2O attack and proto-demercuration give an enol, which rapidly tautomerizes to an aldehyde (from acetylene) or ketone (all other terminal/symmetrical alkynes).',
    chemoselectivity: 'Hydrates alkynes selectively in the presence of unactivated alkenes? No, alkenes also hydrate in H2SO4, but Hg2+ is specifically required for sluggish alkynes.',
    regioselectivity: 'Markovnikov addition (-OH goes to more substituted sp carbon); acetylene is the ONLY alkyne that gives an aldehyde!',
    stereoselectivity: 'Tautomerization gives achiral carbonyls.',
    exceptions: ['Unsymmetrical internal alkynes (e.g. pent-2-yne) give a mixture of two ketones unless a phenyl/EWG directs regioselectivity.'],
    commonExamTraps: ['Thinking propyne + HgSO4/H2SO4 gives propanal—ONLY acetylene gives an aldehyde; propyne gives acetone!'],
    examples: makeQuickExamples(
      'HgSO4 / dil. H2SO4',
      ['Acetylene to Acetaldehyde', 'HC≡CH', 'CH3CHO', 'Vinyl alcohol tautomerizes to ethanal.', 'Easy', 'NEET'],
      ['Propyne to Acetone', 'CH3C≡CH', 'CH3COCH3', 'Markovnikov hydration puts =O at C-2.', 'Easy', 'NEET'],
      ['Phenylacetylene Hydration', 'PhC≡CH', 'Acetophenone (PhCOCH3)', 'Benzylic stabilization directs -OH to C-1.', 'Moderate', 'JEE_MAIN']
    ),
    ncertClass: '11',
    ncertChapter: 'Hydrocarbons',
    difficulty: 'Easy',
    sourceReferences: ['NCERT Class 11 & 12 Chemistry'],
  }),

  // 267. Hg(OAc)2 / H2O then NaBH4 (Oxymercuration-Demercuration)
  buildReagent({
    reagentId: 'oxymercuration-hgoac2-nabh4',
    name: 'Oxymercuration–Demercuration Reagent',
    formula: '1. Hg(OAc)2 / H2O, 2. NaBH4 / OH-',
    abbreviation: 'Hg(OAc)2, H2O / NaBH4',
    category: 'Addition Reagents',
    redoxProperty: 'Electrophilic',
    reactionType: ['Oxymercuration-Demercuration', 'Markovnikov Hydration'],
    compatibleFunctionalGroups: ['Alkene'],
    transformations: [
      { substrate: '3,3-Dimethylbut-1-ene', product: '3,3-Dimethylbutan-2-ol (NO rearrangement!)', condition: '1. Hg(OAc)2/H2O-THF, 2. NaBH4/NaOH' },
      { substrate: 'Propene', product: 'Propan-2-ol', condition: '1. Hg(OAc)2/H2O, 2. NaBH4' },
    ],
    reactionConditions: ['1. Hg(OAc)2 in THF/H2O, 25 °C', '2. NaBH4 in aq. NaOH'],
    mechanismSummary: 'Electrophilic Hg(OAc)+ forms a bridged cyclic mercurinium ion that prevents carbocation rearrangement; H2O attacks the more substituted carbon (anti-addition), and NaBH4 replaces C–HgOAc with C–H.',
    chemoselectivity: 'Avoids acid-catalyzed skeletal rearrangements completely.',
    regioselectivity: 'Strictly Markovnikov (-OH at more substituted carbon) without rearrangement.',
    stereoselectivity: 'Oxymercuration is anti, but radical NaBH4 demercuration scrambles stereochemistry at the C–Hg carbon.',
    exceptions: ['None for standard alkenes; strained cyclopropanes can also undergo ring-opening oxymercuration.'],
    commonExamTraps: ['Predicting a rearranged alcohol from 3,3-dimethylbut-1-ene—oxymercuration NEVER rearranges!'],
    examples: makeQuickExamples(
      'Hg(OAc)2, H2O / NaBH4',
      ['No Rearrangement Hydration', '3,3-Dimethylbut-1-ene', '3,3-Dimethylbutan-2-ol', 'Bridged mercurinium ion prevents 1,2-methyl shift.', 'Easy', 'JEE_MAIN'],
      ['1-Methylcyclopentene Hydration', '1-Methylcyclopentene', '1-Methylcyclopentanol', 'Markovnikov hydration to 3° alcohol.', 'Easy', 'NEET'],
      ['Isotopic Labeling with NaBD4', 'Propene + 1. Hg(OAc)2/H2O, 2. NaBD4', '1-Deuteriopropan-2-ol', 'D from NaBD4 replaces -HgOAc at C-1.', 'Moderate', 'JEE_ADVANCED']
    ),
    ncertClass: '12',
    ncertChapter: 'Alcohols, Phenols and Ethers',
    difficulty: 'Easy',
    sourceReferences: ['Morrison & Boyd', 'Clayden Organic Chemistry'],
  }),

  // 268. Hg(OAc)2 / ROH then NaBH4 (Alkoxymercuration-Demercuration)
  buildReagent({
    reagentId: 'alkoxymercuration-hgoac2-roh',
    name: 'Alkoxymercuration–Demercuration Reagent',
    formula: '1. Hg(OAc)2 / ROH, 2. NaBH4',
    abbreviation: 'Hg(OAc)2, ROH / NaBH4',
    category: 'Addition Reagents',
    redoxProperty: 'Electrophilic',
    reactionType: ['Alkoxymercuration-Demercuration', 'Ether Synthesis'],
    compatibleFunctionalGroups: ['Alkene', 'Alcohol'],
    transformations: [
      { substrate: 'Alkene + ROH', product: 'Markovnikov ether (no rearrangement)', condition: '1. Hg(OAc)2 / ROH, 2. NaBH4 / NaOH' },
      { substrate: 'γ/δ-Hydroxyalkene', product: 'Cyclic ether (THF / THP)', condition: '1. Hg(OAc)2 / THF, 2. NaBH4' },
    ],
    reactionConditions: ['1. Hg(OAc)2 (or Hg(OTFA)2) in ROH', '2. NaBH4 / NaOH'],
    mechanismSummary: 'Alcohol (ROH) acts as the nucleophile in place of H2O to open the bridged mercurinium ion at the more substituted carbon, followed by NaBH4 demercuration to give Markovnikov ethers without carbocation rearrangement.',
    chemoselectivity: 'Prepares hindered 2°/3° alkyl ethers that fail via SN2 Williamson synthesis.',
    regioselectivity: 'Strictly Markovnikov (-OR at more substituted carbon).',
    stereoselectivity: 'Anti-alkoxymercuration followed by radical demercuration.',
    exceptions: ['Very bulky t-BuOH reacts slowly; Hg(OCOCF3)2 is used for hindered alcohols.'],
    commonExamTraps: ['Using Williamson synthesis to make tert-butyl methyl ether from t-BuBr + MeONa (gives E2!) instead of alkoxymercuration of isobutylene + MeOH.'],
    examples: makeQuickExamples(
      'Hg(OAc)2, ROH / NaBH4',
      ['MTBE Synthesis without E2', '2-Methylpropene + CH3OH', 'tert-Butyl methyl ether (MTBE)', 'Avoids E2 elimination of Williamson synthesis.', 'Moderate', 'JEE_MAIN'],
      ['Styrene + Ethanol', 'PhCH=CH2 + EtOH', '1-Ethoxy-1-phenylethane', 'Markovnikov addition to benzylic carbon.', 'Moderate', 'JEE_MAIN'],
      ['Intramolecular Etherification', 'Pent-4-en-1-ol', '2-Methyltetrahydrofuran', '5-exo cyclization onto mercurinium ion.', 'Difficult', 'JEE_ADVANCED']
    ),
    ncertClass: '12',
    ncertChapter: 'Alcohols, Phenols and Ethers',
    difficulty: 'Moderate',
    sourceReferences: ['Clayden Organic Chemistry'],
  }),

  // 269. BH3·THF then H2O2 / OH- (Hydroboration-Oxidation)
  buildReagent({
    reagentId: 'hydroboration-bh3-h2o2',
    name: 'Hydroboration–Oxidation System',
    formula: '1. BH3·THF, 2. H2O2 / NaOH',
    abbreviation: 'BH3·THF / H2O2, OH-',
    category: 'Addition Reagents',
    redoxProperty: 'Reducing',
    reactionType: ['Hydroboration-Oxidation', 'Anti-Markovnikov Syn-Hydration'],
    compatibleFunctionalGroups: ['Alkene', 'Alkyne'],
    transformations: [
      { substrate: 'Propene', product: 'Propan-1-ol (anti-Markovnikov)', condition: '1. BH3·THF, 2. H2O2 / OH-' },
      { substrate: '1-Methylcyclopentene', product: 'trans-2-Methylcyclopentan-1-ol (syn-addition of H & OH)', condition: '1. BH3·THF, 2. H2O2 / OH-' },
    ],
    reactionConditions: ['1. BH3·THF, 0–25 °C', '2. 30% H2O2 / aq. NaOH'],
    mechanismSummary: 'Concerted 4-centered syn-addition of B–H across C=C places boron at the less sterically hindered carbon (anti-Markovnikov, no carbocation rearrangement); H2O2/OH- oxidizes C–B to C–OH with 100% RETENTION of configuration.',
    chemoselectivity: 'Clean anti-Markovnikov hydration without rearrangement.',
    regioselectivity: 'Anti-Markovnikov (-OH at less substituted carbon).',
    stereoselectivity: '100% net SYN-addition of H and OH across the double bond.',
    exceptions: ['Terminal alkynes with BH3·THF alone can dihydroborate; use bulky R2BH (Sia2BH or 9-BBN) for clean conversion to aldehydes.'],
    commonExamTraps: ['Drawing cis-2-methylcyclopentanol from 1-methylcyclopentene—syn-addition of H and OH puts H and CH3 cis, so -OH and CH3 are TRANS!'],
    examples: makeQuickExamples(
      'BH3·THF / H2O2, OH-',
      ['Propene to Propan-1-ol', 'CH3CH=CH2', 'CH3CH2CH2OH', 'Classic NCERT anti-Markovnikov hydration.', 'Easy', 'NEET'],
      ['Syn-Stereospecificity', '1-Methylcyclohexene', 'trans-2-Methylcyclohexanol', 'H and OH add to the same face, placing OH trans to Me.', 'Moderate', 'JEE_MAIN'],
      ['No Rearrangement', '3,3-Dimethylbut-1-ene', '3,3-Dimethylbutan-1-ol', 'Concerted mechanism avoids carbocation shifts.', 'Easy', 'JEE_MAIN']
    ),
    ncertClass: '12',
    ncertChapter: 'Alcohols, Phenols and Ethers',
    difficulty: 'Easy',
    sourceReferences: ['NCERT Class 12 Chemistry'],
  }),

  // 270. 2,4-DNP (Brady's Reagent)
  buildReagent({
    reagentId: 'brady-2-4-dnp',
    name: "2,4-Dinitrophenylhydrazine (Brady's Reagent)",
    formula: '2,4-(NO2)2C6H3NHNH2',
    abbreviation: '2,4-DNP',
    category: 'Special Reagents',
    redoxProperty: 'Nucleophilic',
    reactionType: ['Carbonyl Identification Test', 'Hydrazone Formation'],
    compatibleFunctionalGroups: ['Aldehyde', 'Ketone'],
    transformations: [
      { substrate: 'Aldehyde / Ketone', product: '2,4-Dinitrophenylhydrazone (yellow/orange/red ppt)', condition: '2,4-DNP, MeOH / trace H2SO4' },
      { substrate: 'Ester / Carboxylic acid / Glucose', product: 'No immediate 2,4-DNP precipitate', condition: '2,4-DNP, RT' },
    ],
    reactionConditions: ['2,4-DNP in MeOH/H2SO4', 'Room temperature'],
    mechanismSummary: 'Weakly acidic nucleophilic addition-elimination at C=O forms a brightly colored crystalline 2,4-dinitrophenylhydrazone precipitate (yellow for unconjugated, orange/red for conjugated carbonyls).',
    chemoselectivity: 'Positive for aldehydes and ketones; NEGATIVE for carboxylic acids, esters, amides, and alcohols.',
    regioselectivity: 'Condenses at C=O.',
    stereoselectivity: 'Forms E/Z hydrazones.',
    exceptions: ['Glucose (cyclic hemiacetal, very low free -CHO) fails or reacts very slowly with 2,4-DNP!'],
    commonExamTraps: ['Thinking glucose gives a positive 2,4-DNP test—glucose does NOT give 2,4-DNP or Schiff’s test due to its cyclic hemiacetal structure!'],
    examples: makeQuickExamples(
      '2,4-DNP',
      ['Aldehyde/Ketone Identification', 'Acetone', 'Orange-yellow 2,4-DNP hydrazone ppt', 'Confirms presence of C=O (aldehyde or ketone).', 'Easy', 'NEET'],
      ['Ester Differentiation', 'Ethyl acetate', 'No precipitate', 'Esters do not form 2,4-DNP hydrazones.', 'Easy', 'NEET'],
      ['Glucose Negative Test', 'D-Glucose', 'No immediate 2,4-DNP ppt', 'Cyclic hemiacetal masks the aldehyde group.', 'Moderate', 'JEE_MAIN']
    ),
    ncertClass: '12',
    ncertChapter: 'Aldehydes, Ketones and Carboxylic Acids',
    difficulty: 'Easy',
    sourceReferences: ['NCERT Class 12 Chemistry'],
  }),

  // 271. NaHSO3 (sat. aq.)
  buildReagent({
    reagentId: 'nahso3-bisulfite',
    name: 'Saturated Sodium Bisulfite',
    formula: 'NaHSO3 (sat. aq.)',
    abbreviation: 'Sat. NaHSO3',
    category: 'Addition Reagents',
    redoxProperty: 'Nucleophilic',
    reactionType: ['Bisulfite Adduct Formation', 'Carbonyl Purification'],
    compatibleFunctionalGroups: ['Aldehyde', 'Methyl Ketone', 'Cyclic Ketone'],
    transformations: [
      { substrate: 'Aldehyde / Methyl ketone', product: 'White crystalline bisulfite adduct (RCH(OH)SO3Na)', condition: 'Sat. aq. NaHSO3, RT' },
      { substrate: 'Bisulfite adduct', product: 'Pure regenerated aldehyde/ketone', condition: 'Dil. HCl or Na2CO3' },
    ],
    reactionConditions: ['Saturated aqueous NaHSO3', 'Room temperature'],
    mechanismSummary: 'Reversible nucleophilic addition of sulfite/bisulfite (via S-attack!) to sterically unhindered carbonyls forms a water-insoluble crystalline salt, used to separate and purify aldehydes/methyl ketones from non-carbonyls or hindered ketones.',
    chemoselectivity: 'Positive for ALL aldehydes, aliphatic methyl ketones (RCOCH3), and cyclic ketones (cyclohexanone); NEGATIVE for bulky ketones (PhCOCH3, Ph2CO, Et2CO).',
    regioselectivity: 'Sulfur atom (not oxygen) bonds to the carbonyl carbon.',
    stereoselectivity: 'Racemic adduct.',
    exceptions: ['Acetophenone (PhCOCH3) and benzophenone (Ph2CO) are too hindered/conjugated to form bisulfite adducts!'],
    commonExamTraps: ['Thinking acetophenone (PhCOCH3) gives a bisulfite adduct just because it is a methyl ketone—PhCOCH3 FAILS the NaHSO3 test!'],
    examples: makeQuickExamples(
      'Sat. NaHSO3',
      ['Aldehyde Purification', 'Benzaldehyde', 'White crystalline PhCH(OH)SO3Na', 'Regenerated cleanly with dil. HCl or Na2CO3.', 'Easy', 'NEET'],
      ['Acetophenone Exception', 'Acetophenone (PhCOCH3)', 'No crystalline adduct', 'Steric/electronic deactivation prevents bisulfite addition.', 'Moderate', 'JEE_MAIN'],
      ['Pentan-2-one vs Pentan-3-one', 'Pentan-2-one vs Pentan-3-one', 'Pentan-2-one forms ppt; Pentan-3-one does not', 'Distinguishes methyl ketones from ethyl ketones.', 'Moderate', 'JEE_MAIN']
    ),
    ncertClass: '12',
    ncertChapter: 'Aldehydes, Ketones and Carboxylic Acids',
    difficulty: 'Easy',
    sourceReferences: ['NCERT Class 12 Chemistry'],
  }),

  // 272. Schiff's Reagent
  buildReagent({
    reagentId: 'schiffs-reagent',
    name: "Schiff's Reagent",
    formula: 'Rosaniline·HCl + SO2 (H2SO3)',
    abbreviation: "Schiff's Reagent",
    category: 'Special Reagents',
    redoxProperty: 'Neutral',
    reactionType: ['Aldehyde Identification Test'],
    compatibleFunctionalGroups: ['Aldehyde'],
    transformations: [
      { substrate: 'Aldehyde (RCHO / ArCHO)', product: 'Pink/Magenta restoration', condition: "Schiff's reagent, cold/RT" },
      { substrate: 'Ketone / Glucose', product: 'No pink color (negative)', condition: "Schiff's reagent, RT" },
    ],
    reactionConditions: ['Cold/Room temperature (do not heat!)'],
    mechanismSummary: 'Magenta rosaniline hydrochloride dye decolorized by SO2 reacts with free aldehyde groups to restore the conjugated quinonoid pink/magenta chromophore.',
    chemoselectivity: 'Positive for aliphatic and aromatic aldehydes; NEGATIVE for ketones and D-glucose (cyclic hemiacetal).',
    regioselectivity: 'Reacts with free -CHO.',
    stereoselectivity: 'N/A.',
    exceptions: ['Heating Schiff’s reagent drives off SO2 and turns it pink falsely even without an aldehyde!'],
    commonExamTraps: ['Thinking D-glucose gives a positive Schiff’s test—it does NOT!'],
    examples: makeQuickExamples(
      "Schiff's Reagent",
      ['Acetaldehyde vs Acetone', 'CH3CHO vs CH3COCH3', 'CH3CHO restores pink color; Acetone stays colorless', 'Distinguishes aldehydes from ketones.', 'Easy', 'NEET'],
      ['D-Glucose Negative Test', 'D-Glucose', 'No magenta color', 'Cyclic hemiacetal lacks sufficient free -CHO.', 'Easy', 'NEET'],
      ['Benzaldehyde Test', 'PhCHO', 'Pink/magenta color', 'Aromatic aldehydes also test positive.', 'Easy', 'NEET']
    ),
    ncertClass: '12',
    ncertChapter: 'Aldehydes, Ketones and Carboxylic Acids',
    difficulty: 'Easy',
    sourceReferences: ['NCERT Class 12 Chemistry'],
  }),

  // 273. AgNO3 + NH4OH (on Alkynes)
  buildReagent({
    reagentId: 'agno3-nh4oh-alkyne',
    name: 'Ammoniacal Silver Nitrate (Terminal Alkyne Test)',
    formula: 'AgNO3 + NH4OH',
    abbreviation: 'AgNO3 / NH4OH (Alkynes)',
    category: 'Special Reagents',
    redoxProperty: 'Basic',
    reactionType: ['Terminal Alkyne Identification', 'Silver Acetylide Precipitation'],
    compatibleFunctionalGroups: ['Terminal Alkyne'],
    transformations: [
      { substrate: 'Terminal alkyne (RC≡CH)', product: 'White ppt of silver acetylide (RC≡CAg↓)', condition: 'AgNO3 + NH4OH, RT' },
      { substrate: 'Internal alkyne (RC≡CR\')', product: 'No precipitate', condition: 'AgNO3 + NH4OH, RT' },
    ],
    reactionConditions: ['Aqueous [Ag(NH3)2]+OH-', 'Room temperature'],
    mechanismSummary: 'Weak base NH3 deprotonates the acidic terminal sp C–H (pKa ≈ 25), precipitating insoluble white silver acetylide (RC≡CAg); internal alkynes lack an sp C–H and do not react.',
    chemoselectivity: 'Distinguishes terminal alkynes (but-1-yne) from internal alkynes (but-2-yne) and alkenes.',
    regioselectivity: 'Replaces terminal sp C-H with Ag.',
    stereoselectivity: 'N/A.',
    exceptions: ['Dry silver acetylide (Ag2C2) is shock-sensitive; regenerate alkyne with dilute HNO3/KCN.'],
    commonExamTraps: ['Confusing Tollens’ silver mirror (reduction of Ag+ -> Ag0 by aldehydes) with white silver acetylide precipitate (acid-base salt formation with terminal alkynes)!'],
    examples: makeQuickExamples(
      'AgNO3 / NH4OH',
      ['But-1-yne vs But-2-yne', 'But-1-yne vs But-2-yne', 'But-1-yne gives white ppt; But-2-yne gives no ppt', 'Diagnostic test for terminal alkynes.', 'Easy', 'NEET'],
      ['Regeneration of Terminal Alkyne', 'RC≡CAg + dil. HNO3', 'RC≡CH + AgNO3', 'Acidification restores the terminal alkyne.', 'Moderate', 'JEE_MAIN'],
      ['Acetylene Stoichiometry', 'HC≡CH + 2 [Ag(NH3)2]+', 'AgC≡CAg↓ (white ppt)', 'Both terminal hydrogens are replaced.', 'Easy', 'NEET']
    ),
    ncertClass: '11',
    ncertChapter: 'Hydrocarbons',
    difficulty: 'Easy',
    sourceReferences: ['NCERT Class 11 Chemistry'],
  }),

  // 274. Cu2Cl2 + NH4OH (on Alkynes)
  buildReagent({
    reagentId: 'cu2cl2-nh4oh-alkyne',
    name: 'Ammoniacal Cuprous Chloride (Terminal Alkyne Test)',
    formula: 'Cu2Cl2 + NH4OH',
    abbreviation: 'Cu2Cl2 / NH4OH',
    category: 'Special Reagents',
    redoxProperty: 'Basic',
    reactionType: ['Terminal Alkyne Identification', 'Cuprous Acetylide Precipitation'],
    compatibleFunctionalGroups: ['Terminal Alkyne'],
    transformations: [
      { substrate: 'Terminal alkyne (RC≡CH)', product: 'Red ppt of cuprous acetylide (RC≡CCu↓)', condition: 'Cu2Cl2 + NH4OH, RT' },
      { substrate: 'Internal alkyne', product: 'No precipitate', condition: 'Cu2Cl2 + NH4OH' },
    ],
    reactionConditions: ['Ammoniacal Cu2Cl2', 'Room temperature'],
    mechanismSummary: 'Acidic terminal sp C–H reacts with [Cu(NH3)2]+ to precipitate brick-red cuprous acetylide (RC≡CCu or Cu2C2); internal alkynes and alkenes give no precipitate.',
    chemoselectivity: 'Distinguishes terminal alkynes from internal alkynes and alkenes.',
    regioselectivity: 'Terminal sp C–H only.',
    stereoselectivity: 'N/A.',
    exceptions: ['Contrast with Cu2Cl2/NH4Cl (Nieuwland catalyst), which dimerizes acetylene to vinylacetylene.'],
    commonExamTraps: ['Confusing the colors: Ag+ gives WHITE ppt, Cu+ gives RED ppt!'],
    examples: makeQuickExamples(
      'Cu2Cl2 / NH4OH',
      ['Propyne Identification', 'CH3C≡CH', 'CH3C≡CCu↓ (red ppt)', 'Brick-red precipitate confirms terminal alkyne.', 'Easy', 'NEET'],
      ['Ethene vs Acetylene', 'CH2=CH2 vs HC≡CH', 'Acetylene gives red ppt; Ethene gives no reaction', 'Distinguishes alkynes from alkenes.', 'Easy', 'NEET'],
      ['Purification of Alkene Gas', 'Ethene contaminated with Acetylene', 'Pass through Cu2Cl2/NH4OH -> Pure Ethene', 'Traps acetylene as insoluble Cu2C2.', 'Moderate', 'JEE_MAIN']
    ),
    ncertClass: '11',
    ncertChapter: 'Hydrocarbons',
    difficulty: 'Easy',
    sourceReferences: ['NCERT Class 11 Chemistry'],
  }),

  // 275. Neutral FeCl3
  buildReagent({
    reagentId: 'neutral-fecl3',
    name: 'Neutral Ferric Chloride',
    formula: 'FeCl3 (neutral aq.)',
    abbreviation: 'Neutral FeCl3',
    category: 'Special Reagents',
    redoxProperty: 'Lewis Acid',
    reactionType: ['Phenol & Enol Identification Test'],
    compatibleFunctionalGroups: ['Phenol', 'Enol', 'Salicylic Acid', '1,3-Diketone'],
    transformations: [
      { substrate: 'Phenol / Salicylic acid', product: 'Violet/purple [Fe(OAr)6]3- complex', condition: 'Neutral aq. FeCl3, RT' },
      { substrate: 'Ethyl acetoacetate (enol form)', product: 'Red-violet chelate complex', condition: 'Neutral FeCl3' },
    ],
    reactionConditions: ['Neutralized aqueous FeCl3', 'Room temperature'],
    mechanismSummary: 'Phenols and enols coordinate to Fe3+ to form intensely colored charge-transfer complexes (violet for phenol/salicylic acid, blue/green for catechol, red-violet for enols); simple alcohols, ethers, and carboxylic acids (except formate/acetate buff ppt) do not give violet color.',
    chemoselectivity: 'Distinguishes phenol (violet) from benzyl alcohol and benzoic acid (buff ppt).',
    regioselectivity: 'Coordinates phenolic/enolic -OH.',
    stereoselectivity: 'Octahedral Fe(III) complex.',
    exceptions: ['Aspirin (acetylsalicylic acid) has its phenolic -OH acetylated, so it gives NO violet color with FeCl3 until hydrolyzed!'],
    commonExamTraps: ['Thinking aspirin gives violet color with FeCl3—ONLY free phenolic -OH (salicylic acid, methyl salicylate) gives violet color!'],
    examples: makeQuickExamples(
      'Neutral FeCl3',
      ['Phenol vs Ethanol / Benzyl Alcohol', 'PhOH vs PhCH2OH', 'PhOH gives violet color; PhCH2OH gives no color', 'Standard NCERT test for phenols.', 'Easy', 'NEET'],
      ['Salicylic Acid vs Aspirin', 'Salicylic acid vs Aspirin', 'Salicylic acid gives violet; Aspirin gives no violet color', 'Used to test purity of aspirin.', 'Moderate', 'JEE_MAIN'],
      ['Enol Content Detection', 'Acetylacetone (CH3COCH2COCH3)', 'Deep red coloration', 'High enol tautomer content chelates Fe3+.', 'Moderate', 'JEE_MAIN']
    ),
    ncertClass: '12',
    ncertChapter: 'Alcohols, Phenols and Ethers',
    difficulty: 'Easy',
    sourceReferences: ['NCERT Class 12 Chemistry'],
  }),

  // 276. NaNO2 + Conc. H2SO4 (Liebermann's Nitroso Test)
  buildReagent({
    reagentId: 'liebermann-nitroso-test',
    name: "NaNO2 + Conc. H2SO4 (Liebermann's Nitroso Test)",
    formula: 'NaNO2 + Conc. H2SO4',
    abbreviation: "NaNO2 / H2SO4 (Liebermann's)",
    category: 'Special Reagents',
    redoxProperty: 'Oxidising',
    reactionType: ["Liebermann's Nitroso Test", 'Phenol & 2° Amine Test'],
    compatibleFunctionalGroups: ['Phenol (free para position)', '2° Amine'],
    transformations: [
      { substrate: 'Phenol', product: 'Deep green/blue indophenol -> Red on dilution -> Blue on NaOH', condition: 'NaNO2 + conc. H2SO4, then H2O, then NaOH' },
      { substrate: '2° Amine (via R2N-NO)', product: 'Green/blue color on adding phenol + H2SO4', condition: 'NaNO2/HCl -> R2NNO + PhOH/H2SO4' },
    ],
    reactionConditions: ['NaNO2 + conc. H2SO4, warm gently', 'Dilute with H2O, then basify with NaOH'],
    mechanismSummary: 'Nitrous acid nitrosates phenol at the para position to p-nitrosophenol, which condenses with a second phenol molecule in H2SO4 to form deep blue-green indophenol hydrogen sulfate; dilution turns it red, and NaOH restores deep blue.',
    chemoselectivity: 'Requires an open para position on the phenol.',
    regioselectivity: 'Para-nitrosation.',
    stereoselectivity: 'Planar conjugated indophenol dye.',
    exceptions: ['p-Cresol and p-nitrophenol fail Liebermann’s test because the para position is blocked!'],
    commonExamTraps: ['Thinking p-cresol gives a positive Liebermann test—it fails because the para position is occupied!'],
    examples: makeQuickExamples(
      "NaNO2 / H2SO4 (Liebermann's)",
      ['Phenol Color Sequence', 'Phenol', 'Deep green/blue -> Red (H2O) -> Deep blue (NaOH)', 'Indophenol indicator color change.', 'Moderate', 'JEE_MAIN'],
      ['p-Cresol Negative Test', '4-Methylphenol (p-cresol)', 'Negative (no indophenol)', 'Para position is blocked by -CH3.', 'Moderate', 'JEE_ADVANCED'],
      ['2° Amine Detection', 'N-Nitrosodiethylamine + Phenol + H2SO4', 'Blue/green -> Red -> Blue', 'N-Nitrosoamine transfers NO+ to phenol.', 'Moderate', 'JEE_MAIN']
    ),
    ncertClass: '12',
    ncertChapter: 'Alcohols, Phenols and Ethers',
    difficulty: 'Moderate',
    sourceReferences: ['NCERT Lab Manual', 'Vogel Qualitative Organic Analysis'],
  }),

  // 277. Phthalic anhydride / Conc. H2SO4 (Phthalein Dye Test)
  buildReagent({
    reagentId: 'phthalein-dye-test',
    name: 'Phthalic Anhydride + Conc. H2SO4 (Phthalein Test)',
    formula: 'Phthalic anhydride / Conc. H2SO4',
    abbreviation: 'Phthalic Anhydride / H2SO4',
    category: 'Special Reagents',
    redoxProperty: 'Acidic',
    reactionType: ['Phthalein Dye Test', 'Friedel-Crafts Condensation'],
    compatibleFunctionalGroups: ['Phenol', 'Resorcinol'],
    transformations: [
      { substrate: '2 Phenol + Phthalic anhydride', product: 'Phenolphthalein (pink in aq. NaOH)', condition: 'Conc. H2SO4, Δ, then NaOH' },
      { substrate: '2 Resorcinol + Phthalic anhydride', product: 'Fluorescein (green fluorescence in NaOH)', condition: 'Conc. H2SO4 or ZnCl2, Δ, then NaOH' },
    ],
    reactionConditions: ['Fuse with phthalic anhydride + conc. H2SO4', 'Pour into dil. NaOH'],
    mechanismSummary: 'Acid-catalyzed Friedel-Crafts condensation of 2 equivalents of phenol (at para positions) with phthalic anhydride yields phenolphthalein, which turns pink in alkali; resorcinol yields green-fluorescent fluorescein.',
    chemoselectivity: 'Distinguishes phenol (pink) from resorcinol (green fluorescence) and catechol (blue).',
    regioselectivity: 'Condenses at para position to -OH.',
    stereoselectivity: 'Triarylmethane lactone/quinonoid.',
    exceptions: ['Para-substituted phenols do not form normal phthalein dyes.'],
    commonExamTraps: ['Mixing up phenolphthalein (from phenol -> pink) and fluorescein (from resorcinol -> green fluorescence).'],
    examples: makeQuickExamples(
      'Phthalic Anhydride / H2SO4',
      ['Phenolphthalein Synthesis', 'Phenol', 'Phenolphthalein (pink in NaOH)', 'Classic pH indicator synthesis.', 'Easy', 'NEET'],
      ['Fluorescein from Resorcinol', 'Resorcinol (1,3-dihydroxybenzene)', 'Fluorescein (green fluorescence in NaOH)', 'Intramolecular ether bridge forms xanthene dye.', 'Moderate', 'JEE_MAIN'],
      ['Phenol vs Benzyl Alcohol', 'PhOH vs PhCH2OH', 'PhOH gives pink dye; PhCH2OH does not', 'Confirms phenolic ring.', 'Easy', 'NEET']
    ),
    ncertClass: '12',
    ncertChapter: 'Alcohols, Phenols and Ethers',
    difficulty: 'Easy',
    sourceReferences: ['NCERT Lab Manual'],
  }),

  // 278. HNO2 then Alc. KOH (Victor Meyer Test)
  buildReagent({
    reagentId: 'victor-meyer-test',
    name: 'Victor Meyer Test System (P/I2, AgNO2, HNO2, KOH)',
    formula: '1. P/I2, 2. AgNO2, 3. HNO2, 4. KOH',
    abbreviation: 'Victor Meyer Test',
    category: 'Special Reagents',
    redoxProperty: 'Neutral',
    reactionType: ['Victor Meyer Test', 'Alcohol Differentiation'],
    compatibleFunctionalGroups: ['1° Alcohol', '2° Alcohol', '3° Alcohol'],
    transformations: [
      { substrate: '1° Alcohol (RCH2OH)', product: 'Nitrolic acid -> Blood red color in KOH', condition: 'P/I2 -> AgNO2 -> HNO2 -> KOH' },
      { substrate: '2° Alcohol (R2CHOH)', product: 'Pseudonitrole -> Blue color in KOH', condition: 'P/I2 -> AgNO2 -> HNO2 -> KOH' },
      { substrate: '3° Alcohol (R3COH)', product: '3° Nitroalkane -> Colorless (no reaction with HNO2)', condition: 'P/I2 -> AgNO2 -> HNO2 -> KOH' },
    ],
    reactionConditions: ['1. Red P/I2', '2. AgNO2', '3. NaNO2/HCl', '4. Alc. KOH'],
    mechanismSummary: 'Converts ROH -> RI -> RNO2; with HNO2, 1° RCH2NO2 (2 α-H) forms nitrolic acid (blood-red salt in KOH), 2° R2CHNO2 (1 α-H) forms pseudonitrole (blue in organic/KOH), and 3° R3CNO2 (0 α-H) does not react (colorless).',
    chemoselectivity: 'Classic RBC (Red-Blue-Colorless) test for 1°, 2°, 3° alcohols.',
    regioselectivity: 'Reacts at α-C-H of nitroalkane.',
    stereoselectivity: 'SN2 inversion in P/I2 and AgNO2 steps.',
    exceptions: ['Remember mnemonic RBC: 1° = Red, 2° = Blue, 3° = Colorless.'],
    commonExamTraps: ['Reversing the colors—1° is RED (nitrolic acid), 2° is BLUE (pseudonitrole), 3° is COLORLESS!'],
    examples: makeQuickExamples(
      'Victor Meyer Test',
      ['1° Alcohol (Ethanol)', 'CH3CH2OH', 'Blood red color (CH3C(=NOH)NO2 + KOH)', 'Two α-H on nitroethane form nitrolic acid.', 'Easy', 'NEET'],
      ['2° Alcohol (Propan-2-ol)', '(CH3)2CHOH', 'Blue color ((CH3)2C(NO)NO2)', 'One α-H forms blue pseudonitrole.', 'Easy', 'NEET'],
      ['3° Alcohol (tert-Butanol)', '(CH3)3COH', 'Colorless', 'Zero α-H on 2-methyl-2-nitropropane.', 'Easy', 'NEET']
    ),
    ncertClass: '12',
    ncertChapter: 'Alcohols, Phenols and Ethers',
    difficulty: 'Easy',
    sourceReferences: ['NCERT Exemplar', 'Morrison & Boyd'],
  }),

  // 279. Ceric Ammonium Nitrate (Alcohol Test)
  buildReagent({
    reagentId: 'can-alcohol-test',
    name: 'Ceric Ammonium Nitrate (Alcohol Test)',
    formula: '(NH4)2[Ce(NO3)6]',
    abbreviation: 'CAN (Alcohol Test)',
    category: 'Special Reagents',
    redoxProperty: 'Oxidising',
    reactionType: ['Alcohol Identification Test'],
    compatibleFunctionalGroups: ['1° Alcohol', '2° Alcohol', '3° Alcohol'],
    transformations: [
      { substrate: 'Alcohol (ROH, 1°/2°/3°)', product: 'Red coloration ([Ce(NO3)5(OR)]2-)', condition: 'Aq. CAN solution, RT' },
      { substrate: 'Ether / Ketone', product: 'Remains yellow (negative)', condition: 'Aq. CAN solution, RT' },
    ],
    reactionConditions: ['Aqueous ceric ammonium nitrate (yellow)', 'Room temperature'],
    mechanismSummary: 'Ligand exchange replaces a nitrate ligand on yellow Ce(IV) with an alkoxide (RO-) to form a transient wine-red Ce(IV)-alkoxide complex, which slowly fades on warming as Ce(IV) oxidizes the alcohol.',
    chemoselectivity: 'Positive for 1°, 2°, and 3° alcohols; phenols give a brown/black precipitate instead of clean red.',
    regioselectivity: 'Coordinates -OH oxygen.',
    stereoselectivity: 'N/A.',
    exceptions: ['Distinguishes alcohols (red) from ethers/ketones (no color) and phenols (brown/black ppt).'],
    commonExamTraps: ['Thinking 3° alcohols fail CAN test—3° alcohols ALSO give red color because complexation does not require an α-H!'],
    examples: makeQuickExamples(
      'CAN (Alcohol Test)',
      ['Ethanol vs Diethyl Ether', 'EtOH vs Et2O', 'EtOH gives red color; Et2O stays yellow', 'Standard NCERT lab test for -OH.', 'Easy', 'NEET'],
      ['tert-Butanol with CAN', '(CH3)3COH', 'Red coloration', 'Ligand exchange works even for 3° alcohols.', 'Moderate', 'JEE_MAIN'],
      ['Phenol with CAN', 'Phenol', 'Brown/black precipitate', 'Phenols are oxidized to polymeric quinonoid products.', 'Moderate', 'JEE_MAIN']
    ),
    ncertClass: '12',
    ncertChapter: 'Alcohols, Phenols and Ethers',
    difficulty: 'Easy',
    sourceReferences: ['NCERT Lab Manual'],
  }),

  // 280. Lucas Reagent (Lab Test Entry)
  buildReagent({
    reagentId: 'lucas-test-zncl2-hcl',
    name: 'Lucas Reagent (1°/2°/3° Alcohol Test)',
    formula: 'Conc. HCl + Anhyd. ZnCl2',
    abbreviation: 'Lucas Reagent (Test)',
    category: 'Special Reagents',
    redoxProperty: 'Acidic',
    reactionType: ['Lucas Test', 'SN1 Carbocation Rate Test'],
    compatibleFunctionalGroups: ['1° Alcohol', '2° Alcohol', '3° Alcohol', 'Allylic/Benzylic Alcohol'],
    transformations: [
      { substrate: '3° / Allylic / Benzylic alcohol', product: 'Immediate turbidity (insoluble RCl)', condition: 'Conc. HCl + anhyd. ZnCl2, RT' },
      { substrate: '2° Alcohol', product: 'Turbidity in ~5 minutes', condition: 'Conc. HCl + anhyd. ZnCl2, RT' },
      { substrate: '1° Alcohol', product: 'No turbidity at RT (needs heating)', condition: 'Conc. HCl + anhyd. ZnCl2, RT' },
    ],
    reactionConditions: ['Equimolar conc. HCl + anhyd. ZnCl2', 'Room temperature (25 °C)'],
    mechanismSummary: 'ZnCl2 coordinates -OH to make it a better leaving group, forming a carbocation (SN1). Rate of turbidity (insoluble RCl) mirrors carbocation stability: benzylic/allylic ≈ 3° > 2° >> 1°.',
    chemoselectivity: 'Only applies to water-soluble alcohols (≤ 6 carbons).',
    regioselectivity: 'Carbinol carbon (rearrangement possible).',
    stereoselectivity: 'SN1 racemization.',
    exceptions: ['1° allylic (CH2=CHCH2OH) and 1° benzylic (PhCH2OH) alcohols form resonance-stabilized cations and give IMMEDIATE turbidity like 3° alcohols!'],
    commonExamTraps: ['Assuming benzyl alcohol gives no turbidity at RT because it is a 1° alcohol—PhCH2OH gives IMMEDIATE turbidity!'],
    examples: makeQuickExamples(
      'Lucas Reagent',
      ['Propan-1-ol vs Propan-2-ol vs 2-Methylpropan-2-ol', '1° vs 2° vs 3° alcohol', '3°: immediate; 2°: 5 min; 1°: no turbidity at RT', 'Classic NCERT differentiation test.', 'Easy', 'NEET'],
      ['Benzyl Alcohol Exception', 'PhCH2OH', 'Immediate turbidity', 'Resonance-stabilized benzyl carbocation forms rapidly.', 'Moderate', 'JEE_MAIN'],
      ['Methanol / Ethanol', 'CH3CH2OH', 'Clear solution at RT', 'Primary carbocation does not form at RT.', 'Easy', 'NEET']
    ),
    ncertClass: '12',
    ncertChapter: 'Alcohols, Phenols and Ethers',
    difficulty: 'Easy',
    sourceReferences: ['NCERT Class 12 Chemistry'],
  }),

  // 281. Alc. AgNO3
  buildReagent({
    reagentId: 'alc-agno3-halide-test',
    name: 'Alcoholic Silver Nitrate',
    formula: 'AgNO3 / EtOH',
    abbreviation: 'Alc. AgNO3',
    category: 'Special Reagents',
    redoxProperty: 'Electrophilic',
    reactionType: ['Halide Reactivity Test', 'SN1 Precipitation'],
    compatibleFunctionalGroups: ['Alkyl Halide', 'Allylic/Benzylic Halide', 'Acyl Halide'],
    transformations: [
      { substrate: 'R-Cl / R-Br / R-I', product: 'AgCl (white), AgBr (pale yellow), AgI (yellow) ppt', condition: 'AgNO3 / EtOH' },
      { substrate: 'Vinyl / Aryl halide (CH2=CHCl, PhCl)', product: 'No precipitate (negative)', condition: 'AgNO3 / EtOH' },
    ],
    reactionConditions: ['Ethanolic AgNO3', 'RT to warm'],
    mechanismSummary: 'Ag+ abstracts X- to precipitate insoluble AgX via SN1 carbocation formation. Rate of precipitation follows carbocation stability (3°/allylic/benzylic > 2° > 1°) and leaving group ability (RI > RBr > RCl).',
    chemoselectivity: 'Vinyl and aryl halides do NOT give AgX ppt due to partial double-bond character of C–X.',
    regioselectivity: 'C-X cleavage.',
    stereoselectivity: 'SN1 racemization.',
    exceptions: ['Cyclopropenyl/tropylium halides (C7H7Br) give instantaneous AgBr ppt because aromatic cations form!'],
    commonExamTraps: ['Thinking chlorobenzene or vinyl chloride gives white AgCl ppt with alc. AgNO3—they give NO precipitate!'],
    examples: makeQuickExamples(
      'Alc. AgNO3',
      ['Benzyl Chloride vs Chlorobenzene', 'PhCH2Cl vs PhCl', 'PhCH2Cl gives immediate white AgCl ppt; PhCl gives no ppt', 'Resonance stabilization of PhCH2+ vs sp2 C-Cl.', 'Easy', 'NEET'],
      ['Tropylium Bromide Test', 'Cycloheptatrienyl bromide', 'Instantaneous pale yellow AgBr ppt', 'Forms aromatic 6π tropylium cation.', 'Moderate', 'JEE_MAIN'],
      ['Bridgehead Halide', '1-Bromobicyclo[2.2.1]heptane', 'No precipitate at RT', 'Bredt’s rule prevents planar bridgehead carbocation.', 'Difficult', 'JEE_ADVANCED']
    ),
    ncertClass: '12',
    ncertChapter: 'Haloalkanes and Haloarenes',
    difficulty: 'Easy',
    sourceReferences: ['NCERT Class 12 Chemistry'],
  }),

  // 282. Lassaigne's Test for Nitrogen
  buildReagent({
    reagentId: 'lassaigne-nitrogen-test',
    name: "Lassaigne's Nitrogen Test Reagent",
    formula: 'Na fusion + FeSO4 / FeCl3 / H+',
    abbreviation: "Lassaigne's (N)",
    category: 'Special Reagents',
    redoxProperty: 'Neutral',
    reactionType: ['Lassaigne Qualitative Test for Nitrogen'],
    compatibleFunctionalGroups: ['Organic Nitrogen Compound'],
    transformations: [
      { substrate: 'C, N-containing compound', product: 'Prussian blue Fe4[Fe(CN)6]3', condition: '1. Na fusion, 2. FeSO4/OH-, 3. FeCl3/H+' },
      { substrate: 'C, N, S-containing compound (excess Na missing)', product: 'Blood-red Fe(SCN)2+', condition: 'Na fusion (1:1) + FeCl3' },
    ],
    reactionConditions: ['1. Fuse with Na metal, quench in H2O (SFE)', '2. Boil with FeSO4, acidify with H2SO4, add FeCl3'],
    mechanismSummary: 'Sodium fusion converts organic C + N into NaCN; boiling with FeSO4 forms Na4[Fe(CN)6], which reacts with Fe3+ in acid to give Prussian blue ferri-ferrocyanide (Fe4[Fe(CN)6]3).',
    chemoselectivity: 'If BOTH N and S are present, NaSCN forms (blood-red color with Fe3+) unless excess Na converts NaSCN -> NaCN + Na2S.',
    regioselectivity: 'Elemental detection.',
    stereoselectivity: 'N/A.',
    exceptions: ['Hydrazine (NH2NH2) and NH4Cl contain N but NO carbon, so they FAIL Lassaigne’s test unless mixed with sucrose/glucose!'],
    commonExamTraps: ['Thinking hydrazine (N2H4) gives Prussian blue—it has NO carbon to form CN-!'],
    examples: makeQuickExamples(
      "Lassaigne's (N)",
      ['Prussian Blue Formula', 'Aniline / Urea', 'Fe4[Fe(CN)6]3 (Prussian blue)', 'Standard NCERT qualitative analysis.', 'Easy', 'NEET'],
      ['Thiourea Blood-Red Color', 'NH2CSNH2 (with limited Na) + FeCl3', '[Fe(SCN)]2+ (blood red)', 'Both N and S form thiocyanate ion.', 'Easy', 'JEE_MAIN'],
      ['Hydrazine Exception', 'NH2NH2·HCl', 'Negative Lassaigne test', 'Lacks carbon needed to form NaCN.', 'Moderate', 'JEE_MAIN']
    ),
    ncertClass: '11',
    ncertChapter: 'Organic Chemistry – Some Basic Principles',
    difficulty: 'Easy',
    sourceReferences: ['NCERT Class 11 Chemistry'],
  }),

  // 283. Lassaigne's Test for Sulfur
  buildReagent({
    reagentId: 'lassaigne-sulfur-test',
    name: "Lassaigne's Sulfur Test (Sodium Nitroprusside)",
    formula: 'Na fusion + Na2[Fe(CN)5NO]',
    abbreviation: "Lassaigne's (S)",
    category: 'Special Reagents',
    redoxProperty: 'Neutral',
    reactionType: ['Lassaigne Qualitative Test for Sulfur'],
    compatibleFunctionalGroups: ['Organic Sulfur Compound'],
    transformations: [
      { substrate: 'S-containing organic compound', product: 'Violet [Fe(CN)5NOS]4- complex', condition: 'Na fusion + Na2[Fe(CN)5NO]' },
      { substrate: 'SFE + AcOH + Pb(OAc)2', product: 'Black ppt of PbS', condition: 'Acetic acid + Lead acetate' },
    ],
    reactionConditions: ['Sodium fusion extract (SFE)', 'Freshly prepared sodium nitroprusside'],
    mechanismSummary: 'Sodium fusion converts organic sulfur into Na2S; sulfide ion S2- adds to the nitrosyl ligand of sodium nitroprusside (Na2[Fe(CN)5NO]) to produce violet Na4[Fe(CN)5NOS].',
    chemoselectivity: 'Violet color (nitroprusside) and black PbS ppt (lead acetate) both confirm sulfur.',
    regioselectivity: 'Elemental S detection.',
    stereoselectivity: 'N/A.',
    exceptions: ['Acidify SFE with acetic acid (not HNO3) before Pb(OAc)2 test.'],
    commonExamTraps: ['Writing the oxidation state of Fe in violet [Fe(CN)5NOS]4- incorrectly—Fe remains +2!'],
    examples: makeQuickExamples(
      "Lassaigne's (S)",
      ['Sodium Nitroprusside Test', 'Thiophene / Cysteine (SFE)', 'Violet Na4[Fe(CN)5NOS]', 'NCERT qualitative test for sulfur.', 'Easy', 'NEET'],
      ['Lead Acetate Test', 'SFE + AcOH + Pb(OAc)2', 'Black PbS↓', 'Confirmatory test for sulfide.', 'Easy', 'NEET'],
      ['Boiling SFE before Halogen Test', 'SFE (with N & S) + conc. HNO3, Δ', 'Expels HCN and H2S before AgNO3 test', 'Prevents black Ag2S or white AgCN interference.', 'Easy', 'NEET']
    ),
    ncertClass: '11',
    ncertChapter: 'Organic Chemistry – Some Basic Principles',
    difficulty: 'Easy',
    sourceReferences: ['NCERT Class 11 Chemistry'],
  }),

  // 284. Cu wire / Flame (Beilstein Test)
  buildReagent({
    reagentId: 'beilstein-test-cu',
    name: 'Copper Wire Flame (Beilstein Test)',
    formula: 'Cu wire / Bunsen flame',
    abbreviation: 'Beilstein Test',
    category: 'Special Reagents',
    redoxProperty: 'Neutral',
    reactionType: ['Beilstein Halogen Test'],
    compatibleFunctionalGroups: ['Chloro/Bromo/Iodo Organic Compound'],
    transformations: [
      { substrate: 'RCl / RBr / RI', product: 'Green/bluish-green flame (volatile CuX)', condition: 'Heated CuO wire in flame' },
      { substrate: 'Fluoro compound (RF)', product: 'Negative (CuF2 is non-volatile)', condition: 'Cu wire / flame' },
    ],
    reactionConditions: ['Oxidized copper wire', 'Non-luminous Bunsen flame'],
    mechanismSummary: 'Organic halides (Cl, Br, I) react with hot CuO on the copper wire to form volatile copper(I/II) halides that impart a bright green/blue-green flame.',
    chemoselectivity: 'Detects Cl, Br, I; FAILS for fluorine (CuF2 is non-volatile).',
    regioselectivity: 'N/A.',
    stereoselectivity: 'N/A.',
    exceptions: ['False positives occur with urea, thiourea, and some pyridine derivatives that form volatile Cu(CN)2!'],
    commonExamTraps: ['Thinking Beilstein test detects fluorine or has zero false positives—fluorine fails AND urea gives a false green flame!'],
    examples: makeQuickExamples(
      'Beilstein Test',
      ['Chloroform Detection', 'CHCl3', 'Green flame', 'Volatile CuCl2/CuCl imparts green color.', 'Easy', 'NEET'],
      ['Fluorobenzene Failure', 'C6H5F', 'No green flame', 'CuF2 is non-volatile.', 'Moderate', 'JEE_MAIN'],
      ['Urea False Positive', 'NH2CONH2', 'Green flame (false positive)', 'Volatile copper cyanate/cyanide forms.', 'Moderate', 'JEE_MAIN']
    ),
    ncertClass: '11',
    ncertChapter: 'Organic Chemistry – Some Basic Principles',
    difficulty: 'Easy',
    sourceReferences: ['Vogel Qualitative Organic Analysis'],
  }),

  // 285. Molisch's Reagent
  buildReagent({
    reagentId: 'molisch-reagent',
    name: "Molisch's Reagent",
    formula: 'α-Naphthol in EtOH + Conc. H2SO4',
    abbreviation: "Molisch's Reagent",
    category: 'Special Reagents',
    redoxProperty: 'Acidic',
    reactionType: ['Carbohydrate Identification Test'],
    compatibleFunctionalGroups: ['Carbohydrate (Mono/Di/Polysaccharide)'],
    transformations: [
      { substrate: 'Any carbohydrate (pentose/hexose/starch)', product: 'Violet/purple ring at acid junction', condition: '1. α-Naphthol, 2. Conc. H2SO4 along tube wall' },
      { substrate: 'Pure amino acid / lipid', product: 'No violet ring', condition: "Molisch's reagent" },
    ],
    reactionConditions: ['1% alcoholic α-naphthol', 'Conc. H2SO4 layered underneath'],
    mechanismSummary: 'Conc. H2SO4 dehydrates carbohydrates to furfural (from pentoses) or 5-hydroxymethylfurfural (from hexoses), which condenses with 2 molecules of α-naphthol to form a violet-colored ring at the interface.',
    chemoselectivity: 'Universal test for ALL carbohydrates (monosaccharides, disaccharides, polysaccharides, glycoproteins).',
    regioselectivity: 'Dehydration to furfural derivative.',
    stereoselectivity: 'N/A.',
    exceptions: ['Glycoproteins and nucleic acids (ribose) also test positive.'],
    commonExamTraps: ['Thinking non-reducing sugars like sucrose or starch fail Molisch’s test—ALL carbohydrates give a positive Molisch test!'],
    examples: makeQuickExamples(
      "Molisch's Reagent",
      ['Glucose Molisch Test', 'D-Glucose', 'Violet ring at junction (via 5-HMF)', 'Dehydration to 5-HMF + α-naphthol condensation.', 'Easy', 'NEET'],
      ['Sucrose & Starch', 'Sucrose / Starch', 'Violet ring (positive)', 'H2SO4 hydrolyzes glycosidic bonds first.', 'Easy', 'NEET'],
      ['Proteins without Sugar', 'Pure Alanine / Glycine', 'No violet ring', 'Amino acids do not form furfural.', 'Easy', 'NEET']
    ),
    ncertClass: '12',
    ncertChapter: 'Biomolecules',
    difficulty: 'Easy',
    sourceReferences: ['NCERT Lab Manual', 'Biochemistry'],
  }),

  // 286. Barfoed's Reagent
  buildReagent({
    reagentId: 'barfoeds-reagent',
    name: "Barfoed's Reagent",
    formula: 'Cu(OAc)2 / dil. CH3COOH',
    abbreviation: "Barfoed's Reagent",
    category: 'Oxidising Agents',
    redoxProperty: 'Oxidising',
    reactionType: ['Monosaccharide vs Disaccharide Test'],
    compatibleFunctionalGroups: ['Reducing Monosaccharide'],
    transformations: [
      { substrate: 'Reducing monosaccharide (glucose, fructose)', product: 'Brick-red Cu2O ppt within 2–3 min', condition: "Barfoed's reagent, boiling water bath" },
      { substrate: 'Reducing disaccharide (maltose, lactose)', product: 'No ppt in 3 min (slow >10 min after hydrolysis)', condition: "Barfoed's reagent, 100 °C" },
    ],
    reactionConditions: ['Cupric acetate in dilute acetic acid (weakly acidic)', 'Boiling water bath (2–3 min)'],
    mechanismSummary: 'Weakly acidic Cu2+ is a much milder oxidant than alkaline Fehling’s/Benedict’s solution, so only fast-reacting reducing monosaccharides reduce Cu2+ to brick-red Cu2O within 2–3 minutes.',
    chemoselectivity: 'Distinguishes reducing monosaccharides (glucose) from reducing disaccharides (maltose, lactose).',
    regioselectivity: 'Oxidizes hemiacetal/reducing end.',
    stereoselectivity: 'N/A.',
    exceptions: ['Prolonged boiling (>10 min) hydrolyzes disaccharides and gives a false positive.'],
    commonExamTraps: ['Confusing Fehling’s/Benedict’s (positive for BOTH glucose and maltose) with Barfoed’s (fast positive ONLY for monosaccharides)!'],
    examples: makeQuickExamples(
      "Barfoed's Reagent",
      ['Glucose vs Maltose', 'D-Glucose vs Maltose', 'Glucose gives red Cu2O ppt in 2 min; Maltose does not', 'Key test separating monosaccharides from disaccharides.', 'Easy', 'NEET'],
      ['Fructose with Barfoed’s', 'D-Fructose', 'Red Cu2O ppt in 2 min', 'Ketose monosaccharides also test positive.', 'Moderate', 'JEE_MAIN'],
      ['Sucrose', 'Sucrose', 'Negative (non-reducing)', 'No free anomeric -OH.', 'Easy', 'NEET']
    ),
    ncertClass: '12',
    ncertChapter: 'Biomolecules',
    difficulty: 'Easy',
    sourceReferences: ['NCERT Lab Manual'],
  }),

  // 287. Seliwanoff's Reagent
  buildReagent({
    reagentId: 'seliwanoffs-reagent',
    name: "Seliwanoff's Reagent",
    formula: 'Resorcinol + Conc. HCl',
    abbreviation: "Seliwanoff's Reagent",
    category: 'Special Reagents',
    redoxProperty: 'Acidic',
    reactionType: ['Ketose vs Aldose Identification Test'],
    compatibleFunctionalGroups: ['Ketose (e.g., Fructose, Sucrose)'],
    transformations: [
      { substrate: 'Ketose (D-fructose)', product: 'Deep cherry-red color within 2 min', condition: "Seliwanoff's reagent, boil" },
      { substrate: 'Aldose (D-glucose)', product: 'No rapid color (faint pink only on prolonged boiling)', condition: "Seliwanoff's reagent, boil" },
    ],
    reactionConditions: ['Resorcinol in 3–6 M HCl', 'Boiling water bath (1–2 min)'],
    mechanismSummary: 'Ketoses dehydrate much faster than aldoses in hot HCl to form 5-hydroxymethylfurfural (5-HMF), which condenses with resorcinol to give a deep cherry-red color.',
    chemoselectivity: 'Distinguishes ketoses (fructose) from aldoses (glucose); sucrose also tests positive because HCl hydrolyzes it to fructose + glucose!',
    regioselectivity: 'Dehydration to 5-HMF.',
    stereoselectivity: 'N/A.',
    exceptions: ['Sucrose gives a positive Seliwanoff’s test because acid rapidly releases D-fructose.'],
    commonExamTraps: ['Thinking sucrose fails Seliwanoff’s test—HCl hydrolyzes sucrose to fructose, giving cherry-red color!'],
    examples: makeQuickExamples(
      "Seliwanoff's Reagent",
      ['Fructose vs Glucose', 'D-Fructose vs D-Glucose', 'Fructose gives cherry-red color rapidly; Glucose does not', 'Ketoses dehydrate faster to 5-HMF.', 'Easy', 'NEET'],
      ['Sucrose Positive Test', 'Sucrose', 'Cherry-red color', 'Acid hydrolysis liberates D-fructose.', 'Moderate', 'JEE_MAIN'],
      ['Pentose Interference', 'D-Ribose', 'Blue/greenish on prolonged heating', 'Forms furfural rather than 5-HMF.', 'Moderate', 'JEE_ADVANCED']
    ),
    ncertClass: '12',
    ncertChapter: 'Biomolecules',
    difficulty: 'Easy',
    sourceReferences: ['Biochemistry / Qualitative Organic Analysis'],
  }),

  // 288. Bial's Reagent
  buildReagent({
    reagentId: 'bials-reagent',
    name: "Bial's Reagent",
    formula: 'Orcinol + Conc. HCl + FeCl3',
    abbreviation: "Bial's Reagent",
    category: 'Special Reagents',
    redoxProperty: 'Acidic',
    reactionType: ['Pentose vs Hexose Identification Test'],
    compatibleFunctionalGroups: ['Pentose (e.g., Ribose, Xylose)'],
    transformations: [
      { substrate: 'Pentose (ribose/arabinose)', product: 'Blue-green color/precipitate', condition: "Bial's reagent, heat" },
      { substrate: 'Hexose (glucose)', product: 'Muddy brown/yellow (not blue-green)', condition: "Bial's reagent, heat" },
    ],
    reactionConditions: ['Orcinol + conc. HCl + trace FeCl3', 'Heat gently'],
    mechanismSummary: 'Pentoses dehydrate in hot HCl to furfural, which condenses with orcinol in the presence of FeCl3 to form a blue-green complex; hexoses give 5-HMF (muddy brown).',
    chemoselectivity: 'Distinguishes pentoses (RNA/DNA ribose) from hexoses (glucose/fructose).',
    regioselectivity: 'Dehydration to furfural.',
    stereoselectivity: 'N/A.',
    exceptions: ['Uronic acids also decarboxylate/dehydrate to furfural and test positive.'],
    commonExamTraps: ['Confusing Bial’s (pentoses -> blue-green) with Seliwanoff’s (ketoses -> cherry-red).'],
    examples: makeQuickExamples(
      "Bial's Reagent",
      ['Ribose vs Glucose', 'D-Ribose vs D-Glucose', 'Ribose gives blue-green color; Glucose gives muddy brown', 'Diagnostic test for pentoses.', 'Moderate', 'JEE_MAIN'],
      ['RNA Hydrolysate Test', 'RNA + HCl', 'Blue-green color', 'Confirms D-ribose pentose sugar in RNA.', 'Moderate', 'NEET'],
      ['Xylose Detection', 'D-Xylose', 'Blue-green color', 'Aldopentoses dehydrate to furfural.', 'Moderate', 'JEE_MAIN']
    ),
    ncertClass: '12',
    ncertChapter: 'Biomolecules',
    difficulty: 'Moderate',
    sourceReferences: ['Biochemistry'],
  }),

  // 289. PhNHNH2 (3 equivalents — Osazone Formation)
  buildReagent({
    reagentId: 'osazone-phnhnh2',
    name: 'Excess Phenylhydrazine (Osazone Formation)',
    formula: '3 PhNHNH2 / AcOH',
    abbreviation: '3 PhNHNH2 (Osazone)',
    category: 'Special Reagents',
    redoxProperty: 'Oxidising',
    reactionType: ['Osazone Formation', 'C-2 Epimer Confirmation'],
    compatibleFunctionalGroups: ['Aldose', 'Ketose', 'α-Hydroxy Carbonyl'],
    transformations: [
      { substrate: 'D-Glucose or D-Mannose or D-Fructose', product: 'Identical yellow needle glucosazone + PhNH2 + NH3', condition: '3 equiv PhNHNH2, AcOH, Δ' },
      { substrate: 'D-Galactose', product: 'Galactosazone (distinct C-4 epimer crystals)', condition: '3 equiv PhNHNH2, AcOH, Δ' },
    ],
    reactionConditions: ['Excess (3 equiv) PhNHNH2', 'Acetic acid / NaOAc buffer, 100 °C'],
    mechanismSummary: 'First PhNHNH2 forms phenylhydrazone at C-1 (or C-2); second equiv oxidizes C-2 -OH (or C-1 -CH2OH) to C=O (releasing PhNH2 + NH3); third equiv forms the bis-phenylhydrazone (osazone).',
    chemoselectivity: 'Destroys chirality at C-2, proving D-glucose, D-mannose (C-2 epimers), and D-fructose have identical configurations at C-3, C-4, and C-5!',
    regioselectivity: 'Stops at C-1 and C-2 (hydrogen-bonded 6-membered chelate prevents C-3 oxidation).',
    stereoselectivity: 'C-3, C-4, C-5 stereocenters remain untouched.',
    exceptions: ['Sucrose does NOT form an osazone because it is a non-reducing sugar; maltose and lactose form sunflower/hedgehog crystals.'],
    commonExamTraps: ['Thinking 2 equiv PhNHNH2 suffice—3 equivalents are required (1 equiv is consumed as oxidant -> PhNH2 + NH3)!', 'Thinking D-galactose gives the same osazone as D-glucose—galactose is a C-4 epimer so it gives a DIFFERENT osazone!'],
    examples: makeQuickExamples(
      '3 PhNHNH2 (Osazone)',
      ['Identical Osazone of Glucose, Mannose & Fructose', 'D-Glucose / D-Mannose / D-Fructose', 'Same yellow needle glucosazone', 'Proves identical C-3, C-4, C-5 stereochemistry.', 'Easy', 'NEET'],
      ['Stoichiometry of PhNHNH2', '1 mol D-Glucose + excess PhNHNH2', 'Consumes 3 mol PhNHNH2 (byproducts: 1 PhNH2 + 1 NH3)', 'Middle equivalent oxidizes C-2.', 'Moderate', 'JEE_MAIN'],
      ['D-Galactose vs D-Glucose', 'D-Galactose', 'Different osazone (galactosazone)', 'C-4 configuration differs.', 'Easy', 'NEET']
    ),
    ncertClass: '12',
    ncertChapter: 'Biomolecules',
    difficulty: 'Easy',
    sourceReferences: ['NCERT Class 12 Chemistry', 'Morrison & Boyd'],
  }),

  // 290. Ninhydrin
  buildReagent({
    reagentId: 'ninhydrin-amino-acid',
    name: 'Ninhydrin',
    formula: 'C9H6O4 (2,2-Dihydroxyindane-1,3-dione)',
    abbreviation: 'Ninhydrin',
    category: 'Special Reagents',
    redoxProperty: 'Oxidising',
    reactionType: ['Ninhydrin Test', 'α-Amino Acid Detection'],
    compatibleFunctionalGroups: ['α-Amino Acid', '1° Amine', 'Proline'],
    transformations: [
      { substrate: 'α-Amino acid (with -NH2)', product: "Ruhemann's purple dye + RCHO + CO2", condition: 'Ninhydrin, pH 5–7, Δ' },
      { substrate: 'Proline / Hydroxyproline (2° amine)', product: 'Yellow/orange iminium adduct', condition: 'Ninhydrin, Δ' },
    ],
    reactionConditions: ['0.2% ninhydrin in acetone/EtOH', 'Heat (100 °C)'],
    mechanismSummary: "Oxidatively deaminates and decarboxylates α-amino acids (releasing RCHO + CO2); the resulting reduced ninhydrin condenses with NH3 and a second ninhydrin molecule to form deep Ruhemann's purple.",
    chemoselectivity: 'Sensitive test for all α-amino acids, proteins, and latent fingerprints.',
    regioselectivity: 'Reacts at α-amino group.',
    stereoselectivity: 'N/A.',
    exceptions: ['Proline and hydroxyproline (cyclic 2° amines) give a YELLOW color instead of purple!'],
    commonExamTraps: ['Thinking proline gives Ruhemann’s purple—proline gives YELLOW color with ninhydrin!'],
    examples: makeQuickExamples(
      'Ninhydrin',
      ['α-Amino Acid Detection', 'Glycine / Alanine', "Ruhemann's purple + CO2 + HCHO/CH3CHO", 'Standard chromatography stain for amino acids.', 'Easy', 'NEET'],
      ['Proline Exception', 'L-Proline', 'Bright yellow color', '2° cyclic amine cannot release NH3 for Ruhemann’s purple.', 'Moderate', 'JEE_MAIN'],
      ['Proteins vs Peptides', 'Free amino acid vs Peptide', 'Purple color (terminal -NH2)', 'Strongest with free α-amino acids.', 'Easy', 'NEET']
    ),
    ncertClass: '12',
    ncertChapter: 'Biomolecules',
    difficulty: 'Easy',
    sourceReferences: ['NCERT Lab Manual', 'Biochemistry'],
  }),

  // 291. CuSO4 / NaOH (Biuret Reagent)
  buildReagent({
    reagentId: 'biuret-cuso4-naoh',
    name: 'Biuret Reagent',
    formula: 'CuSO4 + NaOH (aq.)',
    abbreviation: 'Biuret (CuSO4 / NaOH)',
    category: 'Special Reagents',
    redoxProperty: 'Basic',
    reactionType: ['Biuret Test', 'Peptide Bond Detection'],
    compatibleFunctionalGroups: ['Protein', 'Tripeptide', 'Biuret'],
    transformations: [
      { substrate: 'Protein / Polypeptide (≥ 2 peptide bonds)', product: 'Violet/purple Cu2+ chelate', condition: 'Dil. CuSO4 + excess NaOH, RT' },
      { substrate: 'Free amino acid / Dipeptide', product: 'Blue solution (negative test)', condition: 'CuSO4 + NaOH' },
    ],
    reactionConditions: ['10% NaOH + 1% CuSO4', 'Room temperature'],
    mechanismSummary: 'In strongly alkaline medium, Cu2+ forms a square-planar violet coordination complex with four nitrogen lone pairs from at least TWO peptide bonds (requiring a tripeptide or larger protein).',
    chemoselectivity: 'Positive for tripeptides, polypeptides, proteins, and biuret (H2NCONHCONH2); NEGATIVE for free amino acids and dipeptides!',
    regioselectivity: 'Peptide amide nitrogens.',
    stereoselectivity: 'N/A.',
    exceptions: ['Urea alone is negative, but heating solid urea forms biuret (H2NCONHCONH2), which gives a positive violet test!'],
    commonExamTraps: ['Thinking dipeptides (only 1 peptide bond) or free glycine give a positive Biuret test—at least 2 peptide bonds (tripeptide+) are required!'],
    examples: makeQuickExamples(
      'Biuret (CuSO4 / NaOH)',
      ['Protein vs Amino Acid', 'Albumin vs Glycine', 'Albumin gives violet color; Glycine stays blue', 'Requires ≥ 2 peptide bonds.', 'Easy', 'NEET'],
      ['Dipeptide Negative Test', 'Gly-Ala (dipeptide)', 'Negative (blue)', 'Only 1 peptide bond is insufficient to chelate Cu2+.', 'Moderate', 'JEE_MAIN'],
      ['Biuret from Urea', 'Urea (heated to 180 °C) + CuSO4/NaOH', 'Violet complex', 'Two urea molecules condense to biuret.', 'Moderate', 'JEE_MAIN']
    ),
    ncertClass: '12',
    ncertChapter: 'Biomolecules',
    difficulty: 'Easy',
    sourceReferences: ['NCERT Lab Manual'],
  }),

  // 292. Conc. HNO3 on Proteins (Xanthoproteic Test)
  buildReagent({
    reagentId: 'xanthoproteic-conc-hno3',
    name: 'Concentrated Nitric Acid (Xanthoproteic Test)',
    formula: 'Conc. HNO3 (on Proteins)',
    abbreviation: 'Conc. HNO3 (Xanthoproteic)',
    category: 'Aromatic Substitution Reagents',
    redoxProperty: 'Electrophilic',
    reactionType: ['Xanthoproteic Test', 'Aromatic Amino Acid Detection'],
    compatibleFunctionalGroups: ['Tyrosine', 'Tryptophan', 'Phenylalanine'],
    transformations: [
      { substrate: 'Protein with Tyr/Trp/Phe', product: 'Yellow color -> Deep orange on adding NH4OH/NaOH', condition: 'Conc. HNO3, Δ, then NH4OH' },
      { substrate: 'Gelatin (lacks Tyr/Trp)', product: 'Negative / very faint', condition: 'Conc. HNO3' },
    ],
    reactionConditions: ['Conc. HNO3, warm', 'Cool and add excess NH4OH or NaOH'],
    mechanismSummary: 'Electrophilic aromatic nitration of the benzene/indole rings of tyrosine, tryptophan, (and slowly phenylalanine) produces yellow nitroaromatic derivatives, which turn deep orange upon deprotonation with base.',
    chemoselectivity: 'Specific to proteins containing aromatic amino acids (especially Tyr and Trp).',
    regioselectivity: 'Ortho to -OH on tyrosine.',
    stereoselectivity: 'N/A.',
    exceptions: ['Skin turns yellow on contact with conc. HNO3 due to the xanthoproteic reaction on keratin!'],
    commonExamTraps: ['Thinking aliphatic amino acids (glycine, alanine) give the xanthoproteic test—an aromatic ring is required.'],
    examples: makeQuickExamples(
      'Conc. HNO3 (Xanthoproteic)',
      ['Egg Albumin Test', 'Egg albumin', 'Yellow precipitate -> Orange with NH4OH', 'Contains tyrosine and tryptophan.', 'Easy', 'NEET'],
      ['Tyrosine vs Alanine', 'Tyrosine vs Alanine', 'Tyrosine turns yellow/orange; Alanine does not', 'Aromatic ring undergoes nitration.', 'Easy', 'NEET'],
      ['Skin Staining', 'Keratin + conc. HNO3', 'Yellow stain', 'Nitration of aromatic residues in skin protein.', 'Easy', 'NEET']
    ),
    ncertClass: '12',
    ncertChapter: 'Biomolecules',
    difficulty: 'Easy',
    sourceReferences: ['NCERT Lab Manual'],
  }),

  // 293. Hg(NO3)2 / HNO3 (Millon's Test)
  buildReagent({
    reagentId: 'millons-reagent',
    name: "Millon's Reagent",
    formula: 'Hg(NO3)2 + Hg2(NO3)2 in HNO3',
    abbreviation: "Millon's Reagent",
    category: 'Special Reagents',
    redoxProperty: 'Oxidising',
    reactionType: ["Millon's Test", 'Tyrosine Detection'],
    compatibleFunctionalGroups: ['Tyrosine', 'Monohydric Phenol'],
    transformations: [
      { substrate: 'Tyrosine-containing protein', product: 'White ppt turning brick-red on heating', condition: "Millon's reagent, Δ" },
      { substrate: 'Phenylalanine / Tryptophan', product: 'Negative (no phenolic -OH)', condition: "Millon's reagent" },
    ],
    reactionConditions: ['Mercuric/mercurous nitrate in HNO3', 'Heat gently'],
    mechanismSummary: 'Nitration/mercuration of the phenolic ring of tyrosine forms a red mercury-phenolate complex on heating.',
    chemoselectivity: 'Specific ONLY for tyrosine (phenolic -OH); phenylalanine and tryptophan test negative! Gelatin (no Tyr) also tests negative.',
    regioselectivity: 'Ortho to phenolic -OH.',
    stereoselectivity: 'N/A.',
    exceptions: ['High Cl- concentration interferes by precipitating Hg2Cl2.'],
    commonExamTraps: ['Thinking tryptophan or phenylalanine gives a positive Millon’s test—ONLY tyrosine (phenolic -OH) is positive!'],
    examples: makeQuickExamples(
      "Millon's Reagent",
      ['Tyrosine Specific Test', 'Tyrosine', 'Brick-red precipitate on heating', 'Phenolic ring chelates Hg2+.', 'Easy', 'NEET'],
      ['Tyrosine vs Phenylalanine', 'Tyrosine vs Phenylalanine', 'Tyrosine: red ppt; Phenylalanine: negative', 'Distinguishes phenolic Tyr from non-phenolic Phe.', 'Moderate', 'JEE_MAIN'],
      ['Gelatin Negative Test', 'Gelatin protein', 'Negative', 'Gelatin is deficient in tyrosine.', 'Easy', 'NEET']
    ),
    ncertClass: '12',
    ncertChapter: 'Biomolecules',
    difficulty: 'Easy',
    sourceReferences: ['Biochemistry / NCERT Lab Manual'],
  }),

  // 294. I2 / KI solution (Starch / Glycogen Test)
  buildReagent({
    reagentId: 'iodine-ki-starch-test',
    name: 'Iodine–Potassium Iodide Solution',
    formula: 'I2 / KI (aq.)',
    abbreviation: 'I2 / KI (aq.)',
    category: 'Special Reagents',
    redoxProperty: 'Neutral',
    reactionType: ['Polysaccharide Identification Test'],
    compatibleFunctionalGroups: ['Amylose (Starch)', 'Amylopectin', 'Glycogen'],
    transformations: [
      { substrate: 'Amylose (starch)', product: 'Deep blue-black helical inclusion complex', condition: 'Aq. I2/KI, RT (fades on heating, returns on cooling)' },
      { substrate: 'Glycogen / Amylopectin', product: 'Reddish-brown / purple-red complex', condition: 'Aq. I2/KI, RT' },
    ],
    reactionConditions: ['Dilute aqueous I2 in KI (I3-)', 'Room temperature'],
    mechanismSummary: 'Linear α-(1→4) helical amylose coils trap polyiodide chains (I3- / I5-) inside their hydrophobic cavity to give a deep blue-black charge-transfer complex; branched glycogen/amylopectin have shorter helices and give reddish-brown.',
    chemoselectivity: 'Cellulose (β-1,4 linear sheets, no helix) gives NO blue color.',
    regioselectivity: 'Helical cavity inclusion.',
    stereoselectivity: 'Requires α-(1→4) glycosidic helix.',
    exceptions: ['Heating uncoils the amylose helix (color disappears), and cooling restores the blue-black color!'],
    commonExamTraps: ['Thinking cellulose gives blue color with I2/KI—only α-linked amylose forms the helix!'],
    examples: makeQuickExamples(
      'I2 / KI (aq.)',
      ['Starch vs Cellulose', 'Amylose vs Cellulose', 'Amylose gives blue-black; Cellulose gives no color', 'α-(1→4) helix traps I3-.', 'Easy', 'NEET'],
      ['Glycogen Color', 'Glycogen', 'Reddish-brown color', 'Highly branched α-(1→6) chains form shorter helices.', 'Easy', 'NEET'],
      ['Effect of Heating', 'Starch-I2 complex heated to 80 °C', 'Blue color disappears; returns on cooling', 'Reversible thermal uncoiling of helix.', 'Moderate', 'JEE_MAIN']
    ),
    ncertClass: '12',
    ncertChapter: 'Biomolecules',
    difficulty: 'Easy',
    sourceReferences: ['NCERT Class 12 Chemistry'],
  }),

  // 295. CH3OH / dry HCl (Glycoside Formation)
  buildReagent({
    reagentId: 'meoh-dry-hcl-glycoside',
    name: 'Methanol + Dry HCl (Glycoside Synthesis)',
    formula: 'CH3OH / dry HCl',
    abbreviation: 'MeOH / dry HCl',
    category: 'Special Reagents',
    redoxProperty: 'Acidic',
    reactionType: ['Fischer Glycosidation', 'Acetal Formation'],
    compatibleFunctionalGroups: ['Cyclic Monosaccharide (Hemiacetal)'],
    transformations: [
      { substrate: 'D-Glucose', product: 'Methyl α- and β-D-glucopyranoside (non-reducing)', condition: 'Dry MeOH, HCl (g), Δ' },
      { substrate: 'Methyl α-D-glucoside + Tollens’', product: 'No silver mirror (non-reducing acetal)', condition: 'Tollens’ reagent' },
    ],
    reactionConditions: ['Anhydrous CH3OH + dry HCl gas', 'Reflux'],
    mechanismSummary: 'Converts ONLY the anomeric hemiacetal -OH (C-1) into a methyl acetal (glycoside) via an oxocarbenium ion, leaving the other four -OH groups untouched. Methyl glucosides no longer mutarotate and are non-reducing!',
    chemoselectivity: 'Selective for the anomeric C-1 -OH (does not methylate C-2, C-3, C-4, C-6 -OH).',
    regioselectivity: 'C-1 anomeric carbon only.',
    stereoselectivity: 'Thermodynamic anomeric effect favors methyl α-D-glucopyranoside (~66%) over β (~33%).',
    exceptions: ['Unlike Tollens/Fehling-positive glucose, methyl α/β-D-glucosides do NOT reduce Tollens’ or Fehling’s reagents!'],
    commonExamTraps: ['Thinking methyl α-D-glucoside mutarotates or reduces Tollens’ reagent—locking the anomeric acetal stops mutarotation and reducing behavior!'],
    examples: makeQuickExamples(
      'MeOH / dry HCl',
      ['Glucose to Methyl Glucosides', 'D-Glucose', 'Methyl α- and β-D-glucopyranoside', 'Anomeric effect favors α-anomer.', 'Moderate', 'JEE_MAIN'],
      ['Loss of Mutarotation', 'Methyl α-D-glucopyranoside in H2O', 'No mutarotation; negative Tollens’ test', 'Acetal is stable in neutral/basic water.', 'Moderate', 'JEE_MAIN'],
      ['Contrast with Me2SO4 / NaOH', 'Methyl α-D-glucoside + Me2SO4/NaOH', 'Methyl 2,3,4,6-tetra-O-methyl-α-D-glucoside', 'Exhaustive methylation hits remaining four -OH groups.', 'Difficult', 'JEE_ADVANCED']
    ),
    ncertClass: '12',
    ncertChapter: 'Biomolecules',
    difficulty: 'Moderate',
    sourceReferences: ['Morrison & Boyd'],
  }),

  // 296. Ac2O / Pyridine (Exhaustive Acetylation of Carbohydrates)
  buildReagent({
    reagentId: 'ac2o-pyridine-glucose',
    name: 'Acetic Anhydride + Pyridine (Carbohydrate Acetylation)',
    formula: '(CH3CO)2O / Pyridine',
    abbreviation: 'Ac2O / Pyridine',
    category: 'Special Reagents',
    redoxProperty: 'Electrophilic',
    reactionType: ['Exhaustive Acetylation', 'Structure Elucidation of Glucose'],
    compatibleFunctionalGroups: ['Monosaccharide', 'Alcohol', 'Amine'],
    transformations: [
      { substrate: 'D-Glucose', product: 'D-Glucose pentaacetate (5 -OAc groups)', condition: 'Excess Ac2O / Pyridine' },
      { substrate: 'D-Gluconic acid', product: 'Tetra-O-acetyl-D-gluconic acid? (lactone) / confirms 5 -OH in glucose', condition: 'Ac2O / Pyridine' },
    ],
    reactionConditions: ['Excess Ac2O + Pyridine', '0–25 °C'],
    mechanismSummary: 'Exhaustively acetylates all five -OH groups of D-glucose (including the anomeric -OH), forming glucose pentaacetate; confirms the presence of 5 -OH groups in glucose.',
    chemoselectivity: 'Acetylates all 1°, 2°, and anomeric -OH groups cleanly without ring opening.',
    regioselectivity: 'O-Acetylation at every free -OH.',
    stereoselectivity: 'α-D-Glucose gives α-pentaacetate; β-D-glucose gives β-pentaacetate at 0 °C.',
    exceptions: ['Glucose pentaacetate does NOT react with NH2OH (confirming absence of free -CHO in the cyclic form!).'],
    commonExamTraps: ['Forgetting the NCERT proof: glucose pentaacetate fails to react with NH2OH, proving the C-1 -OH is part of the cyclic hemiacetal!'],
    examples: makeQuickExamples(
      'Ac2O / Pyridine',
      ['Glucose Pentaacetate Formation', 'D-Glucose', 'Glucose pentaacetate (consumes 5 mol Ac2O)', 'Proves presence of 5 -OH groups.', 'Easy', 'NEET'],
      ['Proof of Cyclic Structure', 'Glucose pentaacetate + NH2OH', 'No oxime formed', 'Absence of free -CHO group.', 'Easy', 'NEET'],
      ['Sucrose Octaacetate', 'Sucrose + excess Ac2O / Py', 'Sucrose octaacetate', 'Confirms 8 free -OH groups in sucrose.', 'Moderate', 'JEE_MAIN']
    ),
    ncertClass: '12',
    ncertChapter: 'Biomolecules',
    difficulty: 'Easy',
    sourceReferences: ['NCERT Class 12 Chemistry'],
  }),

  // 297. NH2OH (Hydroxylamine)
  buildReagent({
    reagentId: 'nh2oh-oxime',
    name: 'Hydroxylamine',
    formula: 'NH2OH·HCl / NaOAc',
    abbreviation: 'NH2OH',
    category: 'Special Reagents',
    redoxProperty: 'Nucleophilic',
    reactionType: ['Oxime Formation', 'Carbonyl Confirmation in Glucose'],
    compatibleFunctionalGroups: ['Aldehyde', 'Ketone', 'Aldose'],
    transformations: [
      { substrate: 'Aldehyde / Ketone', product: 'Oxime (R2C=N-OH) + H2O', condition: 'NH2OH·HCl / pH 4.5' },
      { substrate: 'D-Glucose', product: 'D-Glucose oxime (confirms C=O)', condition: 'NH2OH, H2O' },
    ],
    reactionConditions: ['NH2OH·HCl + NaOAc buffer (pH ~4.5)'],
    mechanismSummary: 'Weakly acidic buffer (pH 4.5) protonates C=O for nucleophilic attack by NH2OH without protonating all NH2OH, yielding crystalline oximes; in glucose, confirms the presence of a carbonyl group.',
    chemoselectivity: 'Reacts with free/equilibrating carbonyls (glucose reacts, glucose pentaacetate does NOT).',
    regioselectivity: 'Condenses at C=O.',
    stereoselectivity: 'Unsymmetrical ketones give E/Z oxime isomers.',
    exceptions: ['Optimal pH is ~4.5; too acidic protonates NH2OH to unreactive NH3OH+, while too basic fails to activate C=O.'],
    commonExamTraps: ['Thinking oxime formation runs best at pH 1—optimum pH is ~4.5!'],
    examples: makeQuickExamples(
      'NH2OH',
      ['Glucose Carbonyl Proof', 'D-Glucose', 'Glucose oxime', 'NCERT proof that glucose contains a C=O group.', 'Easy', 'NEET'],
      ['Optimum pH for Oxime Formation', 'Acetophenone + NH2OH·HCl', 'Acetophenone oxime (fastest at pH 4.5)', 'Balances C=O protonation and free NH2OH.', 'Moderate', 'JEE_MAIN'],
      ['Wohl Degradation Step 1', 'D-Glucose -> Oxime -> (Ac2O) ->', 'Pentaacetylglucononitrile', 'Used to shorten aldoses by 1 carbon.', 'Difficult', 'JEE_ADVANCED']
    ),
    ncertClass: '12',
    ncertChapter: 'Biomolecules',
    difficulty: 'Easy',
    sourceReferences: ['NCERT Class 12 Chemistry'],
  }),

  // 298. NaBH4 on Aldoses (Alditol Synthesis)
  buildReagent({
    reagentId: 'nabh4-aldose-alditol',
    name: 'Sodium Borohydride (Aldose to Alditol)',
    formula: 'NaBH4 / H2O (on Carbohydrates)',
    abbreviation: 'NaBH4 (on Aldoses)',
    category: 'Reducing Agents',
    redoxProperty: 'Reducing',
    reactionType: ['Aldose Reduction to Alditol'],
    compatibleFunctionalGroups: ['Aldose', 'Ketose'],
    transformations: [
      { substrate: 'D-Glucose', product: 'D-Glucitol (Sorbitol, optically active)', condition: 'NaBH4, H2O, RT' },
      { substrate: 'D-Fructose', product: 'D-Glucitol + D-Mannitol (C-2 epimers)', condition: 'NaBH4, H2O' },
    ],
    reactionConditions: ['Aqueous NaBH4', '0–25 °C'],
    mechanismSummary: 'Reduces the open-chain aldehyde/ketone form of monosaccharides in water to polyhydric alcohols (alditols); D-galactose and D-allose give optically INACTIVE meso-alditols.',
    chemoselectivity: 'Leaves all existing stereocenters untouched; non-reducing glycosides (sucrose) are unreactive.',
    regioselectivity: 'Reduces C-1 (aldose) or C-2 (ketose).',
    stereoselectivity: 'Aldose gives a single alditol; ketose gives a pair of C-2 epimeric alditols.',
    exceptions: ['D-Galactose -> Dulcitol (meso, optically inactive); D-Glucose -> Sorbitol (optically active).'],
    commonExamTraps: ['Thinking D-glucose gives an optically inactive meso-alditol—D-glucose gives optically ACTIVE D-glucitol, whereas D-galactose gives meso-galactitol!'],
    examples: makeQuickExamples(
      'NaBH4 (on Aldoses)',
      ['D-Glucose to Sorbitol', 'D-Glucose', 'D-Glucitol (Sorbitol, optically active)', 'C-1 -CHO becomes -CH2OH.', 'Easy', 'NEET'],
      ['D-Galactose to meso-Galactitol', 'D-Galactose', 'Galactitol (meso, optically inactive)', 'Symmetric ends create an internal mirror plane.', 'Difficult', 'JEE_ADVANCED'],
      ['D-Fructose Reduction', 'D-Fructose', 'Mixture of D-Glucitol + D-Mannitol', 'New chiral center forms at C-2.', 'Moderate', 'JEE_MAIN']
    ),
    ncertClass: '12',
    ncertChapter: 'Biomolecules',
    difficulty: 'Easy',
    sourceReferences: ['Morrison & Boyd', 'NCERT Class 12 Biomolecules'],
  }),

  // 299. Sanger's Reagent (2,4-DNFB)
  buildReagent({
    reagentId: 'sangers-reagent-dnfb',
    name: "Sanger's Reagent (2,4-Dinitrofluorobenzene)",
    formula: '2,4-(NO2)2C6H3F',
    abbreviation: "Sanger's Reagent (2,4-DNFB)",
    category: 'Special Reagents',
    redoxProperty: 'Electrophilic',
    reactionType: ['SNAr', 'N-Terminal Amino Acid Sequencing'],
    compatibleFunctionalGroups: ['N-Terminal Polypeptide', 'Amine'],
    transformations: [
      { substrate: 'Polypeptide + 1. 2,4-DNFB, 2. 6M HCl, Δ', product: 'Yellow DNP-N-terminal amino acid + free remaining amino acids', condition: '1. NaHCO3, 2. 6M HCl, 110 °C' },
      { substrate: 'Free amino acid / amine', product: 'Yellow DNP-amino acid derivative', condition: '2,4-DNFB, NaHCO3, aq. EtOH' },
    ],
    reactionConditions: ['1. Mild base (NaHCO3)', '2. Total acid hydrolysis (6M HCl, Δ)'],
    mechanismSummary: 'Two strongly electron-withdrawing -NO2 groups activate C–F toward fast SNAr displacement by the free N-terminal -NH2 of a peptide. Total acid hydrolysis cleaves all peptide bonds, leaving the yellow DNP-labeled N-terminal amino acid intact.',
    chemoselectivity: 'Labels ONLY the N-terminal amino acid (plus ε-NH2 of lysine if present).',
    regioselectivity: 'SNAr ipso at C–F.',
    stereoselectivity: 'Retains amino acid configuration.',
    exceptions: ['Total acid hydrolysis destroys the rest of the peptide chain (unlike Edman’s reagent, which allows sequential cycles).'],
    commonExamTraps: ["Confusing Sanger's reagent (destroys peptide during 6M HCl hydrolysis) with Edman's reagent (cleaves only N-terminal residue, leaving rest of peptide intact)."],
    examples: makeQuickExamples(
      "Sanger's Reagent (2,4-DNFB)",
      ['N-Terminal Identification of Ala-Gly-Val', 'Ala-Gly-Val', 'DNP-Ala + Gly + Val', 'SNAr labels N-terminal Ala before hydrolysis.', 'Moderate', 'JEE_MAIN'],
      ['Why Fluorine is Best in SNAr', '2,4-DNFB vs 2,4-DNCB', '2,4-DNFB reacts much faster', 'Rate-determining Meisenheimer addition is fastest for electronegative -F.', 'Moderate', 'JEE_ADVANCED'],
      ['Comparison with Edman', 'Peptide sequencing', 'Sanger identifies only 1st residue; Edman sequences sequentially', '6M HCl hydrolyzes all internal peptide bonds.', 'Moderate', 'JEE_MAIN']
    ),
    isAdvanced: true,
    ncertClass: '12',
    ncertChapter: 'Biomolecules',
    difficulty: 'Moderate',
    sourceReferences: ['Morrison & Boyd', 'Lehninger Biochemistry'],
  }),

  // 300. PhN=C=S (Edman's Reagent)
  buildReagent({
    reagentId: 'edmans-reagent-pitc',
    name: "Edman's Reagent (Phenyl Isothiocyanate)",
    formula: 'C6H5N=C=S',
    abbreviation: "Edman's Reagent (PITC)",
    category: 'Special Reagents',
    redoxProperty: 'Electrophilic',
    reactionType: ['Edman Degradation', 'Sequential Peptide Sequencing'],
    compatibleFunctionalGroups: ['N-Terminal Polypeptide'],
    transformations: [
      { substrate: 'Peptide (AA1-AA2-...-AAn)', product: 'PTH-AA1 + intact shortened peptide (AA2-...-AAn)', condition: '1. PhN=C=S (pH 8–9), 2. CF3COOH (anhydrous)' },
      { substrate: 'N-Blocked peptide (Ac-AA1-...)', product: 'No reaction (requires free -NH2)', condition: 'PhN=C=S, pH 8–9' },
    ],
    reactionConditions: ['1. Mild base (pH 8–9)', '2. Anhydrous TFA (cleaves only 1st peptide bond)'],
    mechanismSummary: 'N-Terminal -NH2 attacks PITC to form a phenylthiourea; anhydrous TFA triggers intramolecular cyclization of sulfur onto the first peptide carbonyl, selectively cleaving ONLY the N-terminal amino acid as a phenylthiohydantoin (PTH) while leaving the remaining peptide intact for the next cycle!',
    chemoselectivity: 'Selective sequential cleavage of the N-terminal residue without hydrolyzing internal amide bonds.',
    regioselectivity: 'N-Terminal amino acid only.',
    stereoselectivity: 'PTH derivative analyzed by HPLC.',
    exceptions: ['Fails if the N-terminus is blocked (e.g., N-acetylated or pyroglutamate).'],
    commonExamTraps: ["Thinking Edman's reagent uses 6M HCl like Sanger's—it uses mild anhydrous TFA so the remaining peptide stays intact!"],
    examples: makeQuickExamples(
      "Edman's Reagent (PITC)",
      ['Sequential Cleavage of Ala-Gly-Val', 'Ala-Gly-Val', 'PTH-Ala + intact Gly-Val', 'Remaining dipeptide can enter cycle 2.', 'Moderate', 'JEE_MAIN'],
      ['PTH Derivative Formation', 'N-Terminal residue + PhNCS + TFA', 'Phenylthiohydantoin (PTH-amino acid)', 'Identified by chromatography.', 'Difficult', 'JEE_ADVANCED'],
      ['Blocked N-Terminus', 'Ac-Ala-Gly-Val', 'No reaction', 'Requires a free nucleophilic N-terminal -NH2.', 'Difficult', 'JEE_ADVANCED']
    ),
    isAdvanced: true,
    ncertClass: '12',
    ncertChapter: 'Biomolecules',
    difficulty: 'Difficult',
    sourceReferences: ['Lehninger Biochemistry', 'Clayden Organic Chemistry'],
  }),
];
