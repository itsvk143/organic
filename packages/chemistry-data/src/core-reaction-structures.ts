import type { ChemicalDiagramSpec, NamedReaction } from '@organic/shared-types';

type ReactionStructures = NamedReaction['structures'];

function makeHexRing(
  title: string,
  sub?: { label: string; pos?: 'top' | 'right' },
  sub2?: { label: string; pos: 'top' | 'right' }
): ChemicalDiagramSpec {
  // Exact regular hexagon (radius R = 34, side = 34.00, internal angles = 120.00°)
  const hasTop = sub?.pos === 'top' || sub2?.pos === 'top';
  const cx = 56;
  const cy = hasTop ? 68 : 50;
  const r = 34;
  const dx = Number((r * Math.cos(Math.PI / 6)).toFixed(2)); // 29.44
  const dy = r / 2; // 17
  const nodes: ChemicalDiagramSpec['nodes'] = [
    { id: 'c1', label: '•', x: cx, y: cy - r },
    { id: 'c2', label: '•', x: cx + dx, y: cy - dy },
    { id: 'c3', label: '•', x: cx + dx, y: cy + dy },
    { id: 'c4', label: '•', x: cx, y: cy + r },
    { id: 'c5', label: '•', x: cx - dx, y: cy + dy },
    { id: 'c6', label: '•', x: cx - dx, y: cy - dy },
  ];
  const bonds: ChemicalDiagramSpec['bonds'] = [
    { from: 'c1', to: 'c2', order: 'aromatic' },
    { from: 'c2', to: 'c3', order: 1 },
    { from: 'c3', to: 'c4', order: 'aromatic' },
    { from: 'c4', to: 'c5', order: 1 },
    { from: 'c5', to: 'c6', order: 'aromatic' },
    { from: 'c6', to: 'c1', order: 1 },
  ];
  const addSub = (id: string, s: { label: string; pos?: 'top' | 'right' }) => {
    const sx = s.pos === 'top' ? cx : Number((cx + dx + 32).toFixed(2));
    const sy = s.pos === 'top' ? cy - r - 28 : cy - dy;
    const anchor = s.pos === 'top' ? 'c1' : 'c2';
    nodes.push({ id, label: s.label, x: sx, y: sy });
    bonds.push({ from: anchor, to: id, order: 1 });
  };
  if (sub) addSub('sub', sub);
  if (sub2) addSub('sub2', sub2);
  const hasRight = sub?.pos !== 'top' || sub2?.pos === 'right';
  return { title, width: hasRight ? 160 : 120, height: hasTop ? 118 : 100, nodes, bonds };
}

function makeCyclohexene(title: string): ChemicalDiagramSpec {
  const cx = 80;
  const cy = 58;
  const r = 34;
  const nodes: ChemicalDiagramSpec['nodes'] = [];
  for (let i = 0; i < 6; i++) {
    const a = (-Math.PI / 2) + (i * Math.PI) / 3;
    nodes.push({ id: `c${i + 1}`, label: '•', x: Math.round(cx + r * Math.cos(a)), y: Math.round(cy + r * Math.sin(a)) });
  }
  const bonds: ChemicalDiagramSpec['bonds'] = [
    { from: 'c1', to: 'c2', order: 2 },
    { from: 'c2', to: 'c3', order: 1 },
    { from: 'c3', to: 'c4', order: 1 },
    { from: 'c4', to: 'c5', order: 1 },
    { from: 'c5', to: 'c6', order: 1 },
    { from: 'c6', to: 'c1', order: 1 },
  ];
  return { title, width: 160, height: 116, nodes, bonds };
}

function makeOctalone(title: string): ChemicalDiagramSpec {
  // Fused 6+6 bicyclic octalone (α,β-unsaturated ketone)
  const nodes: ChemicalDiagramSpec['nodes'] = [
    { id: 'c1', label: '•', x: 52, y: 24 },
    { id: 'c2', label: '•', x: 82, y: 40 },
    { id: 'c3', label: '•', x: 82, y: 74 },
    { id: 'c4', label: '•', x: 52, y: 90 },
    { id: 'c5', label: '•', x: 22, y: 74 },
    { id: 'c6', label: '•', x: 22, y: 40 },
    { id: 'c7', label: '•', x: 112, y: 24 },
    { id: 'c8', label: '•', x: 142, y: 40 },
    { id: 'c9', label: '•', x: 142, y: 74 },
    { id: 'c10', label: '•', x: 112, y: 90 },
    { id: 'o1', label: 'O', x: 170, y: 24 },
  ];
  const bonds: ChemicalDiagramSpec['bonds'] = [
    { from: 'c1', to: 'c2', order: 1 },
    { from: 'c2', to: 'c3', order: 1 },
    { from: 'c3', to: 'c4', order: 1 },
    { from: 'c4', to: 'c5', order: 1 },
    { from: 'c5', to: 'c6', order: 1 },
    { from: 'c6', to: 'c1', order: 1 },
    { from: 'c2', to: 'c7', order: 1 },
    { from: 'c7', to: 'c8', order: 1 },
    { from: 'c8', to: 'c9', order: 1 },
    { from: 'c9', to: 'c10', order: 2 },
    { from: 'c10', to: 'c3', order: 1 },
    { from: 'c8', to: 'o1', order: 2 },
  ];
  return { title, width: 194, height: 114, nodes, bonds };
}

function makeButadiene(title: string): ChemicalDiagramSpec {
  return {
    title,
    width: 190,
    height: 60,
    nodes: [
      { id: 'a', label: 'CH2', x: 24, y: 34 },
      { id: 'b', label: 'CH', x: 70, y: 34 },
      { id: 'c', label: 'CH', x: 118, y: 34 },
      { id: 'd', label: 'CH2', x: 164, y: 34 },
    ],
    bonds: [
      { from: 'a', to: 'b', order: 2 },
      { from: 'b', to: 'c', order: 1 },
      { from: 'c', to: 'd', order: 2 },
    ],
  };
}

function makeEnone(title: string): ChemicalDiagramSpec {
  return {
    title,
    width: 196,
    height: 84,
    nodes: [
      { id: 'a', label: 'CH2', x: 22, y: 56 },
      { id: 'b', label: 'CH', x: 66, y: 56 },
      { id: 'c', label: 'C', x: 116, y: 56 },
      { id: 'o', label: 'O', x: 116, y: 18 },
      { id: 'd', label: 'CH3', x: 166, y: 56 },
    ],
    bonds: [
      { from: 'a', to: 'b', order: 2 },
      { from: 'b', to: 'c', order: 1 },
      { from: 'c', to: 'o', order: 2 },
      { from: 'c', to: 'd', order: 1 },
    ],
  };
}

function makeBut1Ene(title: string): ChemicalDiagramSpec {
  return {
    title,
    width: 190,
    height: 60,
    nodes: [
      { id: 'a', label: 'CH2', x: 24, y: 34 },
      { id: 'b', label: 'CH', x: 70, y: 34 },
      { id: 'c', label: 'CH2', x: 118, y: 34 },
      { id: 'd', label: 'CH3', x: 164, y: 34 },
    ],
    bonds: [
      { from: 'a', to: 'b', order: 2 },
      { from: 'b', to: 'c', order: 1 },
      { from: 'c', to: 'd', order: 1 },
    ],
  };
}

function makeBenzoin(title: string): ChemicalDiagramSpec {
  return {
    title,
    width: 215,
    height: 102,
    nodes: [
      { id: 'p1', label: 'Ph', x: 22, y: 56 },
      { id: 'ca', label: 'C', x: 68, y: 56 },
      { id: 'oh', label: 'OH', x: 68, y: 18 },
      { id: 'h', label: 'H', x: 68, y: 90 },
      { id: 'cb', label: 'C', x: 124, y: 56 },
      { id: 'o', label: 'O', x: 124, y: 18 },
      { id: 'p2', label: 'Ph', x: 176, y: 56 },
    ],
    bonds: [
      { from: 'p1', to: 'ca', order: 1 },
      { from: 'ca', to: 'oh', order: 1 },
      { from: 'ca', to: 'h', order: 1 },
      { from: 'ca', to: 'cb', order: 1 },
      { from: 'cb', to: 'o', order: 2 },
      { from: 'cb', to: 'p2', order: 1 },
    ],
  };
}

function makeBenzil(title: string): ChemicalDiagramSpec {
  return {
    title,
    width: 205,
    height: 86,
    nodes: [
      { id: 'p1', label: 'Ph', x: 22, y: 58 },
      { id: 'ca', label: 'C', x: 68, y: 58 },
      { id: 'oa', label: 'O', x: 68, y: 18 },
      { id: 'cb', label: 'C', x: 124, y: 58 },
      { id: 'ob', label: 'O', x: 124, y: 18 },
      { id: 'p2', label: 'Ph', x: 176, y: 58 },
    ],
    bonds: [
      { from: 'p1', to: 'ca', order: 1 },
      { from: 'ca', to: 'oa', order: 2 },
      { from: 'ca', to: 'cb', order: 1 },
      { from: 'cb', to: 'ob', order: 2 },
      { from: 'cb', to: 'p2', order: 1 },
    ],
  };
}

function makeBetaKetoEster(title: string): ChemicalDiagramSpec {
  return {
    title,
    width: 250,
    height: 86,
    nodes: [
      { id: 'r1', label: 'RCH2', x: 24, y: 58 },
      { id: 'c1', label: 'C', x: 74, y: 58 },
      { id: 'o1', label: 'O', x: 74, y: 18 },
      { id: 'c2', label: 'CH(R)', x: 126, y: 58 },
      { id: 'c3', label: 'C', x: 178, y: 58 },
      { id: 'o2', label: 'O', x: 178, y: 18 },
      { id: 'oet', label: 'OEt', x: 226, y: 58 },
    ],
    bonds: [
      { from: 'r1', to: 'c1', order: 1 },
      { from: 'c1', to: 'o1', order: 2 },
      { from: 'c1', to: 'c2', order: 1 },
      { from: 'c2', to: 'c3', order: 1 },
      { from: 'c3', to: 'o2', order: 2 },
      { from: 'c3', to: 'oet', order: 1 },
    ],
  };
}

