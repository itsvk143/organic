import type { ChemicalDiagramSpec, NamedReaction } from '@organic/shared-types';

type ReactionStructures = NamedReaction['structures'];

const CIS_BUT_2_ENE: ChemicalDiagramSpec = {
  title: 'cis-But-2-ene',
  width: 150,
  height: 85,
  nodes: [
    { id: 'c1', label: 'CH3', x: 24, y: 22 },
    { id: 'c2', label: 'C', x: 56, y: 46 },
    { id: 'c3', label: 'C', x: 96, y: 46 },
    { id: 'c4', label: 'CH3', x: 128, y: 22 },
    { id: 'h1', label: 'H', x: 40, y: 72 },
    { id: 'h2', label: 'H', x: 112, y: 72 },
  ],
  bonds: [
    { from: 'c1', to: 'c2', order: 1 },
    { from: 'c2', to: 'c3', order: 2 },
    { from: 'c3', to: 'c4', order: 1 },
    { from: 'c2', to: 'h1', order: 1 },
    { from: 'c3', to: 'h2', order: 1 },
  ],
};

const TRANS_BUT_2_ENE: ChemicalDiagramSpec = {
  title: 'trans-But-2-ene',
  width: 150,
  height: 85,
  nodes: [
    { id: 'c1', label: 'CH3', x: 24, y: 20 },
    { id: 'c2', label: 'C', x: 56, y: 44 },
    { id: 'c3', label: 'C', x: 96, y: 44 },
    { id: 'c4', label: 'CH3', x: 128, y: 68 },
    { id: 'h1', label: 'H', x: 40, y: 70 },
    { id: 'h2', label: 'H', x: 112, y: 20 },
  ],
  bonds: [
    { from: 'c1', to: 'c2', order: 1 },
    { from: 'c2', to: 'c3', order: 2 },
    { from: 'c3', to: 'c4', order: 1 },
    { from: 'c2', to: 'h1', order: 1 },
    { from: 'c3', to: 'h2', order: 1 },
  ],
};

const PROPENE: ChemicalDiagramSpec = {
  title: 'Propene',
  width: 145,
  height: 75,
  nodes: [
    { id: 'c1', label: 'CH3', x: 26, y: 24 },
    { id: 'c2', label: 'CH', x: 64, y: 48 },
    { id: 'c3', label: 'CH2', x: 114, y: 48 },
  ],
  bonds: [
    { from: 'c1', to: 'c2', order: 1 },
    { from: 'c2', to: 'c3', order: 2 },
  ],
};

const CYCLOHEXENE: ChemicalDiagramSpec = {
  title: 'Cyclohexene',
  width: 120,
  height: 95,
  nodes: [
    { id: 'c1', label: '•', x: 60, y: 14 },
    { id: 'c2', label: '•', x: 92, y: 32 },
    { id: 'c3', label: '•', x: 92, y: 66 },
    { id: 'c4', label: '•', x: 60, y: 84 },
    { id: 'c5', label: '•', x: 28, y: 66 },
    { id: 'c6', label: '•', x: 28, y: 32 },
  ],
  bonds: [
    { from: 'c1', to: 'c2', order: 1 },
    { from: 'c2', to: 'c3', order: 2 },
    { from: 'c3', to: 'c4', order: 1 },
    { from: 'c4', to: 'c5', order: 1 },
    { from: 'c5', to: 'c6', order: 1 },
    { from: 'c6', to: 'c1', order: 1 },
  ],
};

const BUT_2_YNE: ChemicalDiagramSpec = {
  title: 'But-2-yne',
  width: 155,
  height: 65,
  nodes: [
    { id: 'c1', label: 'CH3', x: 24, y: 34 },
    { id: 'c2', label: 'C', x: 60, y: 34 },
    { id: 'c3', label: 'C', x: 96, y: 34 },
    { id: 'c4', label: 'CH3', x: 132, y: 34 },
  ],
  bonds: [
    { from: 'c1', to: 'c2', order: 1 },
    { from: 'c2', to: 'c3', order: 3 },
    { from: 'c3', to: 'c4', order: 1 },
  ],
};

