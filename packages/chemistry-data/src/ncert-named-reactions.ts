import type {
  ChapterName,
  DifficultyLevel,
  ExamType,
  NamedReaction,
  ReactionCategory,
  SolvedExample,
  SyllabusMapping,
} from '@organic/shared-types';

const NOW = '2026-12-08T00:00:00.000Z';

interface ReactionSeedSpec {
  reactionId: string;
  name: string;
  aliases: string[];
  chapter: ChapterName;
  category: ReactionCategory;
  reactants: string[];
  reagents: string[];
  catalysts?: string[];
  conditions: string[];
  products: string[];
  equation: string;
  mechanismSummary: string;
  electronMovement: string;
  intermediates: string[];
  rds?: string;
  stereochemistry?: string;
  steps: Array<{ title: string; description: string; intermediate?: string }>;
  examples: Array<{
    title: string;
    question: string;
    reactant: string;
    reagent: string;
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
  limitations: string[];
  exceptions: string[];
  observations: string[];
  ncertClass: '11' | '12';
  ncertChapter: string;
  difficulty: DifficultyLevel;
  sourceReferences: string[];
}

function buildReaction(spec: ReactionSeedSpec): NamedReaction {
  const examples: SolvedExample[] = spec.examples.map((ex, i) => ({
    exampleId: `${spec.reactionId}-ex-${i + 1}`,
    title: ex.title,
    question: ex.question,
    reactant: ex.reactant,
    reagent: ex.reagent,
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

  const syllabusMapping: SyllabusMapping = {
    neet: true,
    jeeMain: true,
    jeeAdvanced: true,
    isAdvancedEnrichment: false,
    ncertClass: spec.ncertClass,
    ncertChapter: spec.ncertChapter,
  };

  return {
    reactionId: spec.reactionId,
    name: spec.name,
    aliases: spec.aliases,
    chapter: spec.chapter,
    category: spec.category,
    reactants: spec.reactants,
    reagents: spec.reagents,
    catalysts: spec.catalysts ?? [],
    conditions: spec.conditions,
    products: spec.products,
    equation: spec.equation,
    structures: {
      reactantDiagram: {
        title: spec.reactants[0],
        width: 240,
        height: 80,
        nodes: [{ id: 'r1', label: spec.reactants[0].slice(0, 28), x: 120, y: 40 }],
        bonds: [],
      },
      productDiagram: {
        title: spec.products[0],
        width: 240,
        height: 80,
        nodes: [{ id: 'p1', label: spec.products[0].slice(0, 28), x: 120, y: 40 }],
        bonds: [],
      },
    },
    mechanism: {
      summary: spec.mechanismSummary,
      electronMovement: spec.electronMovement,
      intermediates: spec.intermediates,
      rateDeterminingStep: spec.rds,
      stereochemistry: spec.stereochemistry,
      steps: spec.steps.map((s, idx) => ({
        stepNumber: idx + 1,
        title: s.title,
        description: s.description,
        electronMovement: spec.electronMovement,
        intermediate: s.intermediate,
      })),
    },
    examples,
    limitations: spec.limitations,
    exceptions: spec.exceptions,
    importantObservations: spec.observations,
    relatedReactions: [],
    syllabusMapping,
    difficulty: spec.difficulty,
    isImportant: true,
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

function makeExamples(
  reagent: string,
  ex1: [string, string, string, string, DifficultyLevel, ExamType],
  ex2: [string, string, string, string, DifficultyLevel, ExamType],
  ex3: [string, string, string, string, DifficultyLevel, ExamType]
): ReactionSeedSpec['examples'] {
  return [ex1, ex2, ex3].map(([title, reactant, expectedProduct, explanation, difficulty, examType]) => ({
    title,
    question: `Predict the major product when ${reactant} undergoes this reaction with ${reagent}.`,
    reactant,
    reagent,
    conditions: reagent,
    expectedProduct,
    equation: `${reactant} --(${reagent})--> ${expectedProduct}`,
    steps: [`Treat ${reactant} with ${reagent}.`, `Major product formed: ${expectedProduct}.`],
    explanation,
    concept: title,
    mistake: `Misidentifying product or stereochemistry for ${reagent}.`,
    difficulty,
    examType,
  }));
}

export const EXTRA_NCERT_REACTIONS: NamedReaction[] = [
  // 1. Kolbe's Electrolysis
  buildReaction({
    reactionId: 'kolbes-electrolysis',
    name: "Kolbe's Electrolysis",
    aliases: ['Kolbe Electrochemical Decarboxylation'],
    chapter: 'Hydrocarbons',
    category: 'Hydrocarbons and Other Reactions',
    reactants: ['Aqueous sodium/potassium carboxylate (RCOONa / RCOOK)'],
    reagents: ['DC Electrolysis (Pt electrodes)'],
    conditions: ['Concentrated aqueous RCOONa/RCOOK', 'Platinum electrodes'],
    products: ['Symmetrical alkane/alkene/alkyne (at anode)', 'CO2 (at anode)', 'H2 + NaOH (at cathode)'],
    equation: '2 CH3COONa + 2 H2O ──(electrolysis)──▶ C2H6 + 2 CO2↑ (anode) + H2↑ + 2 NaOH (cathode)',
    mechanismSummary: 'Anodic oxidation of carboxylate ions gives acyloxy radicals (RCOO•), which decarboxylate to alkyl radicals (R•) and dimerize to symmetrical hydrocarbons (R–R).',
    electronMovement: 'RCOO⁻ - e⁻ → RCOO• → R• + CO2; 2 R• → R–R',
    intermediates: ['Acyloxy radical (RCOO•)', 'Alkyl radical (R•)'],
    rds: 'Single-electron oxidation and decarboxylation at the anode',
    stereochemistry: 'Racemization occurs at chiral α-carbons via planar radical intermediate.',
    steps: [
      { title: 'Anodic Oxidation', description: 'Carboxylate anion loses one electron at the anode to form RCOO•.', intermediate: 'RCOO•' },
      { title: 'Decarboxylation & Coupling', description: 'Loss of CO2 yields R• radicals, which dimerize to R–R.', intermediate: 'R•' },
    ],
    examples: makeExamples(
      'Electrolysis (aq.)',
      ['Ethane from Sodium Acetate', '2 CH3COONa', 'C2H6 + 2 CO2 (anode) + H2 (cathode)', 'Methyl radicals dimerize to ethane.', 'Easy', 'NEET'],
      ['Ethene from Sodium Succinate', 'Sodium succinate', 'CH2=CH2 + 2 CO2', '1,2-diradical closes to ethene.', 'Moderate', 'JEE_MAIN'],
      ['Acetylene from Potassium Maleate', 'Potassium maleate', 'HC≡CH + 2 CO2', 'Vinyl diradical closes to ethyne.', 'Moderate', 'JEE_MAIN']
    ),
    limitations: ['Methane (CH4) cannot be prepared by Kolbe electrolysis.'],
    exceptions: ['2°/3° carboxylates give significant alkene/ester side products.'],
    observations: ['Solution becomes increasingly basic (pH rises) as NaOH forms at the cathode.'],
    ncertClass: '11',
    ncertChapter: 'Hydrocarbons',
    difficulty: 'Easy',
    sourceReferences: ['NCERT Class 11 Chemistry'],
  }),

  // 2. Sabatier–Senderens Reaction
  buildReaction({
    reactionId: 'sabatier-senderens',
    name: 'Sabatier–Senderens Reaction',
    aliases: ['Catalytic Hydrogenation'],
    chapter: 'Hydrocarbons',
    category: 'Hydrocarbons and Other Reactions',
    reactants: ['Alkene or Alkyne'],
    reagents: ['H2 gas'],
    catalysts: ['Finely divided Ni, Pd, or Pt'],
    conditions: ['523–573 K (for Ni) or RT (for Pd/Pt)'],
    products: ['Alkane'],
    equation: 'CH2=CH2 + H2 ──(Ni, Δ)──▶ CH3-CH3',
    mechanismSummary: 'Both H2 and the unsaturated π-bond adsorb onto the metal catalyst surface, delivering two hydrogen atoms to the same face (syn-addition).',
    electronMovement: 'Surface-mediated concerted syn-transfer of H atoms across π-bond.',
    intermediates: ['Metal-hydride and π-adsorbed alkene complex'],
    stereochemistry: 'Strict syn-addition of H2.',
    steps: [
      { title: 'Chemisorption', description: 'H2 dissociates on Ni/Pd/Pt surface while alkene coordinates.' },
      { title: 'Syn-Hydrogenation', description: 'Two H atoms transfer sequentially to the same face, releasing alkane.' },
    ],
    examples: makeExamples(
      'H2 / Ni, Δ',
      ['Ethene to Ethane', 'CH2=CH2', 'CH3CH3', 'Standard catalytic hydrogenation.', 'Easy', 'NEET'],
      ['Propyne to Propane', 'CH3C≡CH + 2 H2', 'CH3CH2CH3', 'Complete saturation of triple bond.', 'Easy', 'NEET'],
      ['Syn-Addition on 1,2-Dimethylcyclohexene', '1,2-Dimethylcyclohexene', 'cis-1,2-Dimethylcyclohexane', 'Both H atoms add from the same face.', 'Moderate', 'JEE_MAIN']
    ),
    limitations: ['Cannot stop cleanly at the alkene stage from an alkyne without poisoning (use Lindlar catalyst).'],
    exceptions: ['Tetrasubstituted hindered alkenes hydrogenate slowly over Ni.'],
    observations: ['Exothermic reaction; heat of hydrogenation measures alkene stability.'],
    ncertClass: '11',
    ncertChapter: 'Hydrocarbons',
    difficulty: 'Easy',
    sourceReferences: ['NCERT Class 11 Chemistry'],
  }),

  // 3. Birch Reduction
  buildReaction({
    reactionId: 'birch-reduction',
    name: 'Birch Reduction',
    aliases: ['Dissolving Metal Reduction'],
    chapter: 'Hydrocarbons',
    category: 'Reduction Reactions',
    reactants: ['Internal alkyne or Arene'],
    reagents: ['Na or Li / liquid NH3', 'EtOH or t-BuOH (for arenes)'],
    conditions: ['-33 °C (liquid NH3)'],
    products: ['trans-Alkene (from internal alkyne)', '1,4-Cyclohexadiene (from benzene)'],
    equation: 'CH3C≡CCH3 ──(Na / liq. NH3)──▶ trans-CH3CH=CHCH3',
    mechanismSummary: 'Solvated electrons transfer to the π* orbital to form a radical anion, which adopts the less hindered trans geometry (for alkynes) before protonation; on arenes, EDGs stay on double-bond carbons while EWGs sit on sp3 carbons.',
    electronMovement: 'e⁻ transfer → radical anion → protonation by NH3/EtOH → 2nd e⁻ → protonation.',
    intermediates: ['Vinyl radical anion', 'Cyclohexadienyl radical & anion'],
    stereochemistry: 'Anti-addition gives trans-alkenes from internal alkynes.',
    steps: [
      { title: 'Electron Transfer', description: 'Solvated electron forms trans-vinyl radical anion.', intermediate: 'trans-[R-C•=C⁻-R]' },
      { title: 'Protonation & Second Reduction', description: 'Sequential protonation and reduction yield the trans-alkene.' },
    ],
    examples: makeExamples(
      'Na / liq. NH3',
      ['But-2-yne to trans-But-2-ene', 'CH3C≡CCH3', 'trans-But-2-ene', 'Anti-addition avoids steric clash.', 'Easy', 'NEET'],
      ['Anisole Birch Reduction', 'Anisole (PhOCH3)', '1-Methoxycyclohexa-1,4-diene', 'EDG (-OMe) remains on sp2 alkene carbon.', 'Difficult', 'JEE_ADVANCED'],
      ['Benzoic Acid Birch Reduction', 'PhCOOH', 'Cyclohexa-2,5-diene-1-carboxylic acid', 'EWG (-COOH) sits on reduced sp3 carbon.', 'Difficult', 'JEE_ADVANCED']
    ),
    limitations: ['Terminal alkynes are deprotonated to acetylides instead of being reduced unless NH4Cl is added.'],
    exceptions: ['Terminal alkynes fail to reduce under standard Na/NH3 without proton source.'],
    observations: ['Deep blue color of solvated electrons discharges upon completion.'],
    ncertClass: '11',
    ncertChapter: 'Hydrocarbons',
    difficulty: 'Moderate',
    sourceReferences: ['NCERT Class 11 Chemistry', 'Clayden Organic Chemistry'],
  }),

  // 4. Lindlar's Reduction
  buildReaction({
    reactionId: 'lindlar-reduction',
    name: "Lindlar's Reduction",
    aliases: ['Poisoned Palladium Hydrogenation'],
    chapter: 'Hydrocarbons',
    category: 'Reduction Reactions',
    reactants: ['Alkyne'],
    reagents: ['H2', 'Pd-CaCO3 poisoned with Pb(OAc)2 / quinoline (or Pd-BaSO4, S)'],
    catalysts: ["Lindlar's catalyst"],
    conditions: ['Room temperature, 1 atm H2'],
    products: ['cis-Alkene (Z-alkene)'],
    equation: 'CH3C≡CCH3 + H2 ──(Lindlar cat.)──▶ cis-CH3CH=CHCH3',
    mechanismSummary: 'Catalyst poisoning lowers Pd activity so it hydrogenates alkynes rapidly via syn-addition on the metal surface, then stops cleanly at the cis-alkene without over-reduction to alkane.',
    electronMovement: 'Surface syn-delivery of two H atoms to the alkyne π-bond.',
    intermediates: ['Surface-bound vinyl palladium species'],
    stereochemistry: 'Strict syn-addition yielding cis-(Z)-alkenes.',
    steps: [
      { title: 'Alkyne Adsorption', description: 'Triple bond binds strongly to poisoned Pd surface.' },
      { title: 'Syn-Hydrogenation', description: 'Delivers both H atoms to the same face, releasing cis-alkene.' },
    ],
    examples: makeExamples(
      "H2 / Lindlar's catalyst",
      ['But-2-yne to cis-But-2-ene', 'CH3C≡CCH3', 'cis-But-2-ene', 'Classic syn-partial reduction.', 'Easy', 'NEET'],
      ['Diphenylacetylene Reduction', 'PhC≡CPh', '(Z)-Stilbene', 'Selective cis-alkene synthesis.', 'Moderate', 'JEE_MAIN'],
      ['Terminal Alkyne to Alkene', 'Hex-1-yne', 'Hex-1-ene', 'Stops cleanly at terminal alkene.', 'Easy', 'JEE_MAIN']
    ),
    limitations: ['Prolonged exposure can slowly over-reduce terminal alkenes.'],
    exceptions: ['Contrast with Birch reduction (Na/liq. NH3) which gives trans-alkenes.'],
    observations: ['Complementary stereoselectivity to Birch reduction.'],
    ncertClass: '11',
    ncertChapter: 'Hydrocarbons',
    difficulty: 'Easy',
    sourceReferences: ['NCERT Class 11 Chemistry'],
  }),

  // 5. Friedel–Crafts Alkylation
  buildReaction({
    reactionId: 'friedel-crafts-alkylation',
    name: 'Friedel–Crafts Alkylation',
    aliases: ['Aromatic Alkylation'],
    chapter: 'Hydrocarbons',
    category: 'Aromatic Chemistry',
    reactants: ['Arene (e.g., Benzene)', 'Alkyl halide (R-X) or Alkene/Alcohol + Lewis acid'],
    reagents: ['Anhydrous AlCl3 (or BF3, FeCl3)'],
    catalysts: ['Anhydrous AlCl3'],
    conditions: ['Anhydrous, 25–60 °C'],
    products: ['Alkylbenzene + HX'],
    equation: 'C6H6 + CH3Cl ──(anhyd. AlCl3)──▶ C6H5CH3 + HCl',
    mechanismSummary: 'AlCl3 generates a carbocation (or polarized complex) that undergoes electrophilic aromatic substitution (EAS). Carbocations rearrange (1° -> 2°/3°) before ring attack.',
    electronMovement: 'R–Cl + AlCl3 → R⁺ AlCl4⁻; Benzene π-bond attacks R⁺ → Arenium ion → Deprotonation.',
    intermediates: ['Carbocation (R⁺)', 'Arenium σ-complex'],
    rds: 'Loss of aromaticity during formation of the arenium σ-complex',
    steps: [
      { title: 'Electrophile Generation', description: 'AlCl3 abstracts X⁻ to form R⁺ (which may rearrange).', intermediate: 'R⁺ AlCl4⁻' },
      { title: 'EAS & Rearomatization', description: 'Ring attacks R⁺, then AlCl4⁻ removes H⁺ to restore aromaticity.' },
    ],
    examples: makeExamples(
      'Anhyd. AlCl3',
      ['Methylation of Benzene', 'C6H6 + CH3Cl', 'Toluene (C6H5CH3)', 'Direct alkylation.', 'Easy', 'NEET'],
      ['Carbocation Rearrangement to Cumene', 'C6H6 + CH3CH2CH2Cl', 'Isopropylbenzene (Cumene, major)', '1,2-Hydride shift forms more stable 2° cation.', 'Easy', 'NEET'],
      ['Failure on Nitrobenzene', 'PhNO2 + CH3Cl', 'No reaction', 'Strongly deactivated rings fail Friedel-Crafts.', 'Easy', 'NEET']
    ),
    limitations: ['Carbocation rearrangement occurs', 'Polyalkylation occurs', 'Fails on -NO2, -COR, -CN, and -NH2 (salts with AlCl3)'],
    exceptions: ['Vinyl and aryl halides do not react.'],
    observations: ['Nitrobenzene is unreactive enough to serve as a solvent for Friedel-Crafts reactions.'],
    ncertClass: '11',
    ncertChapter: 'Hydrocarbons',
    difficulty: 'Easy',
    sourceReferences: ['NCERT Class 11 Chemistry'],
  }),

  // 6. Finkelstein Reaction
  buildReaction({
    reactionId: 'finkelstein-reaction',
    name: 'Finkelstein Reaction',
    aliases: ['Halide Exchange to Alkyl Iodide'],
    chapter: 'Organic Compounds Containing Halogens',
    category: 'Hydrocarbons and Other Reactions',
    reactants: ['Alkyl chloride (R-Cl) or Alkyl bromide (R-Br)'],
    reagents: ['NaI in dry acetone'],
    conditions: ['Dry acetone, warm'],
    products: ['Alkyl iodide (R-I) + NaCl↓ / NaBr↓'],
    equation: 'CH3CH2Br + NaI ──(dry acetone)──▶ CH3CH2I + NaBr↓',
    mechanismSummary: 'SN2 halide exchange driven forward by Le Chatelier’s principle: NaI is soluble in dry acetone whereas NaCl and NaBr precipitate out.',
    electronMovement: 'I⁻ attacks α-carbon from backside, displacing Cl⁻/Br⁻ in one step.',
    intermediates: ['Pentacoordinate SN2 transition state'],
    rds: 'Bimolecular SN2 displacement',
    stereochemistry: '100% Walden inversion at chiral centers.',
    steps: [
      { title: 'Backside Attack', description: 'Nucleophilic I⁻ attacks R–X via SN2.' },
      { title: 'Precipitation', description: 'NaCl/NaBr precipitates in acetone, driving equilibrium to completion.' },
    ],
    examples: makeExamples(
      'NaI / dry acetone',
      ['Bromoethane to Iodoethane', 'CH3CH2Br', 'CH3CH2I + NaBr↓', 'Standard NCERT halide exchange.', 'Easy', 'NEET'],
      ['Walden Inversion', '(R)-2-Bromobutane', '(S)-2-Iodobutane', 'Clean SN2 inversion.', 'Moderate', 'JEE_MAIN'],
      ['3° Halide Failure', '(CH3)3CBr', 'No SN2 product', '3° halides block SN2 backside attack.', 'Moderate', 'JEE_MAIN']
    ),
    limitations: ['Fails for 3° alkyl halides and aryl/vinyl halides.'],
    exceptions: ['Requires dry acetone so NaCl/NaBr remains insoluble.'],
    observations: ['White precipitate of NaCl or NaBr confirms progress.'],
    ncertClass: '12',
    ncertChapter: 'Haloalkanes and Haloarenes',
    difficulty: 'Easy',
    sourceReferences: ['NCERT Class 12 Chemistry'],
  }),

  // 7. Swarts Reaction
  buildReaction({
    reactionId: 'swarts-reaction',
    name: 'Swarts Reaction',
    aliases: ['Alkyl Fluoride Synthesis'],
    chapter: 'Organic Compounds Containing Halogens',
    category: 'Hydrocarbons and Other Reactions',
    reactants: ['Alkyl chloride or bromide (R-Cl / R-Br)'],
    reagents: ['AgF, Hg2F2, CoF2, or SbF3'],
    conditions: ['Heating'],
    products: ['Alkyl fluoride (R-F)'],
    equation: 'CH3Br + AgF ──▶ CH3F + AgBr↓',
    mechanismSummary: 'Heavy-metal fluorides polarize the C–X bond and deliver fluoride to convert alkyl chlorides/bromides into alkyl fluorides (since direct F2 fluorination is explosive).',
    electronMovement: 'Metal-assisted halogen exchange replacing -Cl/-Br with -F.',
    intermediates: ['Metal-halide polarized complex'],
    steps: [
      { title: 'Halide Activation', description: 'Heavy metal cation (Ag⁺/Hg2²⁺) coordinates X⁻.' },
      { title: 'Fluoride Transfer', description: 'Forms strong C–F bond and insoluble AgX.' },
    ],
    examples: makeExamples(
      'AgF',
      ['Bromomethane to Fluoromethane', 'CH3Br', 'CH3F + AgBr', 'Classic NCERT Swarts synthesis.', 'Easy', 'NEET'],
      ['Chloroethane to Fluoroethane', 'CH3CH2Cl + Hg2F2', 'CH3CH2F + Hg2Cl2', 'Mercurous fluoride also works.', 'Easy', 'NEET'],
      ['Freon Synthesis', 'CCl4 + SbF3', 'CCl2F2 (Freon-12)', 'Industrial synthesis of chlorofluorocarbons.', 'Moderate', 'JEE_MAIN']
    ),
    limitations: ['Not suitable for sensitive alcohols (use DAST instead).'],
    exceptions: ['NaF/KF in acetone does NOT work well (unlike NaI in Finkelstein).'],
    observations: ['Best NCERT method for alkyl fluorides.'],
    ncertClass: '12',
    ncertChapter: 'Haloalkanes and Haloarenes',
    difficulty: 'Easy',
    sourceReferences: ['NCERT Class 12 Chemistry'],
  }),

  // 8. Gattermann Reaction
  buildReaction({
    reactionId: 'gattermann-reaction',
    name: 'Gattermann Reaction',
    aliases: ['Copper-Powder Diazonium Halogenation'],
    chapter: 'Organic Compounds Containing Nitrogen',
    category: 'Amines and Nitrogen Chemistry',
    reactants: ['Arenediazonium salt (ArN2+X-)'],
    reagents: ['Cu powder / HCl or HBr'],
    conditions: ['Warming'],
    products: ['Aryl chloride (ArCl) or Aryl bromide (ArBr) + N2'],
    equation: 'C6H5N2+Cl- ──(Cu / HBr)──▶ C6H5Br + N2↑ + CuCl',
    mechanismSummary: 'Modification of Sandmeyer reaction using freshly precipitated copper powder instead of Cu2X2 to replace -N2+ with -Cl or -Br via radical reduction.',
    electronMovement: 'Cu(0) transfers an electron to ArN2⁺ → Ar• + N2 → traps X•/CuX.',
    intermediates: ['Aryl radical (Ar•)'],
    steps: [
      { title: 'Single-Electron Reduction', description: 'Cu reduces ArN2⁺ to Ar• + N2.', intermediate: 'Ar•' },
      { title: 'Halogen Capture', description: 'Ar• captures Cl/Br to form ArX.' },
    ],
    examples: makeExamples(
      'Cu / HBr',
      ['Bromobenzene via Gattermann', 'PhN2+Cl-', 'PhBr + N2↑', 'Uses Cu powder + HBr.', 'Easy', 'NEET'],
      ['Chlorobenzene via Gattermann', 'PhN2+Cl- + Cu / HCl', 'PhCl + N2↑', 'Lower yield than Sandmeyer.', 'Easy', 'NEET'],
      ['p-Chlorotoluene', 'p-CH3C6H4N2+Cl- + Cu / HCl', 'p-Chlorotoluene + N2↑', 'Ipso-substitution.', 'Easy', 'JEE_MAIN']
    ),
    limitations: ['Lower yield than Sandmeyer reaction; does not work for ArI (use KI) or ArF (use HBF4).'],
    exceptions: ['Do not confuse with Gattermann aldehyde synthesis (HCN + HCl / AlCl3).'],
    observations: ['Vigorous evolution of N2 gas.'],
    ncertClass: '12',
    ncertChapter: 'Amines',
    difficulty: 'Easy',
    sourceReferences: ['NCERT Class 12 Chemistry'],
  }),

  // 9. Balz–Schiemann Reaction
  buildReaction({
    reactionId: 'balz-schiemann-reaction',
    name: 'Balz–Schiemann Reaction',
    aliases: ['Aryl Fluoride Synthesis'],
    chapter: 'Organic Compounds Containing Nitrogen',
    category: 'Amines and Nitrogen Chemistry',
    reactants: ['Arenediazonium chloride (ArN2+Cl-)'],
    reagents: ['HBF4 (fluoroboric acid)'],
    conditions: ['1. HBF4 (0 °C), 2. Heat (Δ)'],
    products: ['Aryl fluoride (ArF) + BF3 + N2'],
    equation: 'C6H5N2+Cl- ──(HBF4)──▶ C6H5N2+BF4- ──(Δ)──▶ C6H5F + BF3↑ + N2↑',
    mechanismSummary: 'Precipitation of insoluble arenediazonium tetrafluoroborate followed by gentle thermal decomposition generates an aryl cation that abstracts F- from BF4-.',
    electronMovement: 'ArN2⁺ → Ar⁺ + N2; Ar⁺ + BF4⁻ → Ar–F + BF3.',
    intermediates: ['Arenediazonium tetrafluoroborate (ArN2+BF4-)', 'Aryl cation (Ar+)'],
    steps: [
      { title: 'Salt Precipitation', description: 'HBF4 precipitates dry ArN2+BF4-.', intermediate: 'ArN2+BF4-' },
      { title: 'Thermal Decomposition', description: 'Heating expels N2 and BF3 to yield ArF.' },
    ],
    examples: makeExamples(
      'HBF4, Δ',
      ['Fluorobenzene Synthesis', 'PhN2+Cl-', 'C6H5F + BF3 + N2', 'Standard NCERT route to aryl fluorides.', 'Easy', 'NEET'],
      ['p-Fluorotoluene', 'p-CH3C6H4N2+Cl-', 'p-Fluorotoluene', 'Clean ipso-fluorination.', 'Easy', 'JEE_MAIN'],
      ['4-Nitrofluorobenzene', 'p-O2NC6H4N2+BF4-', '4-Fluoronitrobenzene', 'Key precursor for Sanger-type SNAr substrates.', 'Moderate', 'JEE_MAIN']
    ),
    limitations: ['Dry diazonium fluoroborate salts can decompose vigorously if overheated.'],
    exceptions: ['Cannot be replaced by HF/KF directly.'],
    observations: ['Only reliable NCERT method for introducing -F onto a benzene ring.'],
    ncertClass: '12',
    ncertChapter: 'Haloalkanes and Haloarenes',
    difficulty: 'Easy',
    sourceReferences: ['NCERT Class 12 Chemistry'],
  }),

  // 10. Wurtz–Fittig Reaction
  buildReaction({
    reactionId: 'wurtz-fittig-reaction',
    name: 'Wurtz–Fittig Reaction',
    aliases: ['Aryl-Alkyl Coupling'],
    chapter: 'Organic Compounds Containing Halogens',
    category: 'Aromatic Chemistry',
    reactants: ['Aryl halide (Ar-X)', '1° Alkyl halide (R-X)'],
    reagents: ['Na metal in dry ether'],
    conditions: ['Strictly anhydrous diethyl ether'],
    products: ['Alkylbenzene (Ar-R) + 2 NaX'],
    equation: 'C6H5Br + CH3Br + 2 Na ──(dry ether)──▶ C6H5CH3 + 2 NaBr',
    mechanismSummary: 'Na reduces Ar–X faster to arylsodium (ArNa), which attacks R–X via SN2 (plus radical coupling) to give alkylarenes cleanly.',
    electronMovement: 'ArBr + 2 Na → Ar⁻Na⁺ + NaBr; Ar⁻ + R–Br → Ar–R + Br⁻.',
    intermediates: ['Arylsodium (ArNa)', 'Aryl/alkyl radicals'],
    steps: [
      { title: 'Organosodium Formation', description: 'Na converts aryl halide to ArNa.', intermediate: 'ArNa' },
      { title: 'Cross-Coupling', description: 'ArNa displaces halide from 1° RX to form Ar–R.' },
    ],
    examples: makeExamples(
      'Na / dry ether',
      ['Toluene from Bromobenzene', 'PhBr + CH3Br', 'PhCH3 + 2 NaBr', 'Standard NCERT synthesis.', 'Easy', 'NEET'],
      ['Ethylbenzene', 'PhCl + CH3CH2Cl', 'PhCH2CH3 + 2 NaCl', 'Clean cross-coupling.', 'Easy', 'NEET'],
      ['Minor Side Products', 'PhBr + MeBr + Na', 'Toluene (major) + Biphenyl + Ethane (minor)', 'Self-coupling occurs in small amounts.', 'Moderate', 'JEE_MAIN']
    ),
    limitations: ['3° alkyl halides undergo elimination instead of coupling.'],
    exceptions: ['Fails in presence of moisture.'],
    observations: ['More selective than unsymmetrical Wurtz coupling.'],
    ncertClass: '12',
    ncertChapter: 'Haloalkanes and Haloarenes',
    difficulty: 'Easy',
    sourceReferences: ['NCERT Class 12 Chemistry'],
  }),

  // 11. Fittig Reaction
  buildReaction({
    reactionId: 'fittig-reaction',
    name: 'Fittig Reaction',
    aliases: ['Aryl-Aryl Coupling'],
    chapter: 'Organic Compounds Containing Halogens',
    category: 'Aromatic Chemistry',
    reactants: ['2 equivalents Aryl halide (Ar-X)'],
    reagents: ['Na metal in dry ether'],
    conditions: ['Strictly anhydrous diethyl ether'],
    products: ['Biaryl (Ar-Ar, e.g. Biphenyl) + 2 NaX'],
    equation: '2 C6H5Cl + 2 Na ──(dry ether)──▶ C6H5-C6H5 + 2 NaCl',
    mechanismSummary: 'Sodium metal couples two aryl halides via arylsodium/radical intermediates in dry ether to form symmetrical biaryls.',
    electronMovement: '2 Ar–X + 2 Na → Ar–Ar + 2 NaX.',
    intermediates: ['Aryl radical (Ar•)', 'Arylsodium (ArNa)'],
    steps: [
      { title: 'Metalation', description: 'Na transfers electrons to Ar–X.' },
      { title: 'Biaryl Coupling', description: 'Two aryl units join at ipso carbons to form Ar–Ar.' },
    ],
    examples: makeExamples(
      'Na / dry ether',
      ['Biphenyl from Chlorobenzene', '2 C6H5Cl', 'Biphenyl + 2 NaCl', 'Standard NCERT Fittig reaction.', 'Easy', 'NEET'],
      ['4,4\'-Dimethylbiphenyl', '2 p-Bromotoluene', '4,4\'-Dimethylbiphenyl', 'Symmetrical biaryl.', 'Easy', 'NEET'],
      ['Contrast with Ullmann', '2 PhI + Cu / Δ vs 2 PhCl + Na / ether', 'Both give Biphenyl', 'Fittig uses Na/ether; Ullmann uses Cu/heat.', 'Moderate', 'JEE_MAIN']
    ),
    limitations: ['Only practical for symmetrical biaryls.'],
    exceptions: ['Protic impurities quench ArNa to ArH.'],
    observations: ['Classic method for biphenyl in NCERT.'],
    ncertClass: '12',
    ncertChapter: 'Haloalkanes and Haloarenes',
    difficulty: 'Easy',
    sourceReferences: ['NCERT Class 12 Chemistry'],
  }),

  // 12. Hunsdiecker Reaction
  buildReaction({
    reactionId: 'hunsdiecker-reaction',
    name: 'Hunsdiecker Reaction',
    aliases: ['Borodin-Hunsdiecker Decarboxylative Bromination'],
    chapter: 'Organic Compounds Containing Oxygen',
    category: 'Carboxylic Acids and Derivatives',
    reactants: ['Silver salt of carboxylic acid (RCOOAg)'],
    reagents: ['Br2 in CCl4'],
    conditions: ['Reflux in anhydrous CCl4'],
    products: ['Alkyl bromide (R-Br, 1 carbon less) + CO2↑ + AgBr↓'],
    equation: 'CH3CH2COOAg + Br2 ──(CCl4, Δ)──▶ CH3CH2Br + CO2↑ + AgBr↓',
    mechanismSummary: 'Forms acyl hypobromite (RCOOBr), which undergoes homolytic O–Br cleavage, decarboxylation to R• radical, and bromine abstraction to give R–Br with one fewer carbon (step-down reaction).',
    electronMovement: 'RCOO–Br → RCOO• + Br• → R• + CO2 → R–Br.',
    intermediates: ['Acyl hypobromite (RCOOBr)', 'Alkyl radical (R•)'],
    stereochemistry: 'Chiral α-carbons racemize via radical intermediate.',
    steps: [
      { title: 'Acyl Hypobromite Formation', description: 'RCOOAg + Br2 → RCOOBr + AgBr↓.', intermediate: 'RCOOBr' },
      { title: 'Radical Decarboxylation', description: 'Homolysis + CO2 loss gives R•, which abstracts Br• to yield RBr.' },
    ],
    examples: makeExamples(
      'Br2 / CCl4, Δ',
      ['Silver Propanoate to Bromoethane', 'CH3CH2COOAg', 'CH3CH2Br + CO2 + AgBr', 'Step-down by 1 carbon.', 'Easy', 'NEET'],
      ['Silver Benzoate to Bromobenzene', 'PhCOOAg', 'PhBr + CO2 + AgBr', 'Works for aryl carboxylates too.', 'Moderate', 'JEE_MAIN'],
      ['Simonini Ester Side-Reaction with I2', '2 RCOOAg + I2', 'RCOOR (ester)', 'I2 gives esters instead of RI unless 1:1 controlled.', 'Difficult', 'JEE_ADVANCED']
    ),
    limitations: ['Using I2 with 2:1 RCOOAg gives esters (RCOOR) via Simonini reaction.'],
    exceptions: ['Yield order: 1° > 2° > 3° alkyl halides.'],
    observations: ['Important step-down reaction reducing chain length by 1 carbon.'],
    ncertClass: '12',
    ncertChapter: 'Haloalkanes and Haloarenes',
    difficulty: 'Moderate',
    sourceReferences: ['Morrison & Boyd'],
  }),

  // 13. Oxymercuration–Demercuration
  buildReaction({
    reactionId: 'oxymercuration-demercuration',
    name: 'Oxymercuration–Demercuration',
    aliases: ['Markovnikov Hydration without Rearrangement'],
    chapter: 'Organic Compounds Containing Oxygen',
    category: 'Alcohols, Ethers and Phenols',
    reactants: ['Alkene'],
    reagents: ['1. Hg(OAc)2, H2O / THF', '2. NaBH4 / OH-'],
    conditions: ['Room temperature'],
    products: ['Markovnikov alcohol (no carbocation rearrangement)'],
    equation: 'CH3CH(CH3)CH=CH2 ──(1. Hg(OAc)2, H2O 2. NaBH4)──▶ CH3CH(CH3)CH(OH)CH3',
    mechanismSummary: 'Hg(OAc)+ forms a bridged cyclic mercurinium ion (preventing skeletal rearrangement). Water attacks the more substituted carbon (Markovnikov, anti), and NaBH4 replaces –HgOAc with –H.',
    electronMovement: 'Alkene → Mercurinium ion → H2O attack at more substituted C → NaBH4 reduces C–Hg.',
    intermediates: ['Cyclic mercurinium ion'],
    stereochemistry: 'Anti-oxymercuration followed by radical demercuration (net non-stereospecific).',
    steps: [
      { title: 'Oxymercuration', description: 'Hg(OAc)2 forms bridged mercurinium ion; H2O opens it at more substituted C.', intermediate: 'Mercurinium ion' },
      { title: 'Demercuration', description: 'NaBH4/OH⁻ replaces C–HgOAc with C–H.' },
    ],
    examples: makeExamples(
      '1. Hg(OAc)2, H2O; 2. NaBH4',
      ['3-Methylbut-1-ene Hydration', '(CH3)2CHCH=CH2', '3-Methylbutan-2-ol (no rearrangement)', 'Avoids 2-methylbutan-2-ol rearrangement.', 'Easy', 'JEE_MAIN'],
      ['Propene to Propan-2-ol', 'CH3CH=CH2', 'CH3CH(OH)CH3', 'Markovnikov addition.', 'Easy', 'NEET'],
      ['3,3-Dimethylbut-1-ene', '(CH3)3CCH=CH2', '3,3-Dimethylbutan-2-ol', 'No 1,2-methyl shift.', 'Moderate', 'JEE_MAIN']
    ),
    limitations: ['Uses toxic mercury salts.'],
    exceptions: ['Alcohols (ROH) in place of H2O yield Markovnikov ethers (alkoxymercuration).'],
    observations: ['Complementary to hydroboration-oxidation (anti-Markovnikov).'],
    ncertClass: '12',
    ncertChapter: 'Alcohols, Phenols and Ethers',
    difficulty: 'Easy',
    sourceReferences: ['Morrison & Boyd', 'Clayden Organic Chemistry'],
  }),

  // 14. Dow's Process
  buildReaction({
    reactionId: 'dows-process',
    name: "Dow's Process",
    aliases: ['Chlorobenzene to Phenol'],
    chapter: 'Organic Compounds Containing Oxygen',
    category: 'Alcohols, Ethers and Phenols',
    reactants: ['Chlorobenzene (C6H5Cl)'],
    reagents: ['Aq. NaOH', 'Acid (HCl / H+)'],
    conditions: ['623 K (350 °C), 300 atm, then H+'],
    products: ['Phenol (C6H5OH)'],
    equation: 'C6H5Cl ──(1. NaOH, 623 K, 300 atm 2. H+)──▶ C6H5OH',
    mechanismSummary: 'High temperature and pressure drive elimination-addition via a benzyne intermediate to sodium phenoxide, which is acidified to phenol.',
    electronMovement: 'OH⁻ abstracts ortho-H → Benzyne + Cl⁻ → OH⁻ adds to benzyne → H⁺ yields PhOH.',
    intermediates: ['Benzyne (C6H4)'],
    steps: [
      { title: 'Benzyne Formation & Addition', description: 'Harsh NaOH converts PhCl via benzyne to PhONa.', intermediate: 'Benzyne' },
      { title: 'Acidification', description: 'HCl protonates sodium phenoxide to phenol.' },
    ],
    examples: makeExamples(
      'NaOH, 623 K, 300 atm then H+',
      ['Chlorobenzene to Phenol', 'C6H5Cl', 'C6H5OH', 'Industrial NCERT phenol synthesis.', 'Easy', 'NEET'],
      ['p-Chlorotoluene (Benzyne Proof)', 'p-CH3C6H4Cl', 'm-Cresol + p-Cresol (~1:1)', 'Cine-substitution confirms benzyne.', 'Moderate', 'JEE_ADVANCED'],
      ['2,4-Dinitrochlorobenzene', '2,4-(NO2)2C6H3Cl', '2,4-Dinitrophenol (at 368 K)', 'EWG -NO2 lowers required T & P via SNAr.', 'Easy', 'NEET']
    ),
    limitations: ['Requires extreme T & P for unactivated haloarenes.'],
    exceptions: ['2,4,6-Trinitrochlorobenzene hydrolyzes in warm water alone.'],
    observations: ['Key industrial NCERT method for phenol.'],
    ncertClass: '12',
    ncertChapter: 'Alcohols, Phenols and Ethers',
    difficulty: 'Easy',
    sourceReferences: ['NCERT Class 12 Chemistry'],
  }),

  // 15. Fries Rearrangement
  buildReaction({
    reactionId: 'fries-rearrangement',
    name: 'Fries Rearrangement',
    aliases: ['Phenolic Ester Acyl Migration'],
    chapter: 'Organic Compounds Containing Oxygen',
    category: 'Alcohols, Ethers and Phenols',
    reactants: ['Phenyl ester (ArOCOR)'],
    reagents: ['Anhydrous AlCl3'],
    conditions: ['25–60 °C (para major) or ≥ 160 °C (ortho major), then H2O'],
    products: ['o- and p-Hydroxyaryl ketones'],
    equation: 'C6H5OCOCH3 ──(AlCl3, Δ)──▶ o- & p-HOC6H4COCH3',
    mechanismSummary: 'AlCl3 cleaves the phenolic ester into an acylium-AlCl3 complex and aluminium phenoxide, which recombine via EAS; low temp favors kinetic para, high temp favors chelated ortho.',
    electronMovement: 'ArO–COR + AlCl3 → ArOAlCl2 + RCO⁺ → EAS at ortho/para → H2O.',
    intermediates: ['Acylium ion (RCO+)', 'Phenoxide-AlCl2 complex'],
    steps: [
      { title: 'Cleavage', description: 'AlCl3 generates acylium ion from phenyl ester.', intermediate: 'RCO+' },
      { title: 'Acyl Migration', description: 'Ring attacks acylium at ortho (high T) or para (low T).' },
    ],
    examples: makeExamples(
      'Anhyd. AlCl3, Δ',
      ['High-Temp Ortho Selectivity', 'Phenyl acetate (165 °C)', 'o-Hydroxyacetophenone (major)', 'Thermodynamic chelation control.', 'Moderate', 'JEE_MAIN'],
      ['Low-Temp Para Selectivity', 'Phenyl acetate (25 °C, CS2)', 'p-Hydroxyacetophenone (major)', 'Kinetic steric control.', 'Moderate', 'JEE_MAIN'],
      ['Separation by Steam Distillation', 'o- + p-Hydroxyacetophenone', 'o-Isomer distills over', 'Intramolecular H-bonding lowers bp of ortho.', 'Easy', 'NEET']
    ),
    limitations: ['Fails if strongly deactivating groups (-NO2) are on the phenolic ring.'],
    exceptions: ['Photo-Fries (UV light) works without AlCl3.'],
    observations: ['Temperature-controlled regioselectivity (low T = para, high T = ortho).'],
    ncertClass: '12',
    ncertChapter: 'Alcohols, Phenols and Ethers',
    difficulty: 'Moderate',
    sourceReferences: ['Morrison & Boyd'],
  }),

  // 16. Stephen Reaction
  buildReaction({
    reactionId: 'stephen-reaction',
    name: 'Stephen Reaction',
    aliases: ['Stephen Aldehyde Synthesis'],
    chapter: 'Organic Compounds Containing Oxygen',
    category: 'Carbonyl Chemistry',
    reactants: ['Alkyl or aryl nitrile (R-C≡N)'],
    reagents: ['SnCl2 + HCl', 'H3O+ (boiling H2O)'],
    conditions: ['Anhydrous Et2O/HCl, then steam/H3O+'],
    products: ['Aldehyde (R-CHO)'],
    equation: 'R-C≡N + SnCl2 + 2 HCl ──▶ R-CH=NH·HCl ──(H3O+)──▶ R-CHO + NH4Cl',
    mechanismSummary: 'SnCl2 reduces the protonated nitrile to an aldimine stannichloride salt, which precipitates and hydrolyzes cleanly upon boiling in water to an aldehyde.',
    electronMovement: 'Sn²⁺ reduces R–C≡N + 2 HCl → R–CH=NH·HCl; H2O hydrolyzes imine to RCHO.',
    intermediates: ['Aldimine hydrochloride (RCH=NH·HCl)'],
    steps: [
      { title: 'Partial Reduction', description: 'SnCl2/HCl reduces nitrile to crystalline imine salt.', intermediate: 'RCH=NH·HCl' },
      { title: 'Hydrolysis', description: 'Boiling with H2O converts imine salt to aldehyde.' },
    ],
    examples: makeExamples(
      '1. SnCl2/HCl, 2. H3O+',
      ['Acetonitrile to Acetaldehyde', 'CH3CN', 'CH3CHO', 'Classic NCERT aldehyde synthesis.', 'Easy', 'NEET'],
      ['Benzonitrile to Benzaldehyde', 'PhCN', 'PhCHO', 'Works for aromatic nitriles too.', 'Easy', 'NEET'],
      ['Contrast with LiAlH4', 'RCN + LiAlH4 vs SnCl2/HCl', 'RCH2NH2 (LiAlH4) vs RCHO (Stephen)', 'Stephen stops at aldehyde.', 'Easy', 'JEE_MAIN']
    ),
    limitations: ['Ketones CANNOT be prepared by Stephen reaction.'],
    exceptions: ['DIBAL-H (-78 °C) is a modern alternative for RCN -> RCHO.'],
    observations: ['Same carbon count from nitrile to aldehyde.'],
    ncertClass: '12',
    ncertChapter: 'Aldehydes, Ketones and Carboxylic Acids',
    difficulty: 'Easy',
    sourceReferences: ['NCERT Class 12 Chemistry'],
  }),

  // 17. Étard Reaction
  buildReaction({
    reactionId: 'etard-reaction',
    name: 'Étard Reaction',
    aliases: ['Chromyl Chloride Oxidation of Toluene'],
    chapter: 'Organic Compounds Containing Oxygen',
    category: 'Aromatic Chemistry',
    reactants: ['Toluene or Alkylbenzene (with benzylic H)'],
    reagents: ['CrO2Cl2 in CS2', 'H3O+'],
    conditions: ['Anhydrous CS2/CCl4, then aqueous acid hydrolysis'],
    products: ['Benzaldehyde (ArCHO)'],
    equation: 'C6H5CH3 ──(1. CrO2Cl2 / CS2 2. H3O+)──▶ C6H5CHO',
    mechanismSummary: 'Chromyl chloride forms a brown insoluble chromium complex [C6H5CH(OCrOHCl2)2] that precipitates out of CS2, preventing over-oxidation to benzoic acid; hydrolysis yields benzaldehyde.',
    electronMovement: 'Benzylic C–H insertion by CrO2Cl2 → Brown chromium complex → Hydrolysis to -CHO.',
    intermediates: ['Étard chromium complex C6H5CH(OCrOHCl2)2'],
    steps: [
      { title: 'Complex Precipitation', description: 'Two equiv CrO2Cl2 form insoluble brown Étard complex.', intermediate: 'C6H5CH(OCrOHCl2)2' },
      { title: 'Hydrolysis', description: 'H3O+ cleaves the complex cleanly to benzaldehyde.' },
    ],
    examples: makeExamples(
      '1. CrO2Cl2 / CS2, 2. H3O+',
      ['Toluene to Benzaldehyde', 'C6H5CH3', 'C6H5CHO', 'Standard NCERT synthesis.', 'Easy', 'NEET'],
      ['p-Xylene Oxidation', '1,4-Dimethylbenzene', 'p-Tolualdehyde', 'Stops cleanly at monoaldehyde.', 'Moderate', 'JEE_MAIN'],
      ['Ethylbenzene Étard', 'C6H5CH2CH3', 'Acetophenone (PhCOCH3)', 'Oxidizes benzylic CH2 to ketone.', 'Moderate', 'JEE_ADVANCED']
    ),
    limitations: ['Side-chain oxidation of longer alkyl chains can give mixtures.'],
    exceptions: ['CrO3 / Ac2O is an alternative NCERT method via benzylidene diacetate.'],
    observations: ['Precipitation of the brown complex prevents over-oxidation to PhCOOH.'],
    ncertClass: '12',
    ncertChapter: 'Aldehydes, Ketones and Carboxylic Acids',
    difficulty: 'Easy',
    sourceReferences: ['NCERT Class 12 Chemistry'],
  }),

  // 18. Gattermann–Koch Reaction
  buildReaction({
    reactionId: 'gattermann-koch-reaction',
    name: 'Gattermann–Koch Reaction',
    aliases: ['Formylation of Benzene'],
    chapter: 'Organic Compounds Containing Oxygen',
    category: 'Aromatic Chemistry',
    reactants: ['Benzene or Alkylbenzene'],
    reagents: ['CO + HCl gas'],
    catalysts: ['Anhydrous AlCl3 / CuCl'],
    conditions: ['High pressure or atmospheric with CuCl'],
    products: ['Benzaldehyde (C6H5CHO)'],
    equation: 'C6H6 + CO + HCl ──(anhyd. AlCl3 / CuCl)──▶ C6H5CHO',
    mechanismSummary: 'CO + HCl + AlCl3 generates the formyl cation equivalent [HCO+ AlCl4-], which undergoes EAS on benzene to yield benzaldehyde directly.',
    electronMovement: 'CO + HCl + AlCl3 → HCO⁺ AlCl4⁻; Benzene π-bond attacks HCO⁺ → PhCHO.',
    intermediates: ['Formyl cation (HCO+)', 'Arenium σ-complex'],
    steps: [
      { title: 'Formyl Cation Generation', description: 'CO + HCl + AlCl3/CuCl forms HCO+.', intermediate: 'HCO+ AlCl4-' },
      { title: 'Aromatic Formylation', description: 'Benzene attacks HCO+ and rearomatizes to benzaldehyde.' },
    ],
    examples: makeExamples(
      'CO, HCl / AlCl3, CuCl',
      ['Benzene to Benzaldehyde', 'C6H6', 'C6H5CHO', 'Direct one-step NCERT synthesis.', 'Easy', 'NEET'],
      ['Toluene to p-Tolualdehyde', 'PhCH3', 'p-CH3C6H4CHO (major)', 'Para-selective EAS.', 'Easy', 'JEE_MAIN'],
      ['Failure on Phenol/Aniline', 'Phenol or Aniline', 'Fails (salts with AlCl3)', 'Use Reimer-Tiemann for phenol instead.', 'Moderate', 'JEE_MAIN']
    ),
    limitations: ['Fails on phenols and anilines because they complex with AlCl3.'],
    exceptions: ['Formyl chloride (HCOCl) is unstable, so CO + HCl is used in situ.'],
    observations: ['Direct introduction of -CHO onto benzene.'],
    ncertClass: '12',
    ncertChapter: 'Aldehydes, Ketones and Carboxylic Acids',
    difficulty: 'Easy',
    sourceReferences: ['NCERT Class 12 Chemistry'],
  }),

  // 19. Crossed Cannizzaro Reaction
  buildReaction({
    reactionId: 'crossed-cannizzaro-reaction',
    name: 'Crossed Cannizzaro Reaction',
    aliases: ['Mixed Cannizzaro with Formaldehyde'],
    chapter: 'Organic Compounds Containing Oxygen',
    category: 'Carbonyl Chemistry',
    reactants: ['Formaldehyde (HCHO)', 'Aromatic/Non-enolizable aldehyde (e.g., PhCHO)'],
    reagents: ['Concentrated NaOH (50%)'],
    conditions: ['Room temperature to warm'],
    products: ['Sodium formate (HCOONa)', 'Primary alcohol (ArCH2OH)'],
    equation: 'C6H5CHO + HCHO + NaOH (conc.) ──▶ C6H5CH2OH + HCOONa',
    mechanismSummary: 'Because HCHO is the most electrophilic aldehyde, OH- adds preferentially to HCHO to form a high-energy hydrate/dianion that transfers hydride exclusively to the other aldehyde (ArCHO).',
    electronMovement: 'OH⁻ adds to HCHO → Hydride shifts from HCHO adduct to ArCHO → ArCH2OH + HCOO⁻.',
    intermediates: ['Formaldehyde tetrahedral dianion [H2C(O⁻)2]'],
    rds: 'Intermolecular hydride transfer from HCHO adduct to ArCHO',
    steps: [
      { title: 'Preferential Hydration', description: 'OH⁻ adds selectively to less hindered, more electrophilic HCHO.', intermediate: 'CH2(OH)O⁻' },
      { title: 'Hydride Transfer', description: 'HCHO adduct donates H⁻ to ArCHO, yielding ArCH2OH + HCOONa.' },
    ],
    examples: makeExamples(
      'Conc. NaOH (with HCHO)',
      ['Benzaldehyde + Formaldehyde', 'PhCHO + HCHO', 'PhCH2OH + HCOONa', 'HCHO is always oxidized; PhCHO is reduced.', 'Easy', 'NEET'],
      ['p-Nitrobenzaldehyde + HCHO', 'p-O2NC6H4CHO + HCHO', 'p-O2NC6H4CH2OH + HCOONa', 'Clean reduction of aromatic aldehyde.', 'Moderate', 'JEE_MAIN'],
      ['Pentaerythritol Synthesis', 'CH3CHO + 4 HCHO + Ca(OH)2', 'C(CH2OH)4 + HCOO⁻', '3 crossed aldols followed by 1 crossed Cannizzaro.', 'Difficult', 'JEE_ADVANCED']
    ),
    limitations: ['Requires both aldehydes to lack α-H (or excess HCHO).'],
    exceptions: ['HCHO is invariably the reducing agent (gets oxidized to formate).'],
    observations: ['High-yielding way to convert 100% of a valuable ArCHO to ArCH2OH (instead of losing 50% as ArCOO-).'],
    ncertClass: '12',
    ncertChapter: 'Aldehydes, Ketones and Carboxylic Acids',
    difficulty: 'Easy',
    sourceReferences: ['Morrison & Boyd', 'NCERT Class 12 Chemistry'],
  }),

  // 20. Benzoin Condensation
  buildReaction({
    reactionId: 'benzoin-condensation',
    name: 'Benzoin Condensation',
    aliases: ['Cyanide-Catalyzed Umpolung Coupling'],
    chapter: 'Organic Compounds Containing Oxygen',
    category: 'Carbonyl Chemistry',
    reactants: ['2 equivalents Aromatic aldehyde (ArCHO)'],
    reagents: ['Alcoholic KCN or NaCN (catalytic)'],
    catalysts: ['CN⁻ (or Thiamine / NHC)'],
    conditions: ['EtOH-H2O, reflux'],
    products: ['α-Hydroxy ketone (Benzoin, ArCH(OH)COAr)'],
    equation: '2 C6H5CHO ──(alc. KCN, Δ)──▶ C6H5CH(OH)COC6H5',
    mechanismSummary: 'CN- acts as a nucleophilic umpolung catalyst: adds to ArCHO, stabilizes a carbanion at the carbonyl carbon via proton transfer, attacks a second ArCHO, and leaves to regenerate CN-.',
    electronMovement: 'CN⁻ + ArCHO → ArCH(O⁻)CN ↔ ArC⁻(OH)CN → attacks 2nd ArCHO → -CN⁻ → Benzoin.',
    intermediates: ['Cyanohydrin carbanion [ArC⁻(OH)CN]'],
    steps: [
      { title: 'Umpolung Carbanion', description: 'CN⁻ adds and proton shift forms resonance-stabilized carbanion.', intermediate: 'PhC⁻(OH)CN' },
      { title: 'Coupling & Catalyst Release', description: 'Attacks 2nd PhCHO and expels CN⁻ to yield benzoin.' },
    ],
    examples: makeExamples(
      'Alc. KCN (cat.), Δ',
      ['Benzaldehyde to Benzoin', '2 PhCHO', 'PhCH(OH)COPh', 'Classic α-hydroxy ketone synthesis.', 'Moderate', 'JEE_MAIN'],
      ['Furfural to Furoin', '2 Furfural', 'Furoin', 'Heteroaromatic aldehydes also undergo benzoin.', 'Moderate', 'JEE_ADVANCED'],
      ['Why OH⁻ Fails', '2 PhCHO + conc. NaOH', 'PhCH2OH + PhCOONa (Cannizzaro)', 'OH⁻ cannot stabilize the carbanion.', 'Moderate', 'JEE_ADVANCED']
    ),
    limitations: ['Aliphatic aldehydes with α-H undergo aldol instead.'],
    exceptions: ['Strong EDGs (p-NMe2) or EWGs (p-NO2) inhibit homocoupling.'],
    observations: ['Cyanide acts simultaneously as nucleophile, anion stabilizer, and leaving group.'],
    ncertClass: '12',
    ncertChapter: 'Aldehydes, Ketones and Carboxylic Acids',
    difficulty: 'Moderate',
    sourceReferences: ['Clayden Organic Chemistry'],
  }),

  // 21. Tishchenko Reaction
  buildReaction({
    reactionId: 'tishchenko-reaction',
    name: 'Tishchenko Reaction',
    aliases: ['Aldehyde Disproportionation to Ester'],
    chapter: 'Organic Compounds Containing Oxygen',
    category: 'Carbonyl Chemistry',
    reactants: ['2 equivalents Aldehyde (with or without α-H)'],
    reagents: ['Aluminium ethoxide Al(OEt)3'],
    catalysts: ['Al(OEt)3 or Al(O-i-Pr)3'],
    conditions: ['Anhydrous, 0–25 °C'],
    products: ['Ester (RCOOCH2R)'],
    equation: '2 CH3CHO ──(Al(OEt)3)──▶ CH3COOCH2CH3',
    mechanismSummary: 'Lewis-acidic Al(OEt)3 coordinates two aldehydes and promotes intermolecular hydride transfer, coupling them directly into an ester without aldol side reactions.',
    electronMovement: 'Al-coordinated aldehyde transfers hydride to 2nd aldehyde → Ester.',
    intermediates: ['Al-hemiacetal alkoxide complex'],
    steps: [
      { title: 'Coordination', description: 'Al(OEt)3 binds two aldehyde molecules.' },
      { title: 'Hydride Transfer', description: 'Forms the ester RCOOCH2R directly.' },
    ],
    examples: makeExamples(
      'Al(OEt)3',
      ['Acetaldehyde to Ethyl Acetate', '2 CH3CHO', 'CH3COOCH2CH3', 'Works even with α-H aldehydes!', 'Moderate', 'JEE_MAIN'],
      ['Benzaldehyde to Benzyl Benzoate', '2 PhCHO', 'PhCOOCH2Ph', 'Ester synthesis.', 'Moderate', 'JEE_MAIN'],
      ['Propanal Tishchenko', '2 CH3CH2CHO', 'CH3CH2COOCH2CH2CH3', 'No aldol condensation occurs.', 'Moderate', 'JEE_ADVANCED']
    ),
    limitations: ['Requires strictly anhydrous conditions.'],
    exceptions: ['Unlike Cannizzaro, Tishchenko works on aldehydes WITH α-H.'],
    observations: ['Industrial route to ethyl acetate from acetaldehyde.'],
    ncertClass: '12',
    ncertChapter: 'Aldehydes, Ketones and Carboxylic Acids',
    difficulty: 'Moderate',
    sourceReferences: ['March Advanced Organic Chemistry'],
  }),

  // 22. Fischer Esterification
  buildReaction({
    reactionId: 'fischer-esterification',
    name: 'Fischer Esterification',
    aliases: ['Acid-Catalyzed Esterification'],
    chapter: 'Organic Compounds Containing Oxygen',
    category: 'Carboxylic Acids and Derivatives',
    reactants: ['Carboxylic acid (RCOOH)', 'Alcohol (R\'OH)'],
    reagents: ['Conc. H2SO4 or dry HCl gas'],
    catalysts: ['H+'],
    conditions: ['Reflux (remove H2O to drive equilibrium)'],
    products: ['Ester (RCOOR\') + H2O'],
    equation: 'CH3COOH + C2H5OH ──(H⁺, Δ)──▶ CH3COOC2H5 + H2O',
    mechanismSummary: 'Acid protonates the carbonyl oxygen; alcohol attacks to form a tetrahedral intermediate; proton transfer and loss of H2O yield the ester. 18O labeling proves -OH comes from RCOOH and -H from R\'OH.',
    electronMovement: 'C=O + H⁺ → C=OH⁺ → R\'OH attacks → Proton transfer → -H2O → RCOOR\'.',
    intermediates: ['Protonated carboxylic acid', 'Tetrahedral orthoester intermediate'],
    rds: 'Nucleophilic attack of alcohol on protonated acid (or breakdown of tetrahedral intermediate)',
    steps: [
      { title: 'Protonation & Attack', description: 'R\'OH attacks protonated RCOOH.', intermediate: 'RC(OH)2OR\'' },
      { title: 'Dehydration', description: 'Loss of H2O and H⁺ yields ester.' },
    ],
    examples: makeExamples(
      'Conc. H2SO4, Δ',
      ['Ethyl Acetate Synthesis', 'CH3COOH + C2H5OH', 'CH3COOC2H5 + H2O', 'Reversible esterification.', 'Easy', 'NEET'],
      ['18O Isotopic Labeling', 'CH3COOH + CH3(18OH)', 'CH3CO(18O)CH3 + H2O', 'Alcohol oxygen stays in the ester; acid -OH leaves as H2O.', 'Moderate', 'JEE_MAIN'],
      ['Steric Reactivity Order', 'CH3OH > 1° ROH > 2° ROH > 3° ROH', 'Methanol reacts fastest', 'Bulky 3° alcohols fail/eliminate.', 'Easy', 'NEET']
    ),
    limitations: ['Reversible equilibrium', '3° alcohols undergo E1 elimination instead'],
    exceptions: ['2,4,6-Trimethylbenzoic acid (mesitoic acid) fails due to steric hindrance.'],
    observations: ['Fruity smell of ester confirms reaction.'],
    ncertClass: '12',
    ncertChapter: 'Aldehydes, Ketones and Carboxylic Acids',
    difficulty: 'Easy',
    sourceReferences: ['NCERT Class 12 Chemistry'],
  }),

  // 23. Soda-Lime Decarboxylation
  buildReaction({
    reactionId: 'soda-lime-decarboxylation',
    name: 'Soda-Lime Decarboxylation',
    aliases: ['Alkali Decarboxylation'],
    chapter: 'Organic Compounds Containing Oxygen',
    category: 'Carboxylic Acids and Derivatives',
    reactants: ['Sodium carboxylate (RCOONa)'],
    reagents: ['NaOH + CaO (3:1)'],
    conditions: ['Strong heating (Δ)'],
    products: ['Alkane or Arene (R-H, 1 carbon less) + Na2CO3'],
    equation: 'CH3COONa + NaOH ──(CaO, Δ)──▶ CH4↑ + Na2CO3',
    mechanismSummary: 'Thermal loss of CO2 as carbonate via a carbanion-like intermediate; rate increases dramatically when electron-withdrawing groups stabilize R-.',
    electronMovement: 'R–COO⁻ → R⁻ + CO2 → R–H + CO3²⁻.',
    intermediates: ['Carbanion (R⁻)'],
    rds: 'C–C bond cleavage forming R⁻',
    steps: [
      { title: 'C–C Cleavage', description: 'Heat drives loss of CO2 as Na2CO3.', intermediate: 'R⁻' },
      { title: 'Protonation', description: 'Carbanion abstracts proton to give RH.' },
    ],
    examples: makeExamples(
      'NaOH + CaO, Δ',
      ['Methane Synthesis', 'CH3COONa', 'CH4 + Na2CO3', 'Step-down by 1 carbon.', 'Easy', 'NEET'],
      ['Benzene Synthesis', 'PhCOONa', 'C6H6 + Na2CO3', 'Removes -COONa from aromatic ring.', 'Easy', 'NEET'],
      ['Rate with EWG', 'CCl3COONa vs CH3COONa', 'CCl3COONa decarboxylates much faster', '-I stabilizes CCl3⁻.', 'Moderate', 'JEE_MAIN']
    ),
    limitations: ['Requires high temperature for simple alkanes.'],
    exceptions: ['β-Keto acids decarboxylate on gentle warming alone without soda-lime.'],
    observations: ['CaO prevents NaOH from absorbing moisture and etching glass.'],
    ncertClass: '11',
    ncertChapter: 'Hydrocarbons',
    difficulty: 'Easy',
    sourceReferences: ['NCERT Class 11 & 12 Chemistry'],
  }),

  // 24. Claisen Condensation
  buildReaction({
    reactionId: 'claisen-condensation',
    name: 'Claisen Condensation',
    aliases: ['Ester Self-Condensation', 'Dieckmann Cyclization (intramolecular)'],
    chapter: 'Organic Compounds Containing Oxygen',
    category: 'Carboxylic Acids and Derivatives',
    reactants: ['Ester with at least 2 α-hydrogens (RCH2COOEt)'],
    reagents: ['Stoichiometric NaOEt / EtOH', 'H3O+ workup'],
    conditions: ['1. NaOEt/EtOH, 60–80 °C, 2. H3O+'],
    products: ['β-Keto ester (RCH2COCH(R)COOEt) + EtOH'],
    equation: '2 CH3COOC2H5 ──(1. NaOEt 2. H⁺)──▶ CH3COCH2COOC2H5 + C2H5OH',
    mechanismSummary: 'Ester enolate attacks a second ester via nucleophilic acyl substitution, expelling EtO-. Irreversible deprotonation of the doubly α-CH2 of the β-keto ester drives the equilibrium forward; H3O+ restores the neutral product.',
    electronMovement: 'Enolate attacks C=O of 2nd ester → -EtO⁻ → Deprotonates β-keto ester → H3O⁺.',
    intermediates: ['Ester enolate', 'Tetrahedral intermediate', 'β-Keto ester enolate'],
    steps: [
      { title: 'Acyl Substitution', description: 'Enolate attacks 2nd ester and expels EtO⁻.' },
      { title: 'Thermodynamic Trap & Workup', description: 'EtO⁻ deprotonates β-keto ester; H3O+ isolates product.' },
    ],
    examples: makeExamples(
      '1. NaOEt / EtOH, 2. H+',
      ['Ethyl Acetate to Ethyl Acetoacetate', '2 CH3COOEt', 'CH3COCH2COOEt + EtOH', 'Classic β-keto ester synthesis.', 'Easy', 'JEE_MAIN'],
      ['Dieckmann Cyclization', 'Diethyl adipate', '2-(Ethoxycarbonyl)cyclopentanone', 'Intramolecular 1,6-diester cyclization.', 'Moderate', 'JEE_MAIN'],
      ['Crossed Claisen with Ethyl Benzoate', 'PhCOOEt + CH3COOEt', 'Ethyl benzoylacetate', 'Non-enolizable PhCOOEt acts as electrophile.', 'Moderate', 'JEE_ADVANCED']
    ),
    limitations: ['Esters with only 1 α-H fail with NaOEt.'],
    exceptions: ['Always match alkoxide base to ester alkoxy group (NaOEt for ethyl esters).'],
    observations: ['Stoichiometric (not catalytic) base is required.'],
    ncertClass: '12',
    ncertChapter: 'Aldehydes, Ketones and Carboxylic Acids',
    difficulty: 'Moderate',
    sourceReferences: ['Clayden Organic Chemistry'],
  }),

  // 25. Hinsberg's Test
  buildReaction({
    reactionId: 'hinsberg-test',
    name: "Hinsberg's Test",
    aliases: ['Amine Differentiation with Benzenesulfonyl Chloride'],
    chapter: 'Organic Compounds Containing Nitrogen',
    category: 'Amines and Nitrogen Chemistry',
    reactants: ['1°, 2°, or 3° Amine'],
    reagents: ['Benzenesulfonyl chloride (C6H5SO2Cl)', 'Aqueous KOH'],
    conditions: ['Room temperature'],
    products: ['1°: KOH-soluble sulfonamide', '2°: KOH-insoluble sulfonamide', '3°: No reaction'],
    equation: 'C2H5NH2 + C6H5SO2Cl ──(KOH)──▶ C6H5SO2N⁻(K⁺)C2H5 (soluble)',
    mechanismSummary: '1° amines form N-alkylbenzenesulfonamides that retain an acidic N–H proton and dissolve in KOH; 2° amines form N,N-dialkylbenzenesulfonamides with no N–H (insoluble in KOH); 3° amines do not react.',
    electronMovement: 'Amine N lone pair attacks S=O of PhSO2Cl, displacing Cl⁻.',
    intermediates: ['Sulfonamide'],
    steps: [
      { title: 'Sulfonylation', description: '1° and 2° amines displace Cl⁻ from PhSO2Cl.' },
      { title: 'KOH Solubility Check', description: '1° sulfonamide dissolves in KOH; 2° remains insoluble.' },
    ],
    examples: makeExamples(
      'PhSO2Cl / aq. KOH',
      ['1° Amine (Ethylamine)', 'CH3CH2NH2', 'Clear solution in KOH (precipitates on H+)', 'Acidic N-H dissolves in alkali.', 'Easy', 'NEET'],
      ['2° Amine (Diethylamine)', '(CH3CH2)2NH', 'Insoluble solid Et2NSO2Ph', 'No acidic N-H remains.', 'Easy', 'NEET'],
      ['3° Amine (Triethylamine)', '(CH3CH2)3N', 'No reaction (stays insoluble in KOH)', 'Lacks replaceable N-H.', 'Easy', 'NEET']
    ),
    limitations: ['Modern labs often substitute p-toluenesulfonyl chloride (TsCl).'],
    exceptions: ['Very bulky 1° amines can give less soluble potassium salts.'],
    observations: ['Used both to distinguish and chemically separate 1°, 2°, and 3° amines.'],
    ncertClass: '12',
    ncertChapter: 'Amines',
    difficulty: 'Easy',
    sourceReferences: ['NCERT Class 12 Chemistry'],
  }),

  // 26. Diazotization
  buildReaction({
    reactionId: 'diazotization-reaction',
    name: 'Diazotization',
    aliases: ['Arenediazonium Salt Formation'],
    chapter: 'Organic Compounds Containing Nitrogen',
    category: 'Amines and Nitrogen Chemistry',
    reactants: ['1° Aromatic amine (e.g., Aniline)'],
    reagents: ['NaNO2 + conc. HCl (HNO2)'],
    conditions: ['273–278 K (0–5 °C)'],
    products: ['Arenediazonium chloride (ArN2+Cl-) + 2 H2O'],
    equation: 'C6H5NH2 + NaNO2 + 2 HCl ──(273–278 K)──▶ C6H5N2+Cl- + NaCl + 2 H2O',
    mechanismSummary: 'HNO2 generates nitrosonium ion (NO+), which nitrosates ArNH2; tautomerization and dehydration yield the resonance-stabilized arenediazonium salt.',
    electronMovement: 'ArNH2 + NO⁺ → ArNH-N=O → ArN=N-OH → ArN≡N⁺ + H2O.',
    intermediates: ['N-Nitrosoamine', 'Diazohydroxide'],
    steps: [
      { title: 'N-Nitrosation', description: 'Aniline attacks NO⁺ from NaNO2/HCl.', intermediate: 'PhNH-N=O' },
      { title: 'Dehydration at 0–5 °C', description: 'Forms stable PhN2+Cl-.' },
    ],
    examples: makeExamples(
      'NaNO2 + HCl (273–278 K)',
      ['Aniline Diazotization', 'C6H5NH2', 'C6H5N2+Cl-', 'Resonance stabilizes aromatic diazonium.', 'Easy', 'NEET'],
      ['1° Aliphatic Amine', 'CH3CH2NH2', 'CH3CH2OH + N2↑', 'Aliphatic diazonium is unstable and loses N2.', 'Easy', 'NEET'],
      ['2° Amine Reaction', 'PhNHCH3', 'Yellow oily N-methyl-N-nitrosoaniline', 'Stops at N-nitrosoamine.', 'Easy', 'NEET']
    ),
    limitations: ['Temperature must stay 0–5 °C; above 283 K it hydrolyzes to phenol.'],
    exceptions: ['3° aromatic amines (PhNMe2) undergo green para-C-nitrosation.'],
    observations: ['Gateway intermediate to ArCl, ArBr, ArI, ArF, ArCN, ArOH, and azo dyes.'],
    ncertClass: '12',
    ncertChapter: 'Amines',
    difficulty: 'Easy',
    sourceReferences: ['NCERT Class 12 Chemistry'],
  }),

  // 27. Azo Coupling Reaction
  buildReaction({
    reactionId: 'azo-coupling-reaction',
    name: 'Azo Coupling Reaction',
    aliases: ['Diazo Coupling', 'Azo Dye Synthesis'],
    chapter: 'Organic Compounds Containing Nitrogen',
    category: 'Amines and Nitrogen Chemistry',
    reactants: ['Arenediazonium salt (ArN2+Cl-)', 'Phenol or Aniline'],
    reagents: ['Mildly basic NaOH (pH 9–10 for phenol)', 'Mildly acidic AcOH (pH 4–5 for aniline)'],
    conditions: ['273–278 K (ice-cold)'],
    products: ['p-Hydroxyazobenzene (orange dye)', 'p-Aminoazobenzene (yellow dye)'],
    equation: 'C6H5N2+Cl- + C6H5OH ──(OH⁻, 273 K)──▶ p-HO-C6H4-N=N-C6H5 (Orange dye)',
    mechanismSummary: 'Weak electrophile ArN2+ attacks highly activated phenoxide (pH 9–10) or aniline (pH 4–5) at the para position via EAS, retaining both nitrogens as an extended conjugated –N=N– azo dye.',
    electronMovement: 'Phenoxide/Aniline π-electrons attack terminal N of Ar–N≡N⁺ → Rearomatization.',
    intermediates: ['Arenium σ-complex'],
    steps: [
      { title: 'Electrophilic Attack', description: 'Activated ring attacks terminal N of ArN2+ at para site.' },
      { title: 'Rearomatization', description: 'Loss of H+ forms brightly colored azo dye.' },
    ],
    examples: makeExamples(
      'pH 9–10 (Phenol) / pH 4–5 (Aniline)',
      ['Phenol Orange Dye', 'PhN2+Cl- + Phenol (OH⁻)', 'p-Hydroxyazobenzene (orange dye)', 'pH 9–10 forms reactive phenoxide without turning PhN2+ to diazotate.', 'Easy', 'NEET'],
      ['Aniline Yellow Dye', 'PhN2+Cl- + Aniline (H⁺, pH 4–5)', 'p-Aminoazobenzene (yellow dye)', 'pH 4–5 keeps aniline unprotonated and reactive.', 'Easy', 'NEET'],
      ['β-Naphthol Coupling Test', 'PhN2+Cl- + 2-Naphthol (NaOH)', 'Scarlet-red dye (Sudan I)', 'Diagnostic confirmatory test for 1° aromatic amines.', 'Easy', 'NEET']
    ),
    limitations: ['Fails on deactivated rings or benzene itself because ArN2+ is a weak electrophile.'],
    exceptions: ['If para position is blocked (e.g., p-cresol), coupling occurs ortho.'],
    observations: ['Notice the opposite pH requirements: basic for phenol, mildly acidic for aniline!'],
    ncertClass: '12',
    ncertChapter: 'Amines',
    difficulty: 'Easy',
    sourceReferences: ['NCERT Class 12 Chemistry'],
  }),

  // 28. Mendius Reduction
  buildReaction({
    reactionId: 'mendius-reduction',
    name: 'Mendius Reduction',
    aliases: ['Nitrile Reduction with Na/EtOH'],
    chapter: 'Organic Compounds Containing Nitrogen',
    category: 'Reduction Reactions',
    reactants: ['Alkyl nitrile (R-CN) or Isocyanide (R-NC)'],
    reagents: ['Na / C2H5OH (or LiAlH4)'],
    conditions: ['Ethanol, reflux'],
    products: ['1° Amine (RCH2NH2 from RCN)', '2° Methylamine (RNHCH3 from RNC)'],
    equation: 'CH3C≡N + 4 [H] ──(Na / C2H5OH)──▶ CH3CH2NH2',
    mechanismSummary: 'Dissolving sodium in ethanol transfers electrons and protons sequentially across the C≡N triple bond to reduce nitriles to 1° amines (or isocyanides to N-methyl 2° amines).',
    electronMovement: 'Na → e⁻ to C≡N + EtOH protonation (repeated 4 times) → RCH2NH2.',
    intermediates: ['Imine (RCH=NH)'],
    steps: [
      { title: 'Imine Stage', description: 'Two electrons + 2 H+ reduce nitrile to imine.', intermediate: 'RCH=NH' },
      { title: 'Amine Formation', description: 'Further reduction yields 1° amine RCH2NH2.' },
    ],
    examples: makeExamples(
      'Na / C2H5OH',
      ['Acetonitrile to Ethylamine', 'CH3CN', 'CH3CH2NH2', 'Chain ascends by 1 carbon from RX -> RCN -> RCH2NH2.', 'Easy', 'NEET'],
      ['Isocyanide to 2° Amine', 'PhNC', 'PhNHCH3 (N-methylaniline)', 'Distinguishes RCN (1° amine) from RNC (2° amine).', 'Easy', 'JEE_MAIN'],
      ['Benzonitrile to Benzylamine', 'PhCN', 'PhCH2NH2', 'Standard ascending amine synthesis.', 'Easy', 'NEET']
    ),
    limitations: ['Esters on the same molecule are also reduced by Na/EtOH (Bouveault-Blanc).'],
    exceptions: ['Mild partial reduction (SnCl2/HCl or DIBAL-H) stops at aldehydes instead.'],
    observations: ['Key step in stepping up an amine chain via R-X -> R-CN -> R-CH2NH2.'],
    ncertClass: '12',
    ncertChapter: 'Amines',
    difficulty: 'Easy',
    sourceReferences: ['NCERT Class 12 Chemistry'],
  }),

  // 29. Schmidt Reaction
  buildReaction({
    reactionId: 'schmidt-reaction',
    name: 'Schmidt Reaction',
    aliases: ['Hydrazoic Acid Step-Down Amination'],
    chapter: 'Organic Compounds Containing Nitrogen',
    category: 'Carboxylic Acids and Derivatives',
    reactants: ['Carboxylic acid (RCOOH) or Ketone'],
    reagents: ['HN3 (hydrazoic acid) / conc. H2SO4'],
    conditions: ['25–60 °C'],
    products: ['1° Amine (RNH2, 1 C less) + CO2 + N2 (from RCOOH)', 'Amide (from ketone)'],
    equation: 'CH3COOH + HN3 ──(conc. H2SO4)──▶ CH3NH2 + CO2↑ + N2↑',
    mechanismSummary: 'Acid-catalyzed addition of HN3 to RCOOH followed by N2 loss and 1,2-migration of R onto nitrogen forms an isocyanate, which hydrolyzes to a 1° amine with one carbon less.',
    electronMovement: 'RCOOH + HN3 (H⁺) → RCON3H⁺ → RN=C=O + N2 → H2O → RNH2 + CO2.',
    intermediates: ['Protonated acyl azide', 'Isocyanate (RN=C=O)'],
    stereochemistry: 'Complete retention of configuration at migrating chiral carbon.',
    steps: [
      { title: 'Azide Addition & Migration', description: 'HN3 adds to protonated RCOOH; N2 loss triggers 1,2-shift to isocyanate.', intermediate: 'RN=C=O' },
      { title: 'Hydrolysis', description: 'Isocyanate hydrolyzes to 1° amine + CO2.' },
    ],
    examples: makeExamples(
      'HN3 / conc. H2SO4',
      ['Acetic Acid to Methylamine', 'CH3COOH', 'CH3NH2 + CO2 + N2', 'Step-down by 1 carbon.', 'Easy', 'NEET'],
      ['Benzoic Acid to Aniline', 'PhCOOH', 'PhNH2 + CO2 + N2', 'Direct conversion without forming amide first.', 'Moderate', 'JEE_MAIN'],
      ['Cyclohexanone to ε-Caprolactam', 'Cyclohexanone', 'ε-Caprolactam', 'Ketones give ring-expanded amides/lactams.', 'Moderate', 'JEE_ADVANCED']
    ),
    limitations: ['HN3 is toxic and explosive; generated in situ from NaN3 + H2SO4.'],
    exceptions: ['Ketones give amides rather than amines.'],
    observations: ['Same step-down outcome as Hofmann bromamide and Curtius rearrangements.'],
    ncertClass: '12',
    ncertChapter: 'Amines',
    difficulty: 'Moderate',
    sourceReferences: ['Morrison & Boyd', 'NCERT Exemplar'],
  }),
];