function makeBetaHydroxyEster(title: string): ChemicalDiagramSpec {
  return {
    title,
    width: 250,
    height: 102,
    nodes: [
      { id: 'p', label: 'Ph', x: 22, y: 56 },
      { id: 'c1', label: 'C', x: 66, y: 56 },
      { id: 'oh', label: 'OH', x: 66, y: 18 },
      { id: 'h', label: 'H', x: 66, y: 90 },
      { id: 'c2', label: 'CH2', x: 118, y: 56 },
      { id: 'c3', label: 'C', x: 170, y: 56 },
      { id: 'o', label: 'O', x: 170, y: 18 },
      { id: 'oet', label: 'OEt', x: 220, y: 56 },
    ],
    bonds: [
      { from: 'p', to: 'c1', order: 1 },
      { from: 'c1', to: 'oh', order: 1 },
      { from: 'c1', to: 'h', order: 1 },
      { from: 'c1', to: 'c2', order: 1 },
      { from: 'c2', to: 'c3', order: 1 },
      { from: 'c3', to: 'o', order: 2 },
      { from: 'c3', to: 'oet', order: 1 },
    ],
  };
}

function make15Dicarbonyl(title: string): ChemicalDiagramSpec {
  return {
    title,
    width: 255,
    height: 86,
    nodes: [
      { id: 'a', label: '(EtOOC)2CH', x: 38, y: 58 },
      { id: 'b', label: 'CH2', x: 96, y: 58 },
      { id: 'c', label: 'CH2', x: 142, y: 58 },
      { id: 'd', label: 'C', x: 188, y: 58 },
      { id: 'o', label: 'O', x: 188, y: 18 },
      { id: 'e', label: 'CH3', x: 234, y: 58 },
    ],
    bonds: [
      { from: 'a', to: 'b', order: 1 },
      { from: 'b', to: 'c', order: 1 },
      { from: 'c', to: 'd', order: 1 },
      { from: 'd', to: 'o', order: 2 },
      { from: 'd', to: 'e', order: 1 },
    ],
  };
}

function makeHomologatedAcid(title: string): ChemicalDiagramSpec {
  return {
    title,
    width: 205,
    height: 86,
    nodes: [
      { id: 'r', label: 'R', x: 22, y: 58 },
      { id: 'ch2', label: 'CH2', x: 68, y: 58 },
      { id: 'c', label: 'C', x: 120, y: 58 },
      { id: 'o', label: 'O', x: 120, y: 18 },
      { id: 'oh', label: 'OH', x: 170, y: 58 },
    ],
    bonds: [
      { from: 'r', to: 'ch2', order: 1 },
      { from: 'ch2', to: 'c', order: 1 },
      { from: 'c', to: 'o', order: 2 },
      { from: 'c', to: 'oh', order: 1 },
    ],
  };
}

function makeHydroxamicEster(title: string): ChemicalDiagramSpec {
  return {
    title,
    width: 220,
    height: 86,
    nodes: [
      { id: 'r', label: 'R', x: 22, y: 58 },
      { id: 'c', label: 'C', x: 68, y: 58 },
      { id: 'o', label: 'O', x: 68, y: 18 },
      { id: 'nh', label: 'NH', x: 120, y: 58 },
      { id: 'ac', label: 'OCOR\'', x: 178, y: 58 },
    ],
    bonds: [
      { from: 'r', to: 'c', order: 1 },
      { from: 'c', to: 'o', order: 2 },
      { from: 'c', to: 'nh', order: 1 },
      { from: 'nh', to: 'ac', order: 1 },
    ],
  };
}

function makeCyclohexanone(title: string, c2Sub?: string, isEnone = false): ChemicalDiagramSpec {
  const cx = 56;
  const cy = 68;
  const r = 34;
  const dx = Number((r * Math.cos(Math.PI / 6)).toFixed(2));
  const dy = r / 2;
  const nodes: ChemicalDiagramSpec['nodes'] = [
    { id: 'c1', label: '•', x: cx, y: cy - r },
    { id: 'c2', label: '•', x: cx + dx, y: cy - dy },
    { id: 'c3', label: '•', x: cx + dx, y: cy + dy },
    { id: 'c4', label: '•', x: cx, y: cy + r },
    { id: 'c5', label: '•', x: cx - dx, y: cy + dy },
    { id: 'c6', label: '•', x: cx - dx, y: cy - dy },
    { id: 'o1', label: 'O', x: cx, y: cy - r - 28, lonePairs: 2 },
  ];
  const bonds: ChemicalDiagramSpec['bonds'] = [
    { from: 'c1', to: 'c2', order: 1 },
    { from: 'c2', to: 'c3', order: isEnone ? 2 : 1 },
    { from: 'c3', to: 'c4', order: 1 },
    { from: 'c4', to: 'c5', order: 1 },
    { from: 'c5', to: 'c6', order: 1 },
    { from: 'c6', to: 'c1', order: 1 },
    { from: 'c1', to: 'o1', order: 2 },
  ];
  if (c2Sub) {
    nodes.push({ id: 'sub', label: c2Sub, x: Number((cx + dx + 32).toFixed(2)), y: cy - dy });
    bonds.push({ from: 'c2', to: 'sub', order: 1 });
  }
  return { title, width: c2Sub ? 160 : 120, height: 118, nodes, bonds };
}

function makeArylCarbonyl(
  title: string,
  rGroup: string,
  orthoTopLabel?: string
): ChemicalDiagramSpec {
  const cx = 56;
  const cy = 78;
  const r = 34;
  const dx = Number((r * Math.cos(Math.PI / 6)).toFixed(2));
  const dy = r / 2;
  const carbX = Number((cx + dx + 33).toFixed(2));
  const carbY = cy - dy - 19;
  const nodes: ChemicalDiagramSpec['nodes'] = [
    { id: 'c1', label: '•', x: cx, y: cy - r },
    { id: 'c2', label: '•', x: cx + dx, y: cy - dy },
    { id: 'c3', label: '•', x: cx + dx, y: cy + dy },
    { id: 'c4', label: '•', x: cx, y: cy + r },
    { id: 'c5', label: '•', x: cx - dx, y: cy + dy },
    { id: 'c6', label: '•', x: cx - dx, y: cy - dy },
    { id: 'carb', label: 'C', x: carbX, y: carbY },
    { id: 'o1', label: 'O', x: carbX, y: carbY - 36, lonePairs: 2 },
    { id: 'rg', label: rGroup, x: Number((carbX + 33).toFixed(2)), y: cy - dy },
  ];
  const bonds: ChemicalDiagramSpec['bonds'] = [
    { from: 'c1', to: 'c2', order: 'aromatic' },
    { from: 'c2', to: 'c3', order: 1 },
    { from: 'c3', to: 'c4', order: 'aromatic' },
    { from: 'c4', to: 'c5', order: 1 },
    { from: 'c5', to: 'c6', order: 'aromatic' },
    { from: 'c6', to: 'c1', order: 1 },
    { from: 'c2', to: 'carb', order: 1 },
    { from: 'carb', to: 'o1', order: 2 },
    { from: 'carb', to: 'rg', order: 1 },
  ];
  if (orthoTopLabel) {
    nodes.push({ id: 'ortho', label: orthoTopLabel, x: cx, y: cy - r - 36 });
    bonds.push({ from: 'c1', to: 'ortho', order: 1 });
  }
  return { title, width: 185, height: 128, nodes, bonds };
}

function makeCyclopentylEster(title: string): ChemicalDiagramSpec {
  // Regular pentagon ring (c1..c5) + C(=O)-O-C2H5 at c2
  const cx = 50;
  const cy = 62;
  const r = 30;
  const pt = (deg: number) => ({
    x: Number((cx + r * Math.cos((deg * Math.PI) / 180)).toFixed(2)),
    y: Number((cy + r * Math.sin((deg * Math.PI) / 180)).toFixed(2)),
  });
  const p1 = pt(-90);
  const p2 = pt(-18);
  const p3 = pt(54);
  const p4 = pt(126);
  const p5 = pt(198);
  const carbX = Number((p2.x + 34).toFixed(2));
  const carbY = Number((p2.y - 16).toFixed(2));
  return {
    title,
    width: 205,
    height: 112,
    nodes: [
      { id: 'c1', label: '•', ...p1 },
      { id: 'c2', label: '•', ...p2 },
      { id: 'c3', label: '•', ...p3 },
      { id: 'c4', label: '•', ...p4 },
      { id: 'c5', label: '•', ...p5 },
      { id: 'carb', label: 'C', x: carbX, y: carbY },
      { id: 'o1', label: 'O', x: carbX, y: carbY - 34, lonePairs: 2 },
      { id: 'o2', label: 'O', x: Number((carbX + 34).toFixed(2)), y: p2.y },
      { id: 'et', label: 'C2H5', x: Number((carbX + 72).toFixed(2)), y: p2.y },
    ],
    bonds: [
      { from: 'c1', to: 'c2', order: 1 },
      { from: 'c2', to: 'c3', order: 1 },
      { from: 'c3', to: 'c4', order: 1 },
      { from: 'c4', to: 'c5', order: 1 },
      { from: 'c5', to: 'c1', order: 1 },
      { from: 'c2', to: 'carb', order: 1 },
      { from: 'carb', to: 'o1', order: 2 },
      { from: 'carb', to: 'o2', order: 1 },
      { from: 'o2', to: 'et', order: 1 },
    ],
  };
}