export const SYN_ANTI_STRUCTURES: Record<string, ReactionStructures> = {
  // ---- ANTI-ADDITION (10) ----
  'anti-addition-halogenation': {
    reactantDiagram: CIS_BUT_2_ENE,
    intermediateDiagram: {
      title: 'Cyclic Bromonium Ion',
      width: 140,
      height: 85,
      nodes: [
        { id: 'c1', label: 'C', x: 46, y: 54 },
        { id: 'c2', label: 'C', x: 94, y: 54 },
        { id: 'br', label: 'Br', x: 70, y: 20, charge: '+' },
        { id: 'm1', label: 'CH3', x: 20, y: 68 },
        { id: 'm2', label: 'CH3', x: 120, y: 68 },
      ],
      bonds: [
        { from: 'c1', to: 'c2', order: 1 },
        { from: 'c1', to: 'br', order: 1 },
        { from: 'c2', to: 'br', order: 1 },
        { from: 'c1', to: 'm1', order: 1 },
        { from: 'c2', to: 'm2', order: 1 },
      ],
    },
    productDiagram: {
      title: 'anti-2,3-Dibromobutane (±)',
      width: 155,
      height: 90,
      nodes: [
        { id: 'c1', label: 'CH3', x: 24, y: 44 },
        { id: 'c2', label: 'C', x: 58, y: 44 },
        { id: 'c3', label: 'C', x: 98, y: 44 },
        { id: 'c4', label: 'CH3', x: 132, y: 44 },
        { id: 'b1', label: 'Br', x: 52, y: 16 },
        { id: 'b2', label: 'Br', x: 104, y: 74 },
      ],
      bonds: [
        { from: 'c1', to: 'c2', order: 1 },
        { from: 'c2', to: 'c3', order: 1 },
        { from: 'c3', to: 'c4', order: 1 },
        { from: 'c2', to: 'b1', order: 'wedge' },
        { from: 'c3', to: 'b2', order: 'dashed' },
      ],
      annotations: [{ x: 78, y: 86, text: 'Anti (± Racemic from cis)', color: '#B45309' }],
    },
  },

  'anti-addition-halohydrin': {
    reactantDiagram: PROPENE,
    intermediateDiagram: {
      title: 'Bromonium Ion (δ+ at C-2)',
      width: 145,
      height: 85,
      nodes: [
        { id: 'm', label: 'CH3', x: 20, y: 64 },
        { id: 'c2', label: 'C', x: 52, y: 52 },
        { id: 'c3', label: 'CH2', x: 98, y: 52 },
        { id: 'br', label: 'Br', x: 75, y: 18, charge: '+' },
      ],
      bonds: [
        { from: 'm', to: 'c2', order: 1 },
        { from: 'c2', to: 'c3', order: 1 },
        { from: 'c2', to: 'br', order: 1 },
        { from: 'c3', to: 'br', order: 1 },
      ],
      annotations: [{ x: 52, y: 78, text: 'H2O attacks C-2', color: '#DC2626' }],
    },
    productDiagram: {
      title: 'trans-β-Halohydrin',
      width: 155,
      height: 90,
      nodes: [
        { id: 'm', label: 'CH3', x: 22, y: 46 },
        { id: 'c2', label: 'C', x: 58, y: 46 },
        { id: 'c3', label: 'CH2', x: 100, y: 46 },
        { id: 'oh', label: 'OH', x: 56, y: 16 },
        { id: 'br', label: 'Br', x: 112, y: 74 },
      ],
      bonds: [
        { from: 'm', to: 'c2', order: 1 },
        { from: 'c2', to: 'c3', order: 1 },
        { from: 'c2', to: 'oh', order: 'wedge' },
        { from: 'c3', to: 'br', order: 'dashed' },
      ],
      annotations: [{ x: 80, y: 86, text: 'Anti + Markovnikov', color: '#047857' }],
    },
  },

  'anti-addition-alkoxyhalogenation': {
    reactantDiagram: CYCLOHEXENE,
    intermediateDiagram: {
      title: 'Cyclic Bromonium Ion',
      width: 125,
      height: 95,
      nodes: [
        { id: 'c1', label: '•', x: 60, y: 14 },
        { id: 'c2', label: '•', x: 90, y: 32 },
        { id: 'c3', label: '•', x: 90, y: 66 },
        { id: 'c4', label: '•', x: 60, y: 84 },
        { id: 'c5', label: '•', x: 30, y: 66 },
        { id: 'c6', label: '•', x: 30, y: 32 },
        { id: 'br', label: 'Br', x: 114, y: 49, charge: '+' },
      ],
      bonds: [
        { from: 'c1', to: 'c2', order: 1 },
        { from: 'c2', to: 'c3', order: 1 },
        { from: 'c3', to: 'c4', order: 1 },
        { from: 'c4', to: 'c5', order: 1 },
        { from: 'c5', to: 'c6', order: 1 },
        { from: 'c6', to: 'c1', order: 1 },
        { from: 'c2', to: 'br', order: 'wedge' },
        { from: 'c3', to: 'br', order: 'wedge' },
      ],
    },
    productDiagram: {
      title: 'trans-β-Haloether',
      width: 140,
      height: 95,
      nodes: [
        { id: 'c1', label: '•', x: 56, y: 14 },
        { id: 'c2', label: '•', x: 86, y: 32 },
        { id: 'c3', label: '•', x: 86, y: 66 },
        { id: 'c4', label: '•', x: 56, y: 84 },
        { id: 'c5', label: '•', x: 26, y: 66 },
        { id: 'c6', label: '•', x: 26, y: 32 },
        { id: 'or', label: 'OR', x: 118, y: 24 },
        { id: 'br', label: 'Br', x: 118, y: 74 },
      ],
      bonds: [
        { from: 'c1', to: 'c2', order: 1 },
        { from: 'c2', to: 'c3', order: 1 },
        { from: 'c3', to: 'c4', order: 1 },
        { from: 'c4', to: 'c5', order: 1 },
        { from: 'c5', to: 'c6', order: 1 },
        { from: 'c6', to: 'c1', order: 1 },
        { from: 'c2', to: 'or', order: 'wedge' },
        { from: 'c3', to: 'br', order: 'dashed' },
      ],
    },
  },

  'oxymercuration-demercuration': {
    reactantDiagram: PROPENE,
    intermediateDiagram: {
      title: 'Cyclic Mercurinium Ion',
      width: 155,
      height: 85,
      nodes: [
        { id: 'm', label: 'CH3', x: 20, y: 64 },
        { id: 'c2', label: 'C', x: 54, y: 52 },
        { id: 'c3', label: 'CH2', x: 100, y: 52 },
        { id: 'hg', label: 'HgOAc', x: 77, y: 18, charge: '+' },
      ],
      bonds: [
        { from: 'm', to: 'c2', order: 1 },
        { from: 'c2', to: 'c3', order: 1 },
        { from: 'c2', to: 'hg', order: 1 },
        { from: 'c3', to: 'hg', order: 1 },
      ],
      annotations: [{ x: 77, y: 80, text: 'No carbocation shift', color: '#047857' }],
    },
    productDiagram: {
      title: 'Propan-2-ol (Markovnikov)',
      width: 145,
      height: 80,
      nodes: [
        { id: 'c1', label: 'CH3', x: 26, y: 52 },
        { id: 'c2', label: 'CH', x: 68, y: 52 },
        { id: 'c3', label: 'CH3', x: 112, y: 52 },
        { id: 'oh', label: 'OH', x: 68, y: 18 },
      ],
      bonds: [
        { from: 'c1', to: 'c2', order: 1 },
        { from: 'c2', to: 'c3', order: 1 },
        { from: 'c2', to: 'oh', order: 1 },
      ],
    },
  },

  'anti-addition-alkoxymercuration': {
    reactantDiagram: PROPENE,
    intermediateDiagram: {
      title: 'Cyclic Mercurinium Ion',
      width: 155,
      height: 85,
      nodes: [
        { id: 'm', label: 'CH3', x: 20, y: 64 },
        { id: 'c2', label: 'C', x: 54, y: 52 },
        { id: 'c3', label: 'CH2', x: 100, y: 52 },
        { id: 'hg', label: 'HgOAc', x: 77, y: 18, charge: '+' },
      ],
      bonds: [
        { from: 'm', to: 'c2', order: 1 },
        { from: 'c2', to: 'c3', order: 1 },
        { from: 'c2', to: 'hg', order: 1 },
        { from: 'c3', to: 'hg', order: 1 },
      ],
    },
    productDiagram: {
      title: 'Markovnikov Ether',
      width: 145,
      height: 80,
      nodes: [
        { id: 'c1', label: 'CH3', x: 26, y: 52 },
        { id: 'c2', label: 'CH', x: 68, y: 52 },
        { id: 'c3', label: 'CH3', x: 112, y: 52 },
        { id: 'or', label: 'OR', x: 68, y: 18 },
      ],
      bonds: [
        { from: 'c1', to: 'c2', order: 1 },
        { from: 'c2', to: 'c3', order: 1 },
        { from: 'c2', to: 'or', order: 1 },
      ],
    },
  },

  'anti-addition-dihydroxylation': {
    reactantDiagram: CYCLOHEXENE,
    intermediateDiagram: {
      title: 'Epoxide Intermediate',
      width: 125,
      height: 95,
      nodes: [
        { id: 'c1', label: '•', x: 56, y: 14 },
        { id: 'c2', label: '•', x: 86, y: 32 },
        { id: 'c3', label: '•', x: 86, y: 66 },
        { id: 'c4', label: '•', x: 56, y: 84 },
        { id: 'c5', label: '•', x: 26, y: 66 },
        { id: 'c6', label: '•', x: 26, y: 32 },
        { id: 'o', label: 'O', x: 112, y: 49 },
      ],
      bonds: [
        { from: 'c1', to: 'c2', order: 1 },
        { from: 'c2', to: 'c3', order: 1 },
        { from: 'c3', to: 'c4', order: 1 },
        { from: 'c4', to: 'c5', order: 1 },
        { from: 'c5', to: 'c6', order: 1 },
        { from: 'c6', to: 'c1', order: 1 },
        { from: 'c2', to: 'o', order: 'wedge' },
        { from: 'c3', to: 'o', order: 'wedge' },
      ],
    },
    productDiagram: {
      title: 'trans-1,2-Diol (±)',
      width: 140,
      height: 95,
      nodes: [
        { id: 'c1', label: '•', x: 56, y: 14 },
        { id: 'c2', label: '•', x: 86, y: 32 },
        { id: 'c3', label: '•', x: 86, y: 66 },
        { id: 'c4', label: '•', x: 56, y: 84 },
        { id: 'c5', label: '•', x: 26, y: 66 },
        { id: 'c6', label: '•', x: 26, y: 32 },
        { id: 'o1', label: 'OH', x: 118, y: 24 },
        { id: 'o2', label: 'OH', x: 118, y: 74 },
      ],
      bonds: [
        { from: 'c1', to: 'c2', order: 1 },
        { from: 'c2', to: 'c3', order: 1 },
        { from: 'c3', to: 'c4', order: 1 },
        { from: 'c4', to: 'c5', order: 1 },
        { from: 'c5', to: 'c6', order: 1 },
        { from: 'c6', to: 'c1', order: 1 },
        { from: 'c2', to: 'o1', order: 'wedge' },
        { from: 'c3', to: 'o2', order: 'dashed' },
      ],
    },
  },

  'anti-addition-prevost': {
    reactantDiagram: CYCLOHEXENE,
    intermediateDiagram: {
      title: 'Cyclic Acetoxonium (Dry)',
      width: 150,
      height: 90,
      nodes: [
        { id: 'c1', label: 'C', x: 46, y: 60 },
        { id: 'c2', label: 'C', x: 100, y: 60 },
        { id: 'o1', label: 'O', x: 46, y: 30 },
        { id: 'o2', label: 'O', x: 100, y: 30 },
        { id: 'cc', label: 'C-Ph', x: 73, y: 16, charge: '+' },
      ],
      bonds: [
        { from: 'c1', to: 'c2', order: 1 },
        { from: 'c1', to: 'o1', order: 1 },
        { from: 'c2', to: 'o2', order: 1 },
        { from: 'o1', to: 'cc', order: 1 },
        { from: 'o2', to: 'cc', order: 1 },
      ],
      annotations: [{ x: 73, y: 82, text: 'No H2O -> anti attack', color: '#B45309' }],
    },
    productDiagram: {
      title: 'trans-1,2-Diol (±)',
      width: 140,
      height: 95,
      nodes: [
        { id: 'c1', label: '•', x: 56, y: 14 },
        { id: 'c2', label: '•', x: 86, y: 32 },
        { id: 'c3', label: '•', x: 86, y: 66 },
        { id: 'c4', label: '•', x: 56, y: 84 },
        { id: 'c5', label: '•', x: 26, y: 66 },
        { id: 'c6', label: '•', x: 26, y: 32 },
        { id: 'o1', label: 'OH', x: 118, y: 24 },
        { id: 'o2', label: 'OH', x: 118, y: 74 },
      ],
      bonds: [
        { from: 'c1', to: 'c2', order: 1 },
        { from: 'c2', to: 'c3', order: 1 },
        { from: 'c3', to: 'c4', order: 1 },
        { from: 'c4', to: 'c5', order: 1 },
        { from: 'c5', to: 'c6', order: 1 },
        { from: 'c6', to: 'c1', order: 1 },
        { from: 'c2', to: 'o1', order: 'wedge' },
        { from: 'c3', to: 'o2', order: 'dashed' },
      ],
    },
  },

  'birch-reduction': {
    reactantDiagram: BUT_2_YNE,
    intermediateDiagram: {
      title: 'trans-Vinyl Radical Anion',
      width: 150,
      height: 85,
      nodes: [
        { id: 'c1', label: 'CH3', x: 24, y: 20 },
        { id: 'c2', label: 'C', x: 56, y: 44, charge: '•' },
        { id: 'c3', label: 'C', x: 96, y: 44, charge: '-' },
        { id: 'c4', label: 'CH3', x: 128, y: 68 },
      ],
      bonds: [
        { from: 'c1', to: 'c2', order: 1 },
        { from: 'c2', to: 'c3', order: 2 },
        { from: 'c3', to: 'c4', order: 1 },
      ],
    },
    productDiagram: TRANS_BUT_2_ENE,
  },

  'anti-addition-propargyl-lialh4': {
    reactantDiagram: {
      title: 'Propargyl Alcohol',
      width: 165,
      height: 65,
      nodes: [
        { id: 'r', label: 'R', x: 18, y: 34 },
        { id: 'c1', label: 'C', x: 50, y: 34 },
        { id: 'c2', label: 'C', x: 86, y: 34 },
        { id: 'c3', label: 'CH2', x: 120, y: 34 },
        { id: 'oh', label: 'OH', x: 148, y: 34 },
      ],
      bonds: [
        { from: 'r', to: 'c1', order: 1 },
        { from: 'c1', to: 'c2', order: 3 },
        { from: 'c2', to: 'c3', order: 1 },
        { from: 'c3', to: 'oh', order: 1 },
      ],
    },
    intermediateDiagram: {
      title: 'Cyclic Aluminate',
      width: 150,
      height: 85,
      nodes: [
        { id: 'c1', label: 'C', x: 46, y: 54 },
        { id: 'c2', label: 'C', x: 90, y: 54 },
        { id: 'c3', label: 'CH2', x: 112, y: 24 },
        { id: 'o', label: 'O', x: 76, y: 16 },
        { id: 'al', label: 'AlH2', x: 44, y: 24, charge: '-' },
        { id: 'r', label: 'R', x: 18, y: 64 },
      ],
      bonds: [
        { from: 'r', to: 'c1', order: 1 },
        { from: 'c1', to: 'c2', order: 2 },
        { from: 'c2', to: 'c3', order: 1 },
        { from: 'c3', to: 'o', order: 1 },
        { from: 'o', to: 'al', order: 1 },
        { from: 'al', to: 'c2', order: 1 },
      ],
    },
    productDiagram: {
      title: '(E)-Allylic Alcohol',
      width: 195,
      height: 85,
      nodes: [
        { id: 'r', label: 'R', x: 20, y: 20 },
        { id: 'c1', label: 'C', x: 52, y: 44 },
        { id: 'c2', label: 'C', x: 92, y: 44 },
        { id: 'c3', label: 'CH2', x: 126, y: 66 },
        { id: 'o', label: 'O', x: 158, y: 66 },
        { id: 'h3', label: 'H', x: 182, y: 66 },
        { id: 'h1', label: 'H', x: 38, y: 70 },
        { id: 'h2', label: 'H', x: 106, y: 20 },
      ],
      bonds: [
        { from: 'r', to: 'c1', order: 1 },
        { from: 'c1', to: 'c2', order: 2 },
        { from: 'c2', to: 'c3', order: 1 },
        { from: 'c3', to: 'o', order: 1 },
        { from: 'o', to: 'h3', order: 1 },
        { from: 'c1', to: 'h1', order: 1 },
        { from: 'c2', to: 'h2', order: 1 },
      ],
    },
  },

  'anti-addition-alkyne-hx': {
    reactantDiagram: BUT_2_YNE,
    intermediateDiagram: {
      title: 'AdE3 Anti TS / Vinyl Cation',
      width: 155,
      height: 85,
      nodes: [
        { id: 'c1', label: 'CH3', x: 24, y: 24 },
        { id: 'c2', label: 'C', x: 60, y: 44, charge: '+' },
        { id: 'c3', label: 'CH', x: 98, y: 44 },
        { id: 'c4', label: 'CH3', x: 132, y: 64 },
      ],
      bonds: [
        { from: 'c1', to: 'c2', order: 1 },
        { from: 'c2', to: 'c3', order: 2 },
        { from: 'c3', to: 'c4', order: 1 },
      ],
      annotations: [{ x: 78, y: 78, text: 'Not universally anti (E/Z mix)', color: '#DC2626' }],
    },
    productDiagram: {
      title: '(E)-2-Bromobut-2-ene (AdE3)',
      width: 155,
      height: 85,
      nodes: [
        { id: 'c1', label: 'CH3', x: 24, y: 20 },
        { id: 'c2', label: 'C', x: 58, y: 44 },
        { id: 'c3', label: 'C', x: 98, y: 44 },
        { id: 'c4', label: 'CH3', x: 130, y: 68 },
        { id: 'br', label: 'Br', x: 40, y: 70 },
        { id: 'h', label: 'H', x: 112, y: 20 },
      ],
      bonds: [
        { from: 'c1', to: 'c2', order: 1 },
        { from: 'c2', to: 'c3', order: 2 },
        { from: 'c3', to: 'c4', order: 1 },
        { from: 'c2', to: 'br', order: 1 },
        { from: 'c3', to: 'h', order: 1 },
      ],
    },
  },

  // ---- SYN-ADDITION (12) ----
  'sabatier-senderens': {
    reactantDiagram: CIS_BUT_2_ENE,
    intermediateDiagram: {
      title: 'Metal Surface Syn-Adsorption',
      width: 145,
      height: 92,
      nodes: [
        { id: 'c2', label: 'C', x: 52, y: 36 },
        { id: 'c3', label: 'C', x: 94, y: 36 },
        { id: 'h1', label: 'H', x: 52, y: 62 },
        { id: 'h2', label: 'H', x: 94, y: 62 },
        { id: 'm1', label: 'Pd/Ni', x: 73, y: 74 },
      ],
      bonds: [
        { from: 'c2', to: 'c3', order: 1 },
        { from: 'c2', to: 'h1', order: 1 },
        { from: 'c3', to: 'h2', order: 1 },
        { from: 'h1', to: 'm1', order: 'dashed' },
        { from: 'h2', to: 'm1', order: 'dashed' },
      ],
    },
    productDiagram: {
      title: 'Alkane (Syn H2 Addition)',
      width: 155,
      height: 85,
      nodes: [
        { id: 'c1', label: 'CH3', x: 24, y: 44 },
        { id: 'c2', label: 'C', x: 58, y: 44 },
        { id: 'c3', label: 'C', x: 98, y: 44 },
        { id: 'c4', label: 'CH3', x: 132, y: 44 },
        { id: 'h1', label: 'H', x: 58, y: 16 },
        { id: 'h2', label: 'H', x: 98, y: 16 },
      ],
      bonds: [
        { from: 'c1', to: 'c2', order: 1 },
        { from: 'c2', to: 'c3', order: 1 },
        { from: 'c3', to: 'c4', order: 1 },
        { from: 'c2', to: 'h1', order: 'wedge' },
        { from: 'c3', to: 'h2', order: 'wedge' },
      ],
    },
  },

  'lindlar-reduction': {
    reactantDiagram: BUT_2_YNE,
    productDiagram: CIS_BUT_2_ENE,
  },

  'syn-addition-p2-ni2b': {
    reactantDiagram: BUT_2_YNE,
    productDiagram: CIS_BUT_2_ENE,
  },

  'syn-addition-hydroboration-protonolysis': {
    reactantDiagram: BUT_2_YNE,
    intermediateDiagram: {
      title: 'cis-Vinylborane',
      width: 150,
      height: 85,
      nodes: [
        { id: 'c1', label: 'CH3', x: 24, y: 20 },
        { id: 'c2', label: 'C', x: 56, y: 44 },
        { id: 'c3', label: 'C', x: 96, y: 44 },
        { id: 'c4', label: 'CH3', x: 128, y: 20 },
        { id: 'b', label: 'BR2', x: 40, y: 70 },
        { id: 'h', label: 'H', x: 112, y: 70 },
      ],
      bonds: [
        { from: 'c1', to: 'c2', order: 1 },
        { from: 'c2', to: 'c3', order: 2 },
        { from: 'c3', to: 'c4', order: 1 },
        { from: 'c2', to: 'b', order: 1 },
        { from: 'c3', to: 'h', order: 1 },
      ],
    },
    productDiagram: CIS_BUT_2_ENE,
  },

  'hydroboration-oxidation': {
    reactantDiagram: PROPENE,
    intermediateDiagram: {
      title: '4-Membered Syn TS',
      width: 175,
      height: 92,
      nodes: [
        { id: 'm', label: 'CH3', x: 20, y: 20 },
        { id: 'c2', label: 'CH', x: 66, y: 36 },
        { id: 'c3', label: 'CH2', x: 124, y: 36 },
        { id: 'h', label: 'H', x: 66, y: 76 },
        { id: 'b', label: 'BH2', x: 124, y: 76 },
      ],
      bonds: [
        { from: 'm', to: 'c2', order: 1 },
        { from: 'c2', to: 'c3', order: 2 },
        { from: 'c2', to: 'h', order: 'dashed' },
        { from: 'c3', to: 'b', order: 'dashed' },
        { from: 'h', to: 'b', order: 1 },
      ],
    },
    productDiagram: {
      title: 'Propan-1-ol (Anti-Mark.)',
      width: 185,
      height: 88,
      nodes: [
        { id: 'c1', label: 'CH3', x: 20, y: 48 },
        { id: 'c2', label: 'CH2', x: 74, y: 48 },
        { id: 'c3', label: 'CH2', x: 128, y: 48 },
        { id: 'oh', label: 'OH', x: 164, y: 20 },
      ],
      bonds: [
        { from: 'c1', to: 'c2', order: 1 },
        { from: 'c2', to: 'c3', order: 1 },
        { from: 'c3', to: 'oh', order: 'wedge' },
      ],
      annotations: [{ x: 92, y: 78, text: 'Syn H & OH addition', color: '#047857' }],
    },
    productDiagrams: [
      {
        title: 'Propan-1-ol (Anti-Mark.)',
        width: 185,
        height: 88,
        nodes: [
          { id: 'c1', label: 'CH3', x: 20, y: 48 },
          { id: 'c2', label: 'CH2', x: 74, y: 48 },
          { id: 'c3', label: 'CH2', x: 128, y: 48 },
          { id: 'oh', label: 'OH', x: 164, y: 20 },
        ],
        bonds: [
          { from: 'c1', to: 'c2', order: 1 },
          { from: 'c2', to: 'c3', order: 1 },
          { from: 'c3', to: 'oh', order: 'wedge' },
        ],
        annotations: [{ x: 92, y: 78, text: 'Syn H & OH addition', color: '#047857' }],
      },
      {
        title: 'Boric Acid B(OH)3',
        width: 140,
        height: 92,
        nodes: [
          { id: 'b', label: 'B', x: 70, y: 46 },
          { id: 'o1', label: 'OH', x: 70, y: 12 },
          { id: 'o2', label: 'OH', x: 28, y: 70 },
          { id: 'o3', label: 'OH', x: 112, y: 70 },
        ],
        bonds: [
          { from: 'b', to: 'o1', order: 1 },
          { from: 'b', to: 'o2', order: 1 },
          { from: 'b', to: 'o3', order: 1 },
        ],
      },
    ],
  },

  'syn-addition-baeyers-kmno4': {
    reactantDiagram: CIS_BUT_2_ENE,
    intermediateDiagram: {
      title: 'Cyclic Manganate(V) Ester',
      width: 145,
      height: 85,
      nodes: [
        { id: 'c1', label: 'C', x: 46, y: 60 },
        { id: 'c2', label: 'C', x: 96, y: 60 },
        { id: 'o1', label: 'O', x: 46, y: 30 },
        { id: 'o2', label: 'O', x: 96, y: 30 },
        { id: 'mn', label: 'MnO2', x: 71, y: 14, charge: '-' },
      ],
      bonds: [
        { from: 'c1', to: 'c2', order: 1 },
        { from: 'c1', to: 'o1', order: 1 },
        { from: 'c2', to: 'o2', order: 1 },
        { from: 'o1', to: 'mn', order: 1 },
        { from: 'o2', to: 'mn', order: 1 },
      ],
    },
    productDiagram: {
      title: 'meso-Butane-2,3-diol',
      width: 155,
      height: 90,
      nodes: [
        { id: 'c1', label: 'CH3', x: 24, y: 44 },
        { id: 'c2', label: 'C', x: 58, y: 44 },
        { id: 'c3', label: 'C', x: 98, y: 44 },
        { id: 'c4', label: 'CH3', x: 132, y: 44 },
        { id: 'o1', label: 'OH', x: 56, y: 16 },
        { id: 'o2', label: 'OH', x: 100, y: 16 },
      ],
      bonds: [
        { from: 'c1', to: 'c2', order: 1 },
        { from: 'c2', to: 'c3', order: 1 },
        { from: 'c3', to: 'c4', order: 1 },
        { from: 'c2', to: 'o1', order: 'wedge' },
        { from: 'c3', to: 'o2', order: 'wedge' },
      ],
      annotations: [{ x: 78, y: 82, text: 'CSM: Cis + Syn = MESO', color: '#047857' }],
    },
  },

  'syn-addition-oso4': {
    reactantDiagram: CYCLOHEXENE,
    intermediateDiagram: {
      title: 'Cyclic Osmate(VI) Ester',
      width: 145,
      height: 85,
      nodes: [
        { id: 'c1', label: 'C', x: 46, y: 60 },
        { id: 'c2', label: 'C', x: 96, y: 60 },
        { id: 'o1', label: 'O', x: 46, y: 30 },
        { id: 'o2', label: 'O', x: 96, y: 30 },
        { id: 'os', label: 'OsO2', x: 71, y: 14 },
      ],
      bonds: [
        { from: 'c1', to: 'c2', order: 1 },
        { from: 'c1', to: 'o1', order: 1 },
        { from: 'c2', to: 'o2', order: 1 },
        { from: 'o1', to: 'os', order: 1 },
        { from: 'o2', to: 'os', order: 1 },
      ],
    },
    productDiagram: {
      title: 'cis-Cyclohexane-1,2-diol',
      width: 140,
      height: 95,
      nodes: [
        { id: 'c1', label: '•', x: 56, y: 14 },
        { id: 'c2', label: '•', x: 86, y: 32 },
        { id: 'c3', label: '•', x: 86, y: 66 },
        { id: 'c4', label: '•', x: 56, y: 84 },
        { id: 'c5', label: '•', x: 26, y: 66 },
        { id: 'c6', label: '•', x: 26, y: 32 },
        { id: 'o1', label: 'OH', x: 118, y: 24 },
        { id: 'o2', label: 'OH', x: 118, y: 74 },
      ],
      bonds: [
        { from: 'c1', to: 'c2', order: 1 },
        { from: 'c2', to: 'c3', order: 1 },
        { from: 'c3', to: 'c4', order: 1 },
        { from: 'c4', to: 'c5', order: 1 },
        { from: 'c5', to: 'c6', order: 1 },
        { from: 'c6', to: 'c1', order: 1 },
        { from: 'c2', to: 'o1', order: 'wedge' },
        { from: 'c3', to: 'o2', order: 'wedge' },
      ],
    },
  },

  'syn-addition-woodward': {
    reactantDiagram: CYCLOHEXENE,
    intermediateDiagram: {
      title: 'Acetoxonium + H2O Trap',
      width: 150,
      height: 90,
      nodes: [
        { id: 'c1', label: 'C', x: 46, y: 60 },
        { id: 'c2', label: 'C', x: 100, y: 60 },
        { id: 'o1', label: 'O', x: 46, y: 30 },
        { id: 'o2', label: 'O', x: 100, y: 30 },
        { id: 'cc', label: 'C-Me', x: 73, y: 16, charge: '+' },
      ],
      bonds: [
        { from: 'c1', to: 'c2', order: 1 },
        { from: 'c1', to: 'o1', order: 1 },
        { from: 'c2', to: 'o2', order: 1 },
        { from: 'o1', to: 'cc', order: 1 },
        { from: 'o2', to: 'cc', order: 1 },
      ],
      annotations: [{ x: 73, y: 82, text: 'Wet AcOH -> cis-diol', color: '#047857' }],
    },
    productDiagram: {
      title: 'cis-Cyclohexane-1,2-diol',
      width: 140,
      height: 95,
      nodes: [
        { id: 'c1', label: '•', x: 56, y: 14 },
        { id: 'c2', label: '•', x: 86, y: 32 },
        { id: 'c3', label: '•', x: 86, y: 66 },
        { id: 'c4', label: '•', x: 56, y: 84 },
        { id: 'c5', label: '•', x: 26, y: 66 },
        { id: 'c6', label: '•', x: 26, y: 32 },
        { id: 'o1', label: 'OH', x: 118, y: 24 },
        { id: 'o2', label: 'OH', x: 118, y: 74 },
      ],
      bonds: [
        { from: 'c1', to: 'c2', order: 1 },
        { from: 'c2', to: 'c3', order: 1 },
        { from: 'c3', to: 'c4', order: 1 },
        { from: 'c4', to: 'c5', order: 1 },
        { from: 'c5', to: 'c6', order: 1 },
        { from: 'c6', to: 'c1', order: 1 },
        { from: 'c2', to: 'o1', order: 'wedge' },
        { from: 'c3', to: 'o2', order: 'wedge' },
      ],
    },
  },

  'syn-addition-epoxidation': {
    reactantDiagram: CIS_BUT_2_ENE,
    productDiagram: {
      title: 'cis-2,3-Dimethyloxirane',
      width: 145,
      height: 85,
      nodes: [
        { id: 'c1', label: 'C', x: 50, y: 54 },
        { id: 'c2', label: 'C', x: 96, y: 54 },
        { id: 'o', label: 'O', x: 73, y: 18 },
        { id: 'm1', label: 'CH3', x: 22, y: 68 },
        { id: 'm2', label: 'CH3', x: 124, y: 68 },
      ],
      bonds: [
        { from: 'c1', to: 'c2', order: 1 },
        { from: 'c1', to: 'o', order: 1 },
        { from: 'c2', to: 'o', order: 1 },
        { from: 'c1', to: 'm1', order: 'wedge' },
        { from: 'c2', to: 'm2', order: 'wedge' },
      ],
    },
  },

  'simmons-smith-reaction': {
    reactantDiagram: CIS_BUT_2_ENE,
    intermediateDiagram: {
      title: 'Carbenoid ICH2ZnI',
      width: 140,
      height: 70,
      nodes: [
        { id: 'i', label: 'I', x: 24, y: 36 },
        { id: 'c', label: 'CH2', x: 64, y: 36 },
        { id: 'zn', label: 'ZnI', x: 110, y: 36 },
      ],
      bonds: [
        { from: 'i', to: 'c', order: 1 },
        { from: 'c', to: 'zn', order: 1 },
      ],
    },
    productDiagram: {
      title: 'cis-1,2-Dimethylcyclopropane',
      width: 145,
      height: 85,
      nodes: [
        { id: 'c1', label: 'C', x: 50, y: 54 },
        { id: 'c2', label: 'C', x: 96, y: 54 },
        { id: 'c3', label: 'CH2', x: 73, y: 18 },
        { id: 'm1', label: 'CH3', x: 22, y: 68 },
        { id: 'm2', label: 'CH3', x: 124, y: 68 },
      ],
      bonds: [
        { from: 'c1', to: 'c2', order: 1 },
        { from: 'c1', to: 'c3', order: 1 },
        { from: 'c2', to: 'c3', order: 1 },
        { from: 'c1', to: 'm1', order: 'wedge' },
        { from: 'c2', to: 'm2', order: 'wedge' },
      ],
    },
  },

  'syn-addition-singlet-carbene': {
    reactantDiagram: CIS_BUT_2_ENE,
    intermediateDiagram: {
      title: 'Singlet :CCl2 Carbene',
      width: 120,
      height: 75,
      nodes: [
        { id: 'c', label: ':C', x: 60, y: 24 },
        { id: 'cl1', label: 'Cl', x: 34, y: 58 },
        { id: 'cl2', label: 'Cl', x: 86, y: 58 },
      ],
      bonds: [
        { from: 'c', to: 'cl1', order: 1 },
        { from: 'c', to: 'cl2', order: 1 },
      ],
    },
    productDiagram: {
      title: 'cis-1,1-Dichloro-2,3-dimethylcyclopropane',
      width: 155,
      height: 85,
      nodes: [
        { id: 'c1', label: 'C', x: 52, y: 54 },
        { id: 'c2', label: 'C', x: 98, y: 54 },
        { id: 'c3', label: 'CCl2', x: 75, y: 18 },
        { id: 'm1', label: 'CH3', x: 24, y: 68 },
        { id: 'm2', label: 'CH3', x: 126, y: 68 },
      ],
      bonds: [
        { from: 'c1', to: 'c2', order: 1 },
        { from: 'c1', to: 'c3', order: 1 },
        { from: 'c2', to: 'c3', order: 1 },
        { from: 'c1', to: 'm1', order: 'wedge' },
        { from: 'c2', to: 'm2', order: 'wedge' },
      ],
    },
  },

  'syn-addition-diimide': {
    reactantDiagram: CIS_BUT_2_ENE,
    intermediateDiagram: {
      title: '6-Membered Cyclic N2H2 TS',
      width: 145,
      height: 85,
      nodes: [
        { id: 'c1', label: 'C', x: 44, y: 24 },
        { id: 'c2', label: 'C', x: 100, y: 24 },
        { id: 'h1', label: 'H', x: 44, y: 50 },
        { id: 'h2', label: 'H', x: 100, y: 50 },
        { id: 'n1', label: 'N', x: 56, y: 74 },
        { id: 'n2', label: 'N', x: 88, y: 74 },
      ],
      bonds: [
        { from: 'c1', to: 'c2', order: 2 },
        { from: 'c1', to: 'h1', order: 'dashed' },
        { from: 'c2', to: 'h2', order: 'dashed' },
        { from: 'h1', to: 'n1', order: 'dashed' },
        { from: 'h2', to: 'n2', order: 'dashed' },
        { from: 'n1', to: 'n2', order: 2 },
      ],
    },
    productDiagram: {
      title: 'Butane (+ N2↑)',
      width: 155,
      height: 85,
      nodes: [
        { id: 'c1', label: 'CH3', x: 24, y: 44 },
        { id: 'c2', label: 'C', x: 58, y: 44 },
        { id: 'c3', label: 'C', x: 98, y: 44 },
        { id: 'c4', label: 'CH3', x: 132, y: 44 },
        { id: 'h1', label: 'H', x: 58, y: 16 },
        { id: 'h2', label: 'H', x: 98, y: 16 },
      ],
      bonds: [
        { from: 'c1', to: 'c2', order: 1 },
        { from: 'c2', to: 'c3', order: 1 },
        { from: 'c3', to: 'c4', order: 1 },
        { from: 'c2', to: 'h1', order: 'wedge' },
        { from: 'c3', to: 'h2', order: 'wedge' },
      ],
    },
  },
};
