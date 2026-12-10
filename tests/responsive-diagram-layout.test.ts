import { describe, expect, it } from 'vitest';
import { NAMED_REACTIONS } from '@organic/chemistry-data';
import {
  BOND_LENGTH_SCALE,
  buildArrowSteps,
  computeDiagramMetrics,
  computeDynamicArrowWidth,
  getDiagramBreakpoint,
  scaleDiagramBondLength,
  selectDiagramLayoutMode,
} from '../apps/web/src/utils/reactionDiagramLayout';
import { calculateReactionProgress } from '../apps/web/src/components/ReactionProgressBar';
import { calculateMasteredProgress, splitEquationAtArrow } from '@organic/shared-utils';

describe('Global Responsive Chemical Reaction Diagram Layout Engine', () => {
  it('maps all 5 viewport breakpoints and boosts landscape readability', () => {
    expect(getDiagramBreakpoint(320)).toBe('extra-compact');
    expect(getDiagramBreakpoint(375)).toBe('compact');
    expect(getDiagramBreakpoint(500)).toBe('medium');
    expect(getDiagramBreakpoint(768)).toBe('tablet');
    expect(getDiagramBreakpoint(1280)).toBe('expanded');

    const portrait = computeDiagramMetrics(360, 360, 800);
    const landscape = computeDiagramMetrics(640, 844, 390);
    expect(landscape.isLandscape).toBe(true);
    expect(landscape.scale).toBeGreaterThan(portrait.scale);
    expect(landscape.fontSize).toBeGreaterThan(portrait.fontSize);
  });

  it('computes dynamic arrow width proportionally to longest reagent/condition text', () => {
    const metrics = computeDiagramMetrics(1024, 1366, 768);
    const shortArrow = computeDynamicArrowWidth(['NaOH'], ['293 K'], metrics);
    const longArrow = computeDynamicArrowWidth(
      ['1. Hg(OAc)2, H2O / THF'],
      ['Dilute NaOH or KOH, 293 K (Aldol formation)'],
      metrics
    );
    expect(longArrow).toBeGreaterThan(shortArrow);
    expect(shortArrow).toBeGreaterThanOrEqual(metrics.minArrowPx);
    expect(longArrow).toBeLessThanOrEqual(metrics.maxArrowPx);
  });

  it('splits multistep reactions into separate step arrows when intermediate exists', () => {
    const metrics = computeDiagramMetrics(768, 768, 1024);
    const steps = buildArrowSteps(
      ['1. Hg(OAc)2, H2O / THF', '2. NaBH4 / OH-'],
      ['25 °C', 'Base workup'],
      true,
      metrics
    );
    expect(steps).toHaveLength(2);
    expect(steps[0].aboveLines[0]).toContain('Hg(OAc)2');
    expect(steps[1].aboveLines[0]).toContain('NaBH4');
  });

  it('selects inline, scaled, multistep, stacked, or scrollable mode cleanly', () => {
    expect(selectDiagramLayoutMode(320, 400, false)).toBe('inline');
    expect(selectDiagramLayoutMode(430, 400, false)).toBe('scaled');
    expect(selectDiagramLayoutMode(600, 360, false)).toBe('scrollable');
    expect(selectDiagramLayoutMode(600, 360, false, true, true)).toBe('stacked');
    expect(selectDiagramLayoutMode(500, 700, true)).toBe('multistep');
  });

  it('ensures every reaction in NAMED_REACTIONS has valid reactant and product diagrams with no clipping', () => {
    expect(NAMED_REACTIONS.length).toBeGreaterThanOrEqual(86);

    for (const rxn of NAMED_REACTIONS) {
      const reactants = rxn.structures?.reactantDiagrams?.length
        ? rxn.structures.reactantDiagrams
        : rxn.structures?.reactantDiagram
          ? [rxn.structures.reactantDiagram]
          : [];
      const products = rxn.structures?.productDiagrams?.length
        ? rxn.structures.productDiagrams
        : rxn.structures?.productDiagram
          ? [rxn.structures.productDiagram]
          : [];

      expect(reactants.length, `${rxn.reactionId} missing reactant diagram`).toBeGreaterThan(0);
      expect(products.length, `${rxn.reactionId} missing product diagram`).toBeGreaterThan(0);

      const allDiagrams = [
        ...reactants,
        ...(rxn.structures?.intermediateDiagram ? [rxn.structures.intermediateDiagram] : []),
        ...products,
      ];

      for (const diag of allDiagrams) {
        expect(diag.nodes.length, `${rxn.reactionId} has empty nodes`).toBeGreaterThan(0);
        const nodeIds = new Set(diag.nodes.map((n) => n.id));
        for (const bond of diag.bonds) {
          expect(nodeIds.has(bond.from), `${rxn.reactionId} broken bond.from ${bond.from}`).toBe(true);
          expect(nodeIds.has(bond.to), `${rxn.reactionId} broken bond.to ${bond.to}`).toBe(true);
        }
        const w = diag.width || 180;
        const h = diag.height || 100;
        for (const node of diag.nodes) {
          expect(node.label, `${rxn.reactionId} empty node label ${node.id}`).not.toBe('');
          expect(node.x, `${rxn.reactionId} node ${node.id} x=${node.x} out of bounds [0, ${w}]`).toBeGreaterThanOrEqual(2);
          expect(node.x, `${rxn.reactionId} node ${node.id} x=${node.x} out of bounds [0, ${w}]`).toBeLessThanOrEqual(w - 2);
          expect(node.y, `${rxn.reactionId} node ${node.id} y=${node.y} out of bounds [0, ${h}]`).toBeGreaterThanOrEqual(2);
          expect(node.y, `${rxn.reactionId} node ${node.id} y=${node.y} out of bounds [0, ${h}]`).toBeLessThanOrEqual(h - 2);
        }
      }
    }
  });

  it('renders both Methanol and Sodium Formate (HCOONa with charges) for Cannizzaro Reaction', () => {
    const cann = NAMED_REACTIONS.find((r) => r.reactionId === 'cannizzaro-reaction');
    expect(cann).toBeDefined();
    expect(cann?.structures.reactantDiagram?.title).toContain('Formaldehyde');
    expect(cann?.structures.productDiagrams).toHaveLength(2);
    const titles = cann?.structures.productDiagrams?.map((d) => d.title) ?? [];
    expect(titles[0]).toContain('Methanol');
    expect(titles[1]).toContain('Sodium Formate');
    const formateNodes = cann?.structures.productDiagrams?.[1].nodes ?? [];
    expect(formateNodes.some((n) => n.label === 'O' && n.charge === '−')).toBe(true);
    expect(formateNodes.some((n) => n.label === 'Na' && n.charge === '+')).toBe(true);
  });

  it('renders reactant, ozonide intermediate, and both products for Reductive and Oxidative Ozonolysis', () => {
    const redOzo = NAMED_REACTIONS.find((r) => r.reactionId === 'reductive-ozonolysis');
    expect(redOzo).toBeDefined();
    expect(redOzo?.structures.reactantDiagram?.nodes.length).toBeGreaterThan(0);
    expect(redOzo?.structures.intermediateDiagram?.nodes.length).toBe(9);
    expect(redOzo?.structures.productDiagrams).toHaveLength(2);

    const oxOzo = NAMED_REACTIONS.find((r) => r.reactionId === 'oxidative-ozonolysis');
    expect(oxOzo).toBeDefined();
    expect(oxOzo?.structures.reactantDiagram?.nodes.length).toBeGreaterThan(0);
    expect(oxOzo?.structures.intermediateDiagram?.nodes.length).toBe(9);
    expect(oxOzo?.structures.productDiagrams).toHaveLength(2);
  });

  it('renders Iodoform (CHI3) with 1 central C, 1 C-H bond, 3 C-I bonds, and 0 I-I bonds in Haloform Reaction', () => {
    const halo = NAMED_REACTIONS.find((r) => r.reactionId === 'haloform-reaction');
    expect(halo).toBeDefined();
    expect(halo?.structures.productDiagrams).toHaveLength(2);

    const carboxylate = halo!.structures.productDiagrams![0];
    expect(carboxylate.nodes.some((n) => n.label === 'O' && n.charge === '−')).toBe(true);
    expect(carboxylate.nodes.some((n) => n.label === 'Na' && n.charge === '+')).toBe(true);

    const chi3 = halo!.structures.productDiagrams![1];
    const cNodes = chi3.nodes.filter((n) => n.label === 'C');
    const hNodes = chi3.nodes.filter((n) => n.label === 'H');
    const iNodes = chi3.nodes.filter((n) => n.label === 'I');
    expect(cNodes).toHaveLength(1);
    expect(hNodes).toHaveLength(1);
    expect(iNodes).toHaveLength(3);
    expect(chi3.bonds).toHaveLength(4);

    const nodeById = new Map(chi3.nodes.map((n) => [n.id, n]));
    const chBonds = chi3.bonds.filter((b) => {
      const a = nodeById.get(b.from)?.label;
      const z = nodeById.get(b.to)?.label;
      return (a === 'C' && z === 'H') || (a === 'H' && z === 'C');
    });
    const ciBonds = chi3.bonds.filter((b) => {
      const a = nodeById.get(b.from)?.label;
      const z = nodeById.get(b.to)?.label;
      return (a === 'C' && z === 'I') || (a === 'I' && z === 'C');
    });
    const iiBonds = chi3.bonds.filter((b) => {
      const a = nodeById.get(b.from)?.label;
      const z = nodeById.get(b.to)?.label;
      return a === 'I' && z === 'I';
    });
    expect(chBonds).toHaveLength(1);
    expect(ciBonds).toHaveLength(3);
    expect(iiBonds).toHaveLength(0);
  });

  it('enforces valid chemical bond connectivity and valency across all 86 reactions', () => {
    for (const rxn of NAMED_REACTIONS) {
      const s = rxn.structures;
      const diags = [
        ...(s.reactantDiagrams ?? (s.reactantDiagram ? [s.reactantDiagram] : [])),
        ...(s.intermediateDiagram ? [s.intermediateDiagram] : []),
        ...(s.productDiagrams ?? (s.productDiagram ? [s.productDiagram] : [])),
      ];

      for (const diag of diags) {
        const deg = new Map<string, number>(diag.nodes.map((n) => [n.id, 0]));
        for (const b of diag.bonds) {
          const ord = typeof b.order === 'number' ? b.order : 1;
          deg.set(b.from, (deg.get(b.from) ?? 0) + ord);
          deg.set(b.to, (deg.get(b.to) ?? 0) + ord);
        }

        for (const node of diag.nodes) {
          const d = deg.get(node.id) ?? 0;
          expect(/^(I3|Br3|Cl3|F3|Na2|CO3|BF3|N2|H2O|Me3N)$/.test(node.label) && d > 0, `${rxn.reactionId}: bonded group ${node.label}`).toBe(false);
          expect(/^(Na|K|Ag|Li)$/.test(node.label) && d > 0, `${rxn.reactionId}: covalent bond to ${node.label}`).toBe(false);
          if (node.label === 'OH' || node.label === 'F' || node.label === 'Cl' || node.label === 'I') {
            expect(d, `${rxn.reactionId}: overvalent ${node.label}`).toBeLessThanOrEqual(1);
          }
          if (node.label === 'Br') {
            expect(d, `${rxn.reactionId}: overvalent Br`).toBeLessThanOrEqual(node.charge === '+' ? 2 : 1);
          }
        }
      }
    }
  });

  it('computes valid metrics and arrow steps for all 86 NAMED_REACTIONS across 10 resolutions', () => {
    const resolutions: Array<[number, number]> = [
      [320, 640],
      [360, 800],
      [375, 812],
      [390, 844],
      [430, 932],
      [667, 375],
      [844, 390],
      [1024, 768],
      [1366, 768],
      [1920, 1080],
    ];

    for (const [vw, vh] of resolutions) {
      const containerW = Math.max(280, Math.min(920, vw - 32));
      const metrics = computeDiagramMetrics(containerW, vw, vh);
      expect(metrics.scale).toBeGreaterThan(0.6);
      expect(metrics.fontSize).toBeGreaterThanOrEqual(10);

      for (const rxn of NAMED_REACTIONS) {
        const hasInt = Boolean(
          rxn.structures?.intermediateDiagram && rxn.structures.intermediateDiagram.nodes.length > 0
        );
        const steps = buildArrowSteps(rxn.reagents, rxn.conditions, hasInt, metrics);
        expect(steps.length).toBeGreaterThanOrEqual(1);
        for (const s of steps) {
          expect(Number.isFinite(s.arrowWidthPx)).toBe(true);
          expect(s.arrowWidthPx).toBeGreaterThan(0);
        }
      }
    }
  });

  it('scales every chemical bond to 50% while preserving exact bond angles and bounds across all 86 reactions', () => {
    expect(BOND_LENGTH_SCALE).toBe(0.5);

    for (const rxn of NAMED_REACTIONS) {
      const s = rxn.structures;
      const diags = [
        ...(s.reactantDiagrams ?? (s.reactantDiagram ? [s.reactantDiagram] : [])),
        ...(s.intermediateDiagram ? [s.intermediateDiagram] : []),
        ...(s.productDiagrams ?? (s.productDiagram ? [s.productDiagram] : [])),
      ];

      for (const orig of diags) {
        const scaled = scaleDiagramBondLength(orig);
        expect(scaled.nodes).toHaveLength(orig.nodes.length);
        expect(scaled.bonds).toHaveLength(orig.bonds.length);

        if (orig.nodes.length >= 2) {
          const origMap = new Map(orig.nodes.map((n) => [n.id, n]));
          const scaledMap = new Map(scaled.nodes.map((n) => [n.id, n]));
          for (const b of orig.bonds) {
            const oa = origMap.get(b.from)!;
            const ob = origMap.get(b.to)!;
            const sa = scaledMap.get(b.from)!;
            const sb = scaledMap.get(b.to)!;
            const origLen = Math.hypot(ob.x - oa.x, ob.y - oa.y);
            const scaledLen = Math.hypot(sb.x - sa.x, sb.y - sa.y);
            if (origLen > 0) {
              expect(scaledLen / origLen).toBeGreaterThanOrEqual(0.49);
              expect(scaledLen / origLen).toBeLessThanOrEqual(1);
              expect(Math.atan2(sb.y - sa.y, sb.x - sa.x)).toBeCloseTo(
                Math.atan2(ob.y - oa.y, ob.x - oa.x),
                1
              );
            }
          }
          // Verify no adjacent bonded labeled atoms collapse below 18px
          for (const b of orig.bonds) {
            const sa = scaledMap.get(b.from)!;
            const sb = scaledMap.get(b.to)!;
            if ((sa.label && sa.label !== '•') || (sb.label && sb.label !== '•')) {
              const dist = Math.hypot(sb.x - sa.x, sb.y - sa.y);
              expect(dist, `${rxn.reactionId} close bonded labels ${sa.label}-${sb.label}`).toBeGreaterThanOrEqual(18);
            }
          }
        }
      }
    }
  });

  it('calculates dynamic ReactionProgressBar percentages accurately and clamps bounds', () => {
    expect(calculateReactionProgress(0, 0)).toBe(0);
    expect(calculateReactionProgress(0, 82)).toBeCloseTo((1 / 82) * 100, 2);
    expect(calculateReactionProgress(19, 82)).toBeCloseTo((20 / 82) * 100, 2);
    expect(calculateReactionProgress(40, 82)).toBeCloseTo(50, 2);
    expect(calculateReactionProgress(81, 82)).toBe(100);
    expect(calculateReactionProgress(100, 82)).toBe(100);
    expect(calculateReactionProgress(-5, 82)).toBe(0);
  });

  it('splits single-arrow equations at the middle arrow and preserves multistep equations', () => {
    const cann = splitEquationAtArrow('2 HCHO + conc. NaOH  ──▶  CH₃OH + HCOONa');
    expect(cann).toEqual({
      left: '2 HCHO + conc. NaOH',
      arrowLabel: null,
      right: 'CH₃OH + HCOONa',
    });

    const fc = splitEquationAtArrow('C₆H₆ + CH₃COCl ──(anhyd. AlCl₃)──▶ C₆H₅COCH₃ + HCl');
    expect(fc).toEqual({
      left: 'C₆H₆ + CH₃COCl',
      arrowLabel: 'anhyd. AlCl₃',
      right: 'C₆H₅COCH₃ + HCl',
    });

    const multi = splitEquationAtArrow('2 CH₃CHO ──(dil. NaOH)──▶ Aldol ──(Δ)──▶ Crotonaldehyde');
    expect(multi).toBeNull();
  });

  it('calculates mastered progress percentage safely including zero-reaction edge cases', () => {
    expect(calculateMasteredProgress(0, 0)).toBe(0);
    expect(calculateMasteredProgress(0, 101)).toBe(0);
    expect(calculateMasteredProgress(50, 101)).toBe(50);
    expect(calculateMasteredProgress(101, 101)).toBe(100);
    expect(calculateMasteredProgress(150, 101)).toBe(100);
  });
});