function makeArylSulfonyl(title: string, attachedGroup: string): ChemicalDiagramSpec {
  const cx = 56;
  const cy = 62;
  const r = 34;
  const dx = Number((r * Math.cos(Math.PI / 6)).toFixed(2));
  const dy = r / 2;
  const sx = Number((cx + dx + 34).toFixed(2));
  const sy = cy;
  return {
    title,
    width: 190,
    height: 124,
    nodes: [
      { id: 'c1', label: '•', x: cx, y: cy - r },
      { id: 'c2', label: '•', x: cx + dx, y: cy - dy },
      { id: 'c3', label: '•', x: cx + dx, y: cy + dy },
      { id: 'c4', label: '•', x: cx, y: cy + r },
      { id: 'c5', label: '•', x: cx - dx, y: cy + dy },
      { id: 'c6', label: '•', x: cx - dx, y: cy - dy },
      { id: 's', label: 'S', x: sx, y: sy },
      { id: 'o1', label: 'O', x: sx, y: sy - 38, lonePairs: 2 },
      { id: 'o2', label: 'O', x: sx, y: sy + 38, lonePairs: 2 },
      { id: 'g', label: attachedGroup, x: Number((sx + 40).toFixed(2)), y: sy },
    ],
    bonds: [
      { from: 'c1', to: 'c2', order: 'aromatic' },
      { from: 'c2', to: 'c3', order: 1 },
      { from: 'c3', to: 'c4', order: 'aromatic' },
      { from: 'c4', to: 'c5', order: 1 },
      { from: 'c5', to: 'c6', order: 'aromatic' },
      { from: 'c6', to: 'c1', order: 1 },
      { from: 'c2', to: 's', order: 1 },
      { from: 's', to: 'o1', order: 2 },
      { from: 's', to: 'o2', order: 2 },
      { from: 's', to: 'g', order: 1 },
    ],
  };
}

function makePhthalimide(title: string, nLabel = 'NH'): ChemicalDiagramSpec {
  // Fused benzene (c1..c6) sharing c2, c3 with 5-membered imide ring (c2 - ca - n - cb - c3)
  const cx = 54;
  const cy = 62;
  const r = 34;
  const dx = Number((r * Math.cos(Math.PI / 6)).toFixed(2));
  const dy = r / 2;
  const c2x = cx + dx;
  const c2y = cy - dy;
  const c3y = cy + dy;
  const caX = Number((c2x + 34).toFixed(2));
  const caY = Number((c2y - 10).toFixed(2));
  const cbY = Number((c3y + 10).toFixed(2));
  const nX = Number((c2x + 56).toFixed(2));
  return {
    title,
    width: 175,
    height: 124,
    nodes: [
      { id: 'c1', label: '•', x: cx, y: cy - r },
      { id: 'c2', label: '•', x: c2x, y: c2y },
      { id: 'c3', label: '•', x: c2x, y: c3y },
      { id: 'c4', label: '•', x: cx, y: cy + r },
      { id: 'c5', label: '•', x: cx - dx, y: cy + dy },
      { id: 'c6', label: '•', x: cx - dx, y: cy - dy },
      { id: 'ca', label: 'C', x: caX, y: caY },
      { id: 'cb', label: 'C', x: caX, y: cbY },
      { id: 'oa', label: 'O', x: caX, y: caY - 30, lonePairs: 2 },
      { id: 'ob', label: 'O', x: caX, y: cbY + 30, lonePairs: 2 },
      { id: 'n', label: nLabel, x: nX, y: cy },
    ],
    bonds: [
      { from: 'c1', to: 'c2', order: 'aromatic' },
      { from: 'c2', to: 'c3', order: 1 },
      { from: 'c3', to: 'c4', order: 'aromatic' },
      { from: 'c4', to: 'c5', order: 1 },
      { from: 'c5', to: 'c6', order: 'aromatic' },
      { from: 'c6', to: 'c1', order: 1 },
      { from: 'c2', to: 'ca', order: 1 },
      { from: 'c3', to: 'cb', order: 1 },
      { from: 'ca', to: 'n', order: 1 },
      { from: 'cb', to: 'n', order: 1 },
      { from: 'ca', to: 'oa', order: 2 },
      { from: 'cb', to: 'ob', order: 2 },
    ],
  };
}

function makeSecondaryAlcohol(title: string): ChemicalDiagramSpec {
  return {
    title,
    width: 156,
    height: 118,
    nodes: [
      { id: 'c', label: 'C', x: 76, y: 58 },
      { id: 'h', label: 'H', x: 76, y: 18 },
      { id: 'r1', label: 'R', x: 28, y: 58 },
      { id: 'oh', label: 'OH', x: 126, y: 58 },
      { id: 'r2', label: 'R\'', x: 76, y: 98 },
    ],
    bonds: [
      { from: 'c', to: 'h', order: 1 },
      { from: 'c', to: 'r1', order: 1 },
      { from: 'c', to: 'oh', order: 1 },
      { from: 'c', to: 'r2', order: 1 },
    ],
  };
}

function makePinacol(title: string): ChemicalDiagramSpec {
  return {
    title,
    width: 210,
    height: 122,
    nodes: [
      { id: 'c1', label: 'C', x: 74, y: 60 },
      { id: 'c2', label: 'C', x: 136, y: 60 },
      { id: 'm1', label: 'H3C', x: 28, y: 26 },
      { id: 'm2', label: 'CH3', x: 28, y: 94 },
      { id: 'o1', label: 'OH', x: 74, y: 18 },
      { id: 'm3', label: 'CH3', x: 182, y: 26 },
      { id: 'm4', label: 'CH3', x: 182, y: 94 },
      { id: 'o2', label: 'OH', x: 136, y: 102 },
    ],
    bonds: [
      { from: 'c1', to: 'c2', order: 1 },
      { from: 'c1', to: 'm1', order: 1 },
      { from: 'c1', to: 'm2', order: 1 },
      { from: 'c1', to: 'o1', order: 1 },
      { from: 'c2', to: 'm3', order: 1 },
      { from: 'c2', to: 'm4', order: 1 },
      { from: 'c2', to: 'o2', order: 1 },
    ],
  };
}

function makeBenzylAlcohol(title: string): ChemicalDiagramSpec {
  const cx = 56;
  const cy = 62;
  const r = 34;
  const dx = Number((r * Math.cos(Math.PI / 6)).toFixed(2));
  const dy = r / 2;
  const ch2X = Number((cx + dx + 34).toFixed(2));
  const ch2Y = cy - dy;
  const oX = Number((ch2X + 38).toFixed(2));
  const hX = Number((oX + 34).toFixed(2));
  return {
    title,
    width: 220,
    height: 112,
    nodes: [
      { id: 'c1', label: '•', x: cx, y: cy - r },
      { id: 'c2', label: '•', x: cx + dx, y: cy - dy },
      { id: 'c3', label: '•', x: cx + dx, y: cy + dy },
      { id: 'c4', label: '•', x: cx, y: cy + r },
      { id: 'c5', label: '•', x: cx - dx, y: cy + dy },
      { id: 'c6', label: '•', x: cx - dx, y: cy - dy },
      { id: 'ch2', label: 'CH2', x: ch2X, y: ch2Y },
      { id: 'o', label: 'O', x: oX, y: ch2Y, lonePairs: 2 },
      { id: 'h', label: 'H', x: hX, y: ch2Y },
    ],
    bonds: [
      { from: 'c1', to: 'c2', order: 'aromatic' },
      { from: 'c2', to: 'c3', order: 1 },
      { from: 'c3', to: 'c4', order: 'aromatic' },
      { from: 'c4', to: 'c5', order: 1 },
      { from: 'c5', to: 'c6', order: 'aromatic' },
      { from: 'c6', to: 'c1', order: 1 },
      { from: 'c2', to: 'ch2', order: 1 },
      { from: 'ch2', to: 'o', order: 1 },
      { from: 'o', to: 'h', order: 1 },
    ],
  };
}

function makeAlphaBetaAcid(title: string, left = 'Ph', right = 'OH'): ChemicalDiagramSpec {
  return {
    title,
    width: 240,
    height: 92,
    nodes: [
      { id: 'a', label: left, x: 22, y: 58 },
      { id: 'b', label: 'CH', x: 66, y: 58 },
      { id: 'c', label: 'CH', x: 112, y: 58 },
      { id: 'd', label: 'C', x: 158, y: 58 },
      { id: 'o', label: 'O', x: 158, y: 20, lonePairs: 2 },
      { id: 'e', label: right, x: 206, y: 58 },
    ],
    bonds: [
      { from: 'a', to: 'b', order: 1 },
      { from: 'b', to: 'c', order: 2 },
      { from: 'c', to: 'd', order: 1 },
      { from: 'd', to: 'o', order: 2 },
      { from: 'd', to: 'e', order: 1 },
    ],
  };
}

function makeEster(title: string, left: string, right: string): ChemicalDiagramSpec {
  return {
    title,
    width: 210,
    height: 92,
    nodes: [
      { id: 'l', label: left, x: 22, y: 58 },
      { id: 'c', label: 'C', x: 68, y: 58 },
      { id: 'o1', label: 'O', x: 68, y: 20, lonePairs: 2 },
      { id: 'o2', label: 'O', x: 116, y: 58 },
      { id: 'r', label: right, x: 170, y: 58 },
    ],
    bonds: [
      { from: 'l', to: 'c', order: 1 },
      { from: 'c', to: 'o1', order: 2 },
      { from: 'c', to: 'o2', order: 1 },
      { from: 'o2', to: 'r', order: 1 },
    ],
  };
}

function makeAminoAcid(title: string, rGroup = 'R'): ChemicalDiagramSpec {
  return {
    title,
    width: 215,
    height: 92,
    nodes: [
      { id: 'r', label: rGroup, x: 22, y: 58 },
      { id: 'ca', label: 'CH(NH2)', x: 74, y: 58 },
      { id: 'c', label: 'C', x: 132, y: 58 },
      { id: 'o', label: 'O', x: 132, y: 20, lonePairs: 2 },
      { id: 'oh', label: 'OH', x: 180, y: 58 },
    ],
    bonds: [
      { from: 'r', to: 'ca', order: 1 },
      { from: 'ca', to: 'c', order: 1 },
      { from: 'c', to: 'o', order: 2 },
      { from: 'c', to: 'oh', order: 1 },
    ],
  };
}

function makeAzoDye(title: string): ChemicalDiagramSpec {
  const cx = 64;
  const cy = 54;
  const r = 34;
  const dx = Number((r * Math.cos(Math.PI / 6)).toFixed(2));
  const dy = r / 2;
  const n1X = Number((cx + dx + 34).toFixed(2));
  const n2X = Number((n1X + 38).toFixed(2));
  const phX = Number((n2X + 34).toFixed(2));
  return {
    title,
    width: 245,
    height: 104,
    nodes: [
      { id: 'c1', label: '•', x: cx, y: cy - r },
      { id: 'c2', label: '•', x: cx + dx, y: cy - dy },
      { id: 'c3', label: '•', x: cx + dx, y: cy + dy },
      { id: 'c4', label: '•', x: cx, y: cy + r },
      { id: 'c5', label: '•', x: cx - dx, y: cy + dy },
      { id: 'c6', label: '•', x: cx - dx, y: cy - dy },
      { id: 'oh', label: 'HO', x: Number((cx - dx - 30).toFixed(2)), y: cy + dy },
      { id: 'n1', label: 'N', x: n1X, y: cy - dy },
      { id: 'n2', label: 'N', x: n2X, y: cy - dy },
      { id: 'ph', label: 'Ph', x: phX, y: cy - dy },
    ],
    bonds: [
      { from: 'c1', to: 'c2', order: 'aromatic' },
      { from: 'c2', to: 'c3', order: 1 },
      { from: 'c3', to: 'c4', order: 'aromatic' },
      { from: 'c4', to: 'c5', order: 1 },
      { from: 'c5', to: 'c6', order: 'aromatic' },
      { from: 'c6', to: 'c1', order: 1 },
      { from: 'c5', to: 'oh', order: 1 },
      { from: 'c2', to: 'n1', order: 1 },
      { from: 'n1', to: 'n2', order: 2 },
      { from: 'n2', to: 'ph', order: 1 },
    ],
  };
}

function makeArylEster(title: string, acylR = 'CH3'): ChemicalDiagramSpec {
  const cx = 56;
  const cy = 78;
  const r = 34;
  const dx = Number((r * Math.cos(Math.PI / 6)).toFixed(2));
  const dy = r / 2;
  const ox = Number((cx + dx + 32).toFixed(2));
  const carbX = Number((ox + 32).toFixed(2));
  const carbY = cy - dy - 18;
  return {
    title,
    width: 205,
    height: 128,
    nodes: [
      { id: 'c1', label: '•', x: cx, y: cy - r },
      { id: 'c2', label: '•', x: cx + dx, y: cy - dy },
      { id: 'c3', label: '•', x: cx + dx, y: cy + dy },
      { id: 'c4', label: '•', x: cx, y: cy + r },
      { id: 'c5', label: '•', x: cx - dx, y: cy + dy },
      { id: 'c6', label: '•', x: cx - dx, y: cy - dy },
      { id: 'o_link', label: 'O', x: ox, y: cy - dy },
      { id: 'carb', label: 'C', x: carbX, y: carbY },
      { id: 'o_carb', label: 'O', x: carbX, y: carbY - 34, lonePairs: 2 },
      { id: 'rg', label: acylR, x: Number((carbX + 32).toFixed(2)), y: cy - dy },
    ],
    bonds: [
      { from: 'c1', to: 'c2', order: 'aromatic' },
      { from: 'c2', to: 'c3', order: 1 },
      { from: 'c3', to: 'c4', order: 'aromatic' },
      { from: 'c4', to: 'c5', order: 1 },
      { from: 'c5', to: 'c6', order: 'aromatic' },
      { from: 'c6', to: 'c1', order: 1 },
      { from: 'c2', to: 'o_link', order: 1 },
      { from: 'o_link', to: 'carb', order: 1 },
      { from: 'carb', to: 'o_carb', order: 2 },
      { from: 'carb', to: 'rg', order: 1 },
    ],
  };
}

function makeDiazoniumSalt(title: string, counterion = 'Cl'): ChemicalDiagramSpec {
  const cx = 56;
  const cy = 84;
  const r = 34;
  const dx = Number((r * Math.cos(Math.PI / 6)).toFixed(2));
  const dy = r / 2;
  const ny = cy - r - 38; // 12 (38px above c1 -> 19px after 0.5x scaling)
  return {
    title,
    width: 172,
    height: 132,
    nodes: [
      { id: 'c1', label: '•', x: cx, y: cy - r },
      { id: 'c2', label: '•', x: cx + dx, y: cy - dy },
      { id: 'c3', label: '•', x: cx + dx, y: cy + dy },
      { id: 'c4', label: '•', x: cx, y: cy + r },
      { id: 'c5', label: '•', x: cx - dx, y: cy + dy },
      { id: 'c6', label: '•', x: cx - dx, y: cy - dy },
      { id: 'n1', label: 'N', x: cx, y: ny, charge: '+' },
      { id: 'n2', label: 'N', x: cx + 48, y: ny },
      { id: 'x', label: counterion, x: cx + 84, y: ny, charge: '−' },
    ],
    bonds: [
      { from: 'c1', to: 'c2', order: 'aromatic' },
      { from: 'c2', to: 'c3', order: 1 },
      { from: 'c3', to: 'c4', order: 'aromatic' },
      { from: 'c4', to: 'c5', order: 1 },
      { from: 'c5', to: 'c6', order: 'aromatic' },
      { from: 'c6', to: 'c1', order: 1 },
      { from: 'c1', to: 'n1', order: 1 },
      { from: 'n1', to: 'n2', order: 3 },
    ],
  };
}

function makeCarbonyl(title: string, left: string, right: string): ChemicalDiagramSpec {
  return {
    title,
    width: 150,
    height: 80,
    nodes: [
      { id: 'l', label: left, x: 26, y: 54 },
      { id: 'c', label: 'C', x: 74, y: 54 },
      { id: 'o', label: 'O', x: 74, y: 18 },
      { id: 'r', label: right, x: 122, y: 54 },
    ],
    bonds: [
      { from: 'l', to: 'c', order: 1 },
      { from: 'c', to: 'o', order: 2 },
      { from: 'c', to: 'r', order: 1 },
    ],
  };
}

function make2(title: string, a: string, b: string, order: 1 | 2 | 3 = 1): ChemicalDiagramSpec {
  return {
    title,
    width: 136,
    height: 68,
    nodes: [
      { id: 'a', label: a, x: 34, y: 36 },
      { id: 'b', label: b, x: 102, y: 36 },
    ],
    bonds: [{ from: 'a', to: 'b', order }],
  };
}

function makeLinear3(title: string, a: string, b: string, c: string, o1: 1 | 2 | 3 = 1, o2: 1 | 2 | 3 = 1): ChemicalDiagramSpec {
  if (!c) {
    return make2(title, a, b, o1);
  }
  return {
    title,
    width: 160,
    height: 68,
    nodes: [
      { id: 'a', label: a, x: 28, y: 36 },
      { id: 'b', label: b, x: 80, y: 36 },
      { id: 'c', label: c, x: 132, y: 36 },
    ],
    bonds: [
      { from: 'a', to: 'b', order: o1 },
      { from: 'b', to: 'c', order: o2 },
    ],
  };
}

function makeChain4(title: string, a: string, b: string, c: string, d: string, o2: 1 | 2 | 3 = 1): ChemicalDiagramSpec {
  if (!d) {
    return makeLinear3(title, a, b, c, 1, o2);
  }
  return {
    title,
    width: 175,
    height: 70,
    nodes: [
      { id: 'a', label: a, x: 24, y: 36 },
      { id: 'b', label: b, x: 66, y: 36 },
      { id: 'c', label: c, x: 108, y: 36 },
      { id: 'd', label: d, x: 150, y: 36 },
    ],
    bonds: [
      { from: 'a', to: 'b', order: 1 },
      { from: 'b', to: 'c', order: o2 },
      { from: 'c', to: 'd', order: 1 },
    ],
  };
}

function makeTetrahedral(
  title: string,
  center: string,
  top: string,
  left: string,
  right: string,
  bottom: string
): ChemicalDiagramSpec {
  return {
    title,
    width: 148,
    height: 112,
    nodes: [
      { id: 'c', label: center, x: 74, y: 56 },
      { id: 't', label: top, x: 74, y: 18 },
      { id: 'l', label: left, x: 26, y: 56 },
      { id: 'r', label: right, x: 122, y: 56 },
      { id: 'b', label: bottom, x: 74, y: 94 },
    ],
    bonds: [
      { from: 'c', to: 't', order: 1 },
      { from: 'c', to: 'l', order: 1 },
      { from: 'c', to: 'r', order: 1 },
      { from: 'c', to: 'b', order: 1 },
    ],
  };
}

function makeIonPair(
  title: string,
  cationLabel: string,
  cationCharge: string,
  anionLabel: string,
  anionCharge: string
): ChemicalDiagramSpec {
  return {
    title,
    width: 132,
    height: 68,
    nodes: [
      { id: 'cat', label: cationLabel, x: 38, y: 38, charge: cationCharge },
      { id: 'an', label: anionLabel, x: 90, y: 38, charge: anionCharge },
    ],
    bonds: [],
  };
}

function makeSpecies(title: string, label: string): ChemicalDiagramSpec {
  return {
    title,
    width: 124,
    height: 68,
    nodes: [{ id: 's', label, x: 62, y: 38 }],
    bonds: [],
  };
}

function makeAlkene(title: string, r1: string, r2: string, r3: string, r4: string): ChemicalDiagramSpec {
  return {
    title,
    width: 160,
    height: 96,
    nodes: [
      { id: 'c1', label: 'C', x: 56, y: 48 },
      { id: 'c2', label: 'C', x: 104, y: 48 },
      { id: 'r1', label: r1, x: 24, y: 22 },
      { id: 'r2', label: r2, x: 24, y: 74 },
      { id: 'r3', label: r3, x: 136, y: 22 },
      { id: 'r4', label: r4, x: 136, y: 74 },
    ],
    bonds: [
      { from: 'c1', to: 'c2', order: 2 },
      { from: 'c1', to: 'r1', order: 1 },
      { from: 'c1', to: 'r2', order: 1 },
      { from: 'c2', to: 'r3', order: 1 },
      { from: 'c2', to: 'r4', order: 1 },
    ],
  };
}

function makeOzonide(title: string): ChemicalDiagramSpec {
  return {
    title,
    width: 170,
    height: 112,
    nodes: [
      { id: 'oTop', label: 'O', x: 85, y: 20 },
      { id: 'c1', label: 'C', x: 52, y: 52 },
      { id: 'c2', label: 'C', x: 118, y: 52 },
      { id: 'oL', label: 'O', x: 64, y: 92 },
      { id: 'oR', label: 'O', x: 106, y: 92 },
      { id: 'r1', label: 'R1', x: 20, y: 34 },
      { id: 'r2', label: 'R2', x: 20, y: 72 },
      { id: 'r3', label: 'R3', x: 150, y: 34 },
      { id: 'r4', label: 'R4', x: 150, y: 72 },
    ],
    bonds: [
      { from: 'oTop', to: 'c1', order: 1 },
      { from: 'oTop', to: 'c2', order: 1 },
      { from: 'c1', to: 'oL', order: 1 },
      { from: 'c2', to: 'oR', order: 1 },
      { from: 'oL', to: 'oR', order: 1 },
      { from: 'c1', to: 'r1', order: 1 },
      { from: 'c1', to: 'r2', order: 1 },
      { from: 'c2', to: 'r3', order: 1 },
      { from: 'c2', to: 'r4', order: 1 },
    ],
  };
}

function makeCarboxylateSalt(title: string, left: string, cation = 'Na'): ChemicalDiagramSpec {
  return {
    title,
    width: 185,
    height: 84,
    nodes: [
      { id: 'l', label: left, x: 26, y: 54 },
      { id: 'c', label: 'C', x: 70, y: 54 },
      { id: 'o1', label: 'O', x: 70, y: 20, lonePairs: 2 },
      { id: 'o2', label: 'O', x: 114, y: 54, charge: '−' },
      { id: 'cat', label: cation, x: 156, y: 54, charge: '+' },
    ],
    bonds: [
      { from: 'l', to: 'c', order: 1 },
      { from: 'c', to: 'o1', order: 2 },
      { from: 'c', to: 'o2', order: 1 },
    ],
  };
}

export const CORE_REACTION_STRUCTURES: Record<string, ReactionStructures> = {
  'cannizzaro-reaction': {
    reactantDiagram: {
      title: '2 HCHO (Formaldehyde)',
      width: 170,
      height: 92,
      nodes: [
        { id: 'h1', label: 'H', x: 32, y: 58 },
        { id: 'c1', label: 'C', x: 85, y: 58 },
        { id: 'o1', label: 'O', x: 85, y: 20, lonePairs: 2 },
        { id: 'h2', label: 'H', x: 138, y: 58 },
      ],
      bonds: [
        { from: 'h1', to: 'c1', order: 1 },
        { from: 'c1', to: 'o1', order: 2 },
        { from: 'c1', to: 'h2', order: 1 },
      ],
    },
    productDiagram: make2('Methanol (CH3OH)', 'H3C', 'OH', 1),
    productDiagrams: [
      make2('Methanol (CH3OH)', 'H3C', 'OH', 1),
      makeCarboxylateSalt('Sodium Formate (HCOONa)', 'H', 'Na'),
    ],
  },
  'reductive-ozonolysis': {
    reactantDiagram: makeAlkene('Alkene (R1R2C=CR3R4)', 'R1', 'R2', 'R3', 'R4'),
    intermediateDiagram: makeOzonide('Ozonide (1,2,4-Trioxolane)'),
    productDiagram: makeCarbonyl('Aldehyde (R1CHO)', 'R1', 'H'),
    productDiagrams: [
      makeCarbonyl('Aldehyde (R1CHO)', 'R1', 'H'),
      makeCarbonyl('Ketone (R3R4C=O)', 'R3', 'R4'),
    ],
  },
  'oxidative-ozonolysis': {
    reactantDiagram: makeAlkene('Alkene (RCH=CR3R4)', 'R', 'H', 'R3', 'R4'),
    intermediateDiagram: makeOzonide('Ozonide (1,2,4-Trioxolane)'),
    productDiagram: makeCarbonyl('Carboxylic Acid (RCOOH)', 'R', 'OH'),
    productDiagrams: [
      makeCarbonyl('Carboxylic Acid (RCOOH)', 'R', 'OH'),
      makeCarbonyl('Ketone (R3R4C=O)', 'R3', 'R4'),
    ],
  },
  // Core 19 (remaining 13 without multi-node diagrams)
  'haloform-reaction': {
    reactantDiagram: makeCarbonyl('Methyl Ketone', 'R', 'CH3'),
    productDiagram: makeCarboxylateSalt('Sodium Carboxylate (RCOONa)', 'R', 'Na'),
    productDiagrams: [
      makeCarboxylateSalt('Sodium Carboxylate (RCOONa)', 'R', 'Na'),
      makeTetrahedral('Iodoform (CHI3↓)', 'C', 'H', 'I', 'I', 'I'),
    ],
  },
  'reimer-tiemann-reaction': {
    reactantDiagram: makeHexRing('Phenol', { label: 'OH' }),
    productDiagram: makeArylCarbonyl('Salicylaldehyde', 'H', 'OH'),
  },
  'kolbe-schmitt-reaction': {
    reactantDiagram: makeHexRing('Phenoxide', { label: 'ONa' }),
    productDiagram: makeArylCarbonyl('Salicylic Acid', 'OH', 'OH'),
  },
  'friedel-crafts-acylation': {
    reactantDiagram: makeHexRing('Benzene'),
    productDiagram: makeArylCarbonyl('Acetophenone', 'CH3'),
    productDiagrams: [
      makeArylCarbonyl('Acetophenone', 'CH3'),
      make2('Hydrogen Chloride', 'H', 'Cl', 1),
    ],
  },
  'sandmeyer-reaction': {
    reactantDiagram: makeDiazoniumSalt('Benzenediazonium Chloride', 'Cl'),
    productDiagram: makeHexRing('Chlorobenzene', { label: 'Cl' }),
    productDiagrams: [
      makeHexRing('Chlorobenzene', { label: 'Cl' }),
      make2('Nitrogen Gas', 'N', 'N', 3),
    ],
  },
  'williamson-ether-synthesis': {
    reactantDiagram: makeIonPair('Sodium Alkoxide', 'R-O', '−', 'Na', '+'),
    reactantDiagrams: [
      makeIonPair('Sodium Alkoxide', 'R-O', '−', 'Na', '+'),
      make2('1° Alkyl Halide', 'R\'', 'X', 1),
    ],
    productDiagram: makeLinear3('Ether', 'R', 'O', 'R\''),
    productDiagrams: [
      makeLinear3('Ether', 'R', 'O', 'R\''),
      makeIonPair('Sodium Halide', 'Na', '+', 'X', '−'),
    ],
  },
  'clemmensen-reduction': {
    reactantDiagram: makeCarbonyl('Aldehyde / Ketone', 'R', 'R\''),
    productDiagram: makeLinear3('Alkane', 'R', 'CH2', 'R\''),
  },
  'wolff-kishner-reduction': {
    reactantDiagram: makeCarbonyl('Ketone', 'Ph', 'CH3'),
    productDiagram: makeLinear3('Ethylbenzene', 'Ph', 'CH2', 'CH3'),
  },
  'hofmann-bromamide-degradation': {
    reactantDiagram: makeCarbonyl('1° Amide', 'R', 'NH2'),
    productDiagram: make2('1° Amine (-1 C)', 'R', 'NH2', 1),
    productDiagrams: [
      make2('1° Amine (-1 C)', 'R', 'NH2', 1),
      makeSpecies('Sodium Carbonate', 'Na2CO3'),
      makeIonPair('Sodium Bromide (2 eq)', 'Na', '+', 'Br', '−'),
      make2('Water (2 eq)', 'H', 'OH', 1),
    ],
  },
  'gabriel-phthalimide-synthesis': {
    reactantDiagram: makePhthalimide('Phthalimide', 'NH'),
    intermediateDiagram: makePhthalimide('N-Alkylphthalimide', 'N-R'),
    productDiagram: makeLinear3('Pure 1° Amine', 'R', 'CH2', 'NH2'),
    productDiagrams: [
      makeLinear3('Pure 1° Amine', 'R', 'CH2', 'NH2'),
      makeSpecies('Sodium Phthalate', 'C6H4(COONa)2'),
    ],
  },
  'wurtz-reaction': {
    reactantDiagram: makeLinear3('Alkyl Halide (2 eq)', 'CH3', 'Br', ''),
    productDiagram: makeLinear3('Symmetrical Alkane', 'CH3', 'CH3', ''),
    productDiagrams: [
      make2('Symmetrical Alkane', 'CH3', 'CH3', 1),
      makeIonPair('Sodium Bromide (2 eq)', 'Na', '+', 'Br', '−'),
    ],
  },
  'rosenmund-reduction': {
    reactantDiagram: makeCarbonyl('Acyl Chloride', 'R', 'Cl'),
    productDiagram: makeCarbonyl('Aldehyde', 'R', 'H'),
    productDiagrams: [
      makeCarbonyl('Aldehyde', 'R', 'H'),
      make2('Hydrogen Chloride', 'H', 'Cl', 1),
    ],
  },
  'carbylamine-reaction': {
    reactantDiagram: makeLinear3('1° Amine', 'R', 'NH2', ''),
    productDiagram: makeLinear3('Isocyanide', 'R', 'N≡C', ''),
    productDiagrams: [
      make2('Isocyanide (foul smell)', 'R', 'N≡C', 1),
      makeIonPair('Potassium Chloride (3 eq)', 'K', '+', 'Cl', '−'),
      make2('Water (3 eq)', 'H', 'OH', 1),
    ],
  },
  'perkin-reaction': {
    reactantDiagram: makeArylCarbonyl('Benzaldehyde', 'H'),
    productDiagram: makeAlphaBetaAcid('Cinnamic Acid', 'Ph', 'OH'),
  },
  'hell-volhard-zelinsky': {
    reactantDiagram: makeCarbonyl('Carboxylic Acid', 'RCH2', 'OH'),
    productDiagram: {
      title: 'α-Bromo Carboxylic Acid',
      width: 205,
      height: 118,
      nodes: [
        { id: 'r', label: 'R', x: 22, y: 58 },
        { id: 'ca', label: 'C', x: 66, y: 58 },
        { id: 'h', label: 'H', x: 66, y: 18 },
        { id: 'br', label: 'Br', x: 66, y: 98 },
        { id: 'c', label: 'C', x: 118, y: 58 },
        { id: 'o', label: 'O', x: 118, y: 18, lonePairs: 2 },
        { id: 'oh', label: 'OH', x: 168, y: 58 },
      ],
      bonds: [
        { from: 'r', to: 'ca', order: 1 },
        { from: 'ca', to: 'h', order: 1 },
        { from: 'ca', to: 'br', order: 1 },
        { from: 'ca', to: 'c', order: 1 },
        { from: 'c', to: 'o', order: 2 },
        { from: 'c', to: 'oh', order: 1 },
      ],
    },
  },

  // NCERT 29 (remaining 26)
  'kolbes-electrolysis': {
    reactantDiagram: makeCarboxylateSalt('Sodium Acetate (2 eq)', 'CH3', 'Na'),
    productDiagram: make2('Ethane (Anode)', 'CH3', 'CH3', 1),
    productDiagrams: [
      make2('Ethane (Anode)', 'CH3', 'CH3', 1),
      makeLinear3('Carbon Dioxide (Anode)', 'O', 'C', 'O', 2, 2),
      make2('Hydrogen (Cathode)', 'H', 'H', 1),
      makeIonPair('Sodium Hydroxide', 'Na', '+', 'OH', '−'),
    ],
  },
  'friedel-crafts-alkylation': {
    reactantDiagram: makeHexRing('Benzene'),
    productDiagram: makeHexRing('Alkylbenzene', { label: 'R' }),
    productDiagrams: [
      makeHexRing('Alkylbenzene', { label: 'R' }),
      make2('Hydrogen Halide', 'H', 'X', 1),
    ],
  },
  'finkelstein-reaction': {
    reactantDiagram: makeLinear3('Alkyl Bromide', 'R', 'CH2', 'Br'),
    productDiagram: makeLinear3('Alkyl Iodide', 'R', 'CH2', 'I'),
    productDiagrams: [
      makeLinear3('Alkyl Iodide', 'R', 'CH2', 'I'),
      makeIonPair('Sodium Bromide (ppt)', 'Na', '+', 'Br', '−'),
    ],
  },
  'swarts-reaction': {
    reactantDiagram: makeLinear3('Alkyl Bromide', 'CH3', 'Br', ''),
    productDiagram: makeLinear3('Alkyl Fluoride', 'CH3', 'F', ''),
    productDiagrams: [
      make2('Alkyl Fluoride', 'CH3', 'F', 1),
      makeIonPair('Silver Bromide (ppt)', 'Ag', '+', 'Br', '−'),
    ],
  },
  'gattermann-reaction': {
    reactantDiagram: makeDiazoniumSalt('Benzenediazonium Chloride', 'Cl'),
    productDiagram: makeHexRing('Bromobenzene', { label: 'Br' }),
    productDiagrams: [
      makeHexRing('Bromobenzene', { label: 'Br' }),
      make2('Nitrogen Gas', 'N', 'N', 3),
    ],
  },
  'balz-schiemann-reaction': {
    reactantDiagram: makeDiazoniumSalt('Benzenediazonium Tetrafluoroborate', 'BF4'),
    productDiagram: makeHexRing('Fluorobenzene', { label: 'F' }),
    productDiagrams: [
      makeHexRing('Fluorobenzene', { label: 'F' }),
      makeSpecies('Boron Trifluoride', 'BF3↑'),
      make2('Nitrogen Gas', 'N', 'N', 3),
    ],
  },
  'wurtz-fittig-reaction': {
    reactantDiagram: makeHexRing('Bromobenzene', { label: 'Br' }),
    productDiagram: makeHexRing('Toluene', { label: 'CH3' }),
    productDiagrams: [
      makeHexRing('Toluene', { label: 'CH3' }),
      makeIonPair('Sodium Bromide (2 eq)', 'Na', '+', 'Br', '−'),
    ],
  },
  'fittig-reaction': {
    reactantDiagram: makeHexRing('Chlorobenzene (2 eq)', { label: 'Cl' }),
    productDiagram: makeHexRing('Biphenyl', { label: 'Ph' }),
    productDiagrams: [
      makeHexRing('Biphenyl', { label: 'Ph' }),
      makeIonPair('Sodium Chloride (2 eq)', 'Na', '+', 'Cl', '−'),
    ],
  },
  'hunsdiecker-reaction': {
    reactantDiagram: makeCarboxylateSalt('Silver Carboxylate', 'RCH2', 'Ag'),
    productDiagram: makeLinear3('Alkyl Bromide (-1 C)', 'R', 'CH2', 'Br'),
    productDiagrams: [
      makeLinear3('Alkyl Bromide (-1 C)', 'R', 'CH2', 'Br'),
      makeLinear3('Carbon Dioxide', 'O', 'C', 'O', 2, 2),
      makeIonPair('Silver Bromide (ppt)', 'Ag', '+', 'Br', '−'),
    ],
  },
  'dows-process': {
    reactantDiagram: makeHexRing('Chlorobenzene', { label: 'Cl' }),
    productDiagram: makeHexRing('Phenol', { label: 'OH' }),
  },
  'fries-rearrangement': {
    reactantDiagram: makeArylEster('Phenyl Acetate', 'CH3'),
    productDiagram: makeArylCarbonyl('o-Hydroxyacetophenone', 'CH3', 'OH'),
  },
  'stephen-reaction': {
    reactantDiagram: makeLinear3('Nitrile', 'R', 'C≡N', '', 1, 1),
    productDiagram: makeCarbonyl('Aldehyde', 'R', 'H'),
  },
  'etard-reaction': {
    reactantDiagram: makeHexRing('Toluene', { label: 'CH3' }),
    productDiagram: makeArylCarbonyl('Benzaldehyde', 'H'),
  },
  'gattermann-koch-reaction': {
    reactantDiagram: makeHexRing('Benzene'),
    productDiagram: makeArylCarbonyl('Benzaldehyde', 'H'),
  },
  'crossed-cannizzaro-reaction': {
    reactantDiagram: makeArylCarbonyl('Benzaldehyde', 'H'),
    reactantDiagrams: [
      makeArylCarbonyl('Benzaldehyde', 'H'),
      makeCarbonyl('Formaldehyde', 'H', 'H'),
    ],
    productDiagram: makeBenzylAlcohol('Benzyl Alcohol (PhCH2OH)'),
    productDiagrams: [
      makeBenzylAlcohol('Benzyl Alcohol (PhCH2OH)'),
      makeCarboxylateSalt('Sodium Formate (HCOONa)', 'H', 'Na'),
    ],
  },
  'benzoin-condensation': {
    reactantDiagram: makeArylCarbonyl('Benzaldehyde (2 eq)', 'H'),
    productDiagram: makeBenzoin('Benzoin'),
  },
  'tishchenko-reaction': {
    reactantDiagram: makeCarbonyl('Aldehyde (2 eq)', 'R', 'H'),
    productDiagram: makeEster('Ester', 'R', 'CH2R'),
  },
  'fischer-esterification': {
    reactantDiagram: makeCarbonyl('Carboxylic Acid', 'R', 'OH'),
    reactantDiagrams: [
      makeCarbonyl('Carboxylic Acid', 'R', 'OH'),
      make2('Alcohol', 'R\'', 'OH', 1),
    ],
    productDiagram: makeCarbonyl('Ester', 'R', 'OR\''),
    productDiagrams: [
      makeCarbonyl('Ester', 'R', 'OR\''),
      make2('Water', 'H', 'OH', 1),
    ],
  },
  'soda-lime-decarboxylation': {
    reactantDiagram: makeCarboxylateSalt('Sodium Carboxylate', 'R', 'Na'),
    productDiagram: make2('Alkane (-1 C)', 'R', 'H', 1),
    productDiagrams: [
      make2('Alkane (-1 C)', 'R', 'H', 1),
      makeSpecies('Sodium Carbonate', 'Na2CO3'),
    ],
  },
  'claisen-condensation': {
    reactantDiagram: makeCarbonyl('Ester (2 eq)', 'RCH2', 'OEt'),
    productDiagram: makeBetaKetoEster('β-Keto Ester'),
    productDiagrams: [
      makeBetaKetoEster('β-Keto Ester'),
      make2('Ethanol', 'C2H5', 'OH', 1),
    ],
  },
  'hinsberg-test': {
    reactantDiagram: makeArylSulfonyl('Benzenesulfonyl Chloride', 'Cl'),
    productDiagram: makeArylSulfonyl('Sulfonamide (1°/2°)', 'NHR'),
  },
  'diazotization-reaction': {
    reactantDiagram: makeHexRing('Aniline', { label: 'NH2' }),
    productDiagram: makeDiazoniumSalt('Benzenediazonium Chloride', 'Cl'),
    productDiagrams: [
      makeDiazoniumSalt('Benzenediazonium Chloride', 'Cl'),
      makeIonPair('Sodium Chloride', 'Na', '+', 'Cl', '−'),
      make2('Water (2 eq)', 'H', 'OH', 1),
    ],
  },
  'azo-coupling-reaction': {
    reactantDiagram: makeDiazoniumSalt('Benzenediazonium Chloride', 'Cl'),
    reactantDiagrams: [
      makeDiazoniumSalt('Benzenediazonium Chloride', 'Cl'),
      makeHexRing('Phenol', { label: 'OH' }),
    ],
    productDiagram: makeAzoDye('p-Hydroxyazobenzene'),
  },
  'mendius-reduction': {
    reactantDiagram: makeLinear3('Alkyl Nitrile', 'R', 'C≡N', ''),
    productDiagram: makeLinear3('1° Amine', 'R', 'CH2', 'NH2'),
  },
  'schmidt-reaction': {
    reactantDiagram: makeCarbonyl('Carboxylic Acid', 'R', 'OH'),
    productDiagram: make2('1° Amine (-1 C)', 'R', 'NH2', 1),
    productDiagrams: [
      make2('1° Amine (-1 C)', 'R', 'NH2', 1),
      makeLinear3('Carbon Dioxide', 'O', 'C', 'O', 2, 2),
      make2('Nitrogen Gas', 'N', 'N', 3),
    ],
  },

  // Advanced 22 (remaining 21)
  'mpv-reduction': {
    reactantDiagram: makeCarbonyl('Aldehyde / Ketone', 'R', 'R\''),
    productDiagram: makeSecondaryAlcohol('2° Alcohol'),
  },
  'oppenauer-oxidation': {
    reactantDiagram: makeSecondaryAlcohol('2° Alcohol'),
    productDiagram: makeCarbonyl('Ketone', 'R', 'R\''),
  },
  'baeyer-villiger-oxidation': {
    reactantDiagram: makeCarbonyl('Ketone', 'Ph', 'CH3'),
    productDiagram: makeCarbonyl('Ester (O inserted)', 'PhO', 'CH3'),
  },
  'bouveault-blanc-reduction': {
    reactantDiagram: makeCarbonyl('Ester', 'R', 'OEt'),
    productDiagram: makeLinear3('1° Alcohol', 'R', 'CH2', 'OH'),
  },
  'rosenmund-von-braun-reaction': {
    reactantDiagram: makeHexRing('Aryl Bromide', { label: 'Br' }),
    productDiagram: makeHexRing('Aryl Nitrile', { label: 'CN' }),
  },
  'pinacol-pinacolone-rearrangement': {
    reactantDiagram: makePinacol('Pinacol (1,2-Diol)'),
    productDiagram: makeCarbonyl('Pinacolone', 't-Bu', 'CH3'),
    productDiagrams: [
      makeCarbonyl('Pinacolone', 't-Bu', 'CH3'),
      make2('Water', 'H', 'OH', 1),
    ],
  },
  'beckmann-rearrangement': {
    reactantDiagram: {
      title: 'Benzophenone Oxime',
      width: 175,
      height: 112,
      nodes: [
        { id: 'p1', label: 'Ph', x: 24, y: 74 },
        { id: 'c', label: 'C', x: 74, y: 74 },
        { id: 'p2', label: 'Ph', x: 124, y: 74 },
        { id: 'n', label: 'N', x: 74, y: 36 },
        { id: 'oh', label: 'OH', x: 114, y: 18 },
      ],
      bonds: [
        { from: 'p1', to: 'c', order: 1 },
        { from: 'c', to: 'p2', order: 1 },
        { from: 'c', to: 'n', order: 2 },
        { from: 'n', to: 'oh', order: 1 },
      ],
    },
    productDiagram: {
      title: 'Benzanilide (Amide)',
      width: 195,
      height: 92,
      nodes: [
        { id: 'p1', label: 'Ph', x: 24, y: 58 },
        { id: 'c', label: 'C', x: 68, y: 58 },
        { id: 'o', label: 'O', x: 68, y: 20, lonePairs: 2 },
        { id: 'n', label: 'NH', x: 116, y: 58 },
        { id: 'p2', label: 'Ph', x: 164, y: 58 },
      ],
      bonds: [
        { from: 'p1', to: 'c', order: 1 },
        { from: 'c', to: 'o', order: 2 },
        { from: 'c', to: 'n', order: 1 },
        { from: 'n', to: 'p2', order: 1 },
      ],
    },
  },
  'curtius-rearrangement': {
    reactantDiagram: {
      title: 'Acyl Azide (R-CO-N3)',
      width: 215,
      height: 92,
      nodes: [
        { id: 'r', label: 'R', x: 22, y: 58 },
        { id: 'c', label: 'C', x: 62, y: 58 },
        { id: 'o', label: 'O', x: 62, y: 20, lonePairs: 2 },
        { id: 'n1', label: 'N', x: 104, y: 58, charge: '−' },
        { id: 'n2', label: 'N', x: 146, y: 58, charge: '+' },
        { id: 'n3', label: 'N', x: 188, y: 58 },
      ],
      bonds: [
        { from: 'r', to: 'c', order: 1 },
        { from: 'c', to: 'o', order: 2 },
        { from: 'c', to: 'n1', order: 1 },
        { from: 'n1', to: 'n2', order: 1 },
        { from: 'n2', to: 'n3', order: 3 },
      ],
    },
    intermediateDiagram: {
      title: 'Isocyanate (R-N=C=O)',
      width: 185,
      height: 68,
      nodes: [
        { id: 'r', label: 'R', x: 24, y: 36 },
        { id: 'n', label: 'N', x: 68, y: 36 },
        { id: 'c', label: 'C', x: 114, y: 36 },
        { id: 'o', label: 'O', x: 160, y: 36 },
      ],
      bonds: [
        { from: 'r', to: 'n', order: 1 },
        { from: 'n', to: 'c', order: 2 },
        { from: 'c', to: 'o', order: 2 },
      ],
    },
    productDiagram: make2('1° Amine (-1 C)', 'R', 'NH2', 1),
    productDiagrams: [
      make2('1° Amine (-1 C)', 'R', 'NH2', 1),
      makeLinear3('Carbon Dioxide', 'O', 'C', 'O', 2, 2),
      make2('Nitrogen Gas', 'N', 'N', 3),
    ],
  },
  'benzilic-acid-rearrangement': {
    reactantDiagram: makeBenzil('Benzil (1,2-Diketone)'),
    productDiagram: {
      title: 'Benzilic Acid',
      width: 210,
      height: 118,
      nodes: [
        { id: 'p1', label: 'Ph', x: 24, y: 58 },
        { id: 'ca', label: 'C', x: 70, y: 58 },
        { id: 'oh1', label: 'OH', x: 70, y: 18 },
        { id: 'p2', label: 'Ph', x: 70, y: 98 },
        { id: 'c', label: 'C', x: 122, y: 58 },
        { id: 'o', label: 'O', x: 122, y: 18, lonePairs: 2 },
        { id: 'oh2', label: 'OH', x: 172, y: 58 },
      ],
      bonds: [
        { from: 'p1', to: 'ca', order: 1 },
        { from: 'ca', to: 'oh1', order: 1 },
        { from: 'ca', to: 'p2', order: 1 },
        { from: 'ca', to: 'c', order: 1 },
        { from: 'c', to: 'o', order: 2 },
        { from: 'c', to: 'oh2', order: 1 },
      ],
    },
  },
  'favorskii-rearrangement': {
    reactantDiagram: makeCyclohexanone('2-Chlorocyclohexanone', 'Cl', false),
    productDiagram: makeCyclopentylEster('Ethyl Cyclopentanecarboxylate'),
    productDiagrams: [
      makeCyclopentylEster('Ethyl Cyclopentanecarboxylate'),
      makeIonPair('Sodium Chloride', 'Na', '+', 'Cl', '−'),
    ],
  },
  'wittig-reaction': {
    reactantDiagram: makeCarbonyl('Aldehyde / Ketone', 'R', 'R\''),
    reactantDiagrams: [
      makeCarbonyl('Aldehyde / Ketone', 'R', 'R\''),
      make2('Phosphorus Ylide', 'Ph3P', 'CH2', 2),
    ],
    productDiagram: {
      title: 'Alkene',
      width: 155,
      height: 98,
      nodes: [
        { id: 'r1', label: 'R', x: 28, y: 24 },
        { id: 'r2', label: 'R\'', x: 28, y: 74 },
        { id: 'c1', label: 'C', x: 70, y: 49 },
        { id: 'c2', label: 'CH2', x: 122, y: 49 },
      ],
      bonds: [
        { from: 'r1', to: 'c1', order: 1 },
        { from: 'r2', to: 'c1', order: 1 },
        { from: 'c1', to: 'c2', order: 2 },
      ],
    },
    productDiagrams: [
      {
        title: 'Alkene',
        width: 155,
        height: 98,
        nodes: [
          { id: 'r1', label: 'R', x: 28, y: 24 },
          { id: 'r2', label: 'R\'', x: 28, y: 74 },
          { id: 'c1', label: 'C', x: 70, y: 49 },
          { id: 'c2', label: 'CH2', x: 122, y: 49 },
        ],
        bonds: [
          { from: 'r1', to: 'c1', order: 1 },
          { from: 'r2', to: 'c1', order: 1 },
          { from: 'c1', to: 'c2', order: 2 },
        ],
      },
      make2('Triphenylphosphine Oxide', 'Ph3P', 'O', 2),
    ],
  },
  'reformatsky-reaction': {
    reactantDiagram: makeCarbonyl('Aldehyde / Ketone', 'Ph', 'H'),
    productDiagram: makeBetaHydroxyEster('β-Hydroxy Ester'),
  },
  'knoevenagel-condensation': {
    reactantDiagram: makeArylCarbonyl('Benzaldehyde', 'H'),
    productDiagram: makeAlphaBetaAcid('α,β-Unsaturated Acid', 'Ph', 'OH'),
  },
  'michael-addition': {
    reactantDiagram: makeEnone('α,β-Unsaturated Ketone'),
    productDiagram: make15Dicarbonyl('1,5-Dicarbonyl'),
  },
  'robinson-annulation': {
    reactantDiagram: makeCyclohexanone('Cyclohexanone', undefined, false),
    productDiagram: makeOctalone('α,β-Unsaturated Octalone'),
    productDiagrams: [
      makeOctalone('α,β-Unsaturated Octalone'),
      make2('Water', 'H', 'OH', 1),
    ],
  },
  'ullmann-reaction': {
    reactantDiagram: makeHexRing('Aryl Iodide (Ar–I)', { label: 'I' }),
    reactantDiagrams: [
      makeHexRing('Aryl Iodide (Ar–I)', { label: 'I' }),
      makeHexRing('Aryl Iodide (Ar–I)', { label: 'I' }),
    ],
    productDiagram: makeHexRing('Biphenyl (Ar–Ar)', { label: 'Ph' }),
    productDiagrams: [
      makeHexRing('Biphenyl (Ar–Ar)', { label: 'Ph' }),
      makeSpecies('Copper(I) Iodide', 'Cu2I2'),
    ],
  },
  'corey-house-synthesis': {
    reactantDiagram: makeSpecies('Gilman Reagent', 'R2CuLi'),
    reactantDiagrams: [
      makeSpecies('Gilman Reagent', 'R2CuLi'),
      make2('Alkyl Halide', 'R\'', 'X', 1),
    ],
    productDiagram: make2('Unsymmetrical Alkane', 'R', 'R\'', 1),
    productDiagrams: [
      make2('Unsymmetrical Alkane', 'R', 'R\'', 1),
      makeSpecies('Alkylcopper', 'RCu'),
      makeIonPair('Lithium Halide', 'Li', '+', 'X', '−'),
    ],
  },
  'hofmann-elimination': {
    reactantDiagram: makeChain4('Quat. Ammonium Salt', 'CH3', 'CH2', 'CH(NMe3+)', 'CH3'),
    productDiagram: makeBut1Ene('Hofmann Alkene'),
    productDiagrams: [
      makeBut1Ene('Hofmann Alkene'),
      makeSpecies('Trimethylamine', 'Me3N'),
      make2('Water', 'H', 'OH', 1),
    ],
  },
  'cope-elimination': {
    reactantDiagram: makeLinear3('3° Amine Oxide', 'R-CH2', 'CH2', 'N+(O-)Me2'),
    productDiagram: make2('Hofmann Alkene', 'R', 'CH=CH2', 1),
    productDiagrams: [
      make2('Hofmann Alkene', 'R', 'CH=CH2', 1),
      make2('Hydroxylamine', 'Me2N', 'OH', 1),
    ],
  },
  'strecker-synthesis': {
    reactantDiagram: makeCarbonyl('Aldehyde', 'R', 'H'),
    productDiagram: makeAminoAcid('α-Amino Acid', 'R'),
  },
  'gabriel-malonic-ester-synthesis': {
    reactantDiagram: makeChain4('Phthalimidomalonate', 'PhthN', 'CH', '(COOEt)2', ''),
    productDiagram: makeAminoAcid('α-Amino Acid', 'R'),
  },
  'frankland-reaction': {
    reactantDiagram: make2('Alkyl Halide (R–X)', 'R', 'X', 1),
    reactantDiagrams: [
      make2('Alkyl Halide (R–X)', 'R', 'X', 1),
      make2('Alkyl Halide (R–X)', 'R', 'X', 1),
    ],
    productDiagram: make2('Higher Alkane (R–R)', 'R', 'R', 1),
    productDiagrams: [
      make2('Higher Alkane (R–R)', 'R', 'R', 1),
      makeSpecies('Zinc Halide', 'ZnX2'),
    ],
  },
  'peroxide-effect-kharasch': {
    reactantDiagram: makeLinear3('Propene', 'CH3', 'CH', 'CH2', 1, 2),
    productDiagram: makeChain4('1-Bromopropane (Anti-Mark.)', 'CH3', 'CH2', 'CH2', 'Br'),
  },
  'cumene-process': {
    reactantDiagram: makeHexRing('Cumene (Isopropylbenzene)', { label: 'CH(CH3)2' }),
    productDiagram: makeHexRing('Phenol', { label: 'OH' }),
    productDiagrams: [
      makeHexRing('Phenol', { label: 'OH' }),
      makeCarbonyl('Acetone', 'CH3', 'CH3'),
    ],
  },
  'lucas-test': {
    reactantDiagram: makeSecondaryAlcohol('Alcohol (1°/2°/3°)'),
    productDiagram: make2('Alkyl Chloride (Turbidity)', 'R', 'Cl↓', 1),
    productDiagrams: [
      make2('Alkyl Chloride (Turbidity)', 'R', 'Cl↓', 1),
      make2('Water', 'H', 'OH', 1),
    ],
  },
  'victor-meyer-test': {
    reactantDiagram: makeLinear3('1° Alcohol', 'R', 'CH2', 'OH'),
    intermediateDiagram: makeLinear3('Nitroalkane', 'R', 'CH2', 'NO2'),
    productDiagram: makeSpecies('Nitrolic Acid (Red in KOH)', 'R-C(=NOH)NO2'),
  },
  'dehydration-of-alcohols': {
    reactantDiagram: makeLinear3('Ethanol', 'CH3', 'CH2', 'OH'),
    productDiagram: make2('Ethene (Alkene)', 'CH2', 'CH2', 2),
    productDiagrams: [
      make2('Ethene (Alkene)', 'CH2', 'CH2', 2),
      make2('Water', 'H', 'OH', 1),
    ],
  },
  'crossed-aldol-condensation': {
    reactantDiagram: makeArylCarbonyl('Benzaldehyde', 'H'),
    reactantDiagrams: [
      makeArylCarbonyl('Benzaldehyde', 'H'),
      makeCarbonyl('Acetone', 'CH3', 'CH3'),
    ],
    productDiagram: makeAlphaBetaAcid('Benzylideneacetone', 'Ph', 'CH3'),
    productDiagrams: [
      makeAlphaBetaAcid('Benzylideneacetone', 'Ph', 'CH3'),
      make2('Water', 'H', 'OH', 1),
    ],
  },
  'diels-alder-reaction': {
    reactantDiagram: makeButadiene('1,3-Butadiene'),
    reactantDiagrams: [
      makeButadiene('1,3-Butadiene'),
      make2('Ethene (Dienophile)', 'CH2', 'CH2', 2),
    ],
    productDiagram: makeCyclohexene('Cyclohexene'),
  },
  'arndt-eistert-homologation': {
    reactantDiagram: makeCarbonyl('Acyl Chloride', 'R', 'Cl'),
    intermediateDiagram: makeLinear3('Ketene Intermediate', 'R-CH', 'C', 'O', 2, 2),
    productDiagram: makeHomologatedAcid('Homologated Acid (+1 C)'),
    productDiagrams: [
      makeHomologatedAcid('Homologated Acid (+1 C)'),
      make2('Nitrogen Gas', 'N', 'N', 3),
    ],
  },
  'wagner-meerwein-rearrangement': {
    reactantDiagram: makeLinear3('Neopentyl Alcohol', '(CH3)3C', 'CH2', 'OH'),
    productDiagram: makeLinear3('2-Methylbut-2-ene', '(CH3)2C', 'CH', 'CH3', 2, 1),
    productDiagrams: [
      makeLinear3('2-Methylbut-2-ene', '(CH3)2C', 'CH', 'CH3', 2, 1),
      make2('Water', 'H', 'OH', 1),
    ],
  },
  'lossen-rearrangement': {
    reactantDiagram: makeHydroxamicEster('Hydroxamic Ester'),
    intermediateDiagram: makeLinear3('Isocyanate', 'R-N', 'C', 'O', 2, 2),
    productDiagram: make2('1° Amine (-1 C)', 'R', 'NH2', 1),
    productDiagrams: [
      make2('1° Amine (-1 C)', 'R', 'NH2', 1),
      makeLinear3('Carbon Dioxide', 'O', 'C', 'O', 2, 2),
    ],
  },
  'claisen-rearrangement': {
    reactantDiagram: makeHexRing('Allyl Phenyl Ether', { label: 'O-CH2-CH=CH2' }),
    productDiagram: makeHexRing('o-Allylphenol', { label: 'OH', pos: 'right' }, { label: 'CH2-CH=CH2', pos: 'top' }),
  },
  'cope-rearrangement': {
    reactantDiagram: makeChain4('3-Methylhexa-1,5-diene', 'CH2=CH', 'CH(Me)', 'CH2', 'CH=CH2'),
    productDiagram: makeChain4('Hepta-1,5-diene', 'CH2=CH', 'CH2', 'CH2', 'CH=CHMe'),
  },
  'stevens-rearrangement': {
    reactantDiagram: makeChain4('Quat. Ammonium Ylide', 'PhCO', 'CH', 'N+Me2', 'CH2Ph'),
    productDiagram: makeChain4('Rearranged 3° Amine', 'PhCO', 'CH(CH2Ph)', 'NMe2', ''),
  },
};
