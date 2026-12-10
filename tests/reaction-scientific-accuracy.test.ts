import { describe, expect, it } from 'vitest';
import { NAMED_REACTIONS } from '@organic/chemistry-data';

describe('Complete 86-Reaction Scientific & Structural Accuracy Audit', () => {
  it('contains 101 unique reactions with complete metadata, equations, mechanisms, and >=2 solved examples each', () => {
    const ids = new Set<string>();
    expect(NAMED_REACTIONS.length).toBe(101);

    for (const rxn of NAMED_REACTIONS) {
      expect(ids.has(rxn.reactionId), `Duplicate reactionId ${rxn.reactionId}`).toBe(false);
      ids.add(rxn.reactionId);

      expect(rxn.name.trim().length).toBeGreaterThan(2);
      expect(rxn.equation.trim().length).toBeGreaterThan(4);
      expect(rxn.reactants.length).toBeGreaterThanOrEqual(1);
      expect(rxn.reagents.length).toBeGreaterThanOrEqual(1);
      expect(rxn.products.length).toBeGreaterThanOrEqual(1);
      expect(rxn.mechanism.summary.trim().length).toBeGreaterThan(10);
      expect(rxn.examples.length, `${rxn.reactionId} has < 2 examples`).toBeGreaterThanOrEqual(2);

      for (const ex of rxn.examples) {
        expect(ex.question.trim().length).toBeGreaterThan(5);
        expect(ex.equation.trim().length).toBeGreaterThan(3);
        expect(ex.expectedProduct.trim().length).toBeGreaterThan(1);
        expect(ex.explanation.trim().length).toBeGreaterThan(5);
      }
    }
  });

  it('verifies ortho-disubstituted aromatic carbonyls (Reimer-Tiemann, Kolbe-Schmitt, Fries)', () => {
    const rt = NAMED_REACTIONS.find((r) => r.reactionId === 'reimer-tiemann-reaction')!;
    const rtLabels = rt.structures.productDiagram!.nodes.map((n) => n.label);
    expect(rtLabels).toContain('OH');
    expect(rtLabels).toContain('C');
    expect(rtLabels).toContain('O');
    expect(rtLabels).toContain('H');

    const ks = NAMED_REACTIONS.find((r) => r.reactionId === 'kolbe-schmitt-reaction')!;
    const ksLabels = ks.structures.productDiagram!.nodes.map((n) => n.label);
    expect(ksLabels.filter((l) => l === 'OH')).toHaveLength(2);
    expect(ksLabels).toContain('C');
    expect(ksLabels).toContain('O');

    const fries = NAMED_REACTIONS.find((r) => r.reactionId === 'fries-rearrangement')!;
    const friesLabels = fries.structures.productDiagram!.nodes.map((n) => n.label);
    expect(friesLabels).toContain('OH');
    expect(friesLabels).toContain('C');
    expect(friesLabels).toContain('O');
    expect(friesLabels).toContain('CH3');
  });

  it('verifies Chlorobenzene (C6H5-Cl) and Acetophenone (C6H5-C(=O)-CH3) connectivity and bond orders', () => {
    const sandmeyer = NAMED_REACTIONS.find((r) => r.reactionId === 'sandmeyer-reaction')!;
    const chlorobenzene = sandmeyer.structures.productDiagrams![0];
    expect(chlorobenzene.title).toBe('Chlorobenzene');
    expect(chlorobenzene.bonds.filter((b) => b.order === 'aromatic')).toHaveLength(3);
    const clNode = chlorobenzene.nodes.find((n) => n.label === 'Cl');
    expect(clNode).toBeDefined();
    expect(chlorobenzene.bonds.filter((b) => (b.from === clNode!.id || b.to === clNode!.id) && b.order === 1)).toHaveLength(1);

    const fc = NAMED_REACTIONS.find((r) => r.reactionId === 'friedel-crafts-acylation')!;
    const acetophenone = fc.structures.productDiagrams![0];
    expect(acetophenone.title).toBe('Acetophenone');
    expect(acetophenone.bonds.filter((b) => b.order === 'aromatic')).toHaveLength(3);
    const carb = acetophenone.nodes.find((n) => n.id === 'carb');
    const ox = acetophenone.nodes.find((n) => n.id === 'o1');
    const me = acetophenone.nodes.find((n) => n.id === 'rg');
    expect(carb?.label).toBe('C');
    expect(ox?.label).toBe('O');
    expect(me?.label).toBe('CH3');
    expect(acetophenone.bonds.some((b) => b.from === 'c2' && b.to === 'carb' && b.order === 1)).toBe(true);
    expect(acetophenone.bonds.some((b) => b.from === 'carb' && b.to === 'o1' && b.order === 2)).toBe(true);
    expect(acetophenone.bonds.some((b) => b.from === 'carb' && b.to === 'rg' && b.order === 1)).toBe(true);
  });

  it('verifies non-aromatic cyclohexanone/cyclohexenone rings in Favorskii and Robinson Annulation', () => {
    const fav = NAMED_REACTIONS.find((r) => r.reactionId === 'favorskii-rearrangement')!;
    const favR = fav.structures.reactantDiagram!;
    expect(favR.bonds.some((b) => b.order === 'aromatic')).toBe(false);
    expect(favR.nodes.some((n) => n.label === 'O')).toBe(true);
    expect(favR.nodes.some((n) => n.label === 'Cl')).toBe(true);

    const rob = NAMED_REACTIONS.find((r) => r.reactionId === 'robinson-annulation')!;
    expect(rob.structures.reactantDiagram!.bonds.some((b) => b.order === 'aromatic')).toBe(false);
    expect(rob.structures.productDiagram!.bonds.some((b) => b.order === 'aromatic')).toBe(false);
    expect(rob.structures.productDiagram!.bonds.some((b) => b.order === 2)).toBe(true);
  });

  it('verifies stereochemical alignment in Singlet Carbene Addition, Birch, and Lindlar', () => {
    const sc = NAMED_REACTIONS.find((r) => r.reactionId === 'syn-addition-singlet-carbene')!;
    expect(sc.structures.reactantDiagram!.title).toContain('cis-But-2-ene');
    expect(sc.structures.productDiagram!.title).toContain('cis-1,1-Dichloro-2,3-dimethylcyclopropane');

    const birch = NAMED_REACTIONS.find((r) => r.reactionId === 'birch-reduction')!;
    expect(birch.structures.productDiagram!.title).toContain('trans-But-2-ene');

    const lindlar = NAMED_REACTIONS.find((r) => r.reactionId === 'lindlar-reduction')!;
    expect(lindlar.structures.productDiagram!.title).toContain('cis-But-2-ene');
  });

  it('verifies Benzenediazonium Chloride and Tetrafluoroborate connectivity, N≡N triple bond, and separate counterion', () => {
    const sandmeyer = NAMED_REACTIONS.find((r) => r.reactionId === 'sandmeyer-reaction')!;
    const diazo = sandmeyer.structures.reactantDiagram!;
    const n1 = diazo.nodes.find((n) => n.id === 'n1');
    const n2 = diazo.nodes.find((n) => n.id === 'n2');
    const cl = diazo.nodes.find((n) => n.id === 'x');
    expect(n1?.label).toBe('N');
    expect(n1?.charge).toBe('+');
    expect(n2?.label).toBe('N');
    expect(cl?.label).toBe('Cl');
    expect(cl?.charge).toBe('−');

    expect(diazo.bonds.some((b) => b.from === 'c1' && b.to === 'n1' && b.order === 1)).toBe(true);
    expect(diazo.bonds.some((b) => b.from === 'n1' && b.to === 'n2' && b.order === 3)).toBe(true);
    expect(diazo.bonds.some((b) => b.from === 'x' || b.to === 'x')).toBe(false);

    const balz = NAMED_REACTIONS.find((r) => r.reactionId === 'balz-schiemann-reaction')!;
    const bf4 = balz.structures.reactantDiagram!.nodes.find((n) => n.id === 'x');
    expect(bf4?.label).toBe('BF4');
    expect(bf4?.charge).toBe('−');
  });

  it('verifies Favorskii ester, Beckmann oxime/amide, Curtius azide/isocyanate, Hinsberg sulfonyl, and fused Gabriel phthalimide', () => {
    const fav = NAMED_REACTIONS.find((r) => r.reactionId === 'favorskii-rearrangement')!;
    const favEster = fav.structures.productDiagrams![0];
    expect(favEster.nodes.some((n) => n.id === 'c5')).toBe(true);
    expect(favEster.nodes.some((n) => n.label === 'C')).toBe(true);
    expect(favEster.nodes.filter((n) => n.label === 'O')).toHaveLength(2);
    expect(favEster.nodes.some((n) => n.label === 'C2H5')).toBe(true);

    const beck = NAMED_REACTIONS.find((r) => r.reactionId === 'beckmann-rearrangement')!;
    expect(beck.structures.reactantDiagram!.bonds.some((b) => b.from === 'c' && b.to === 'n' && b.order === 2)).toBe(true);
    expect(beck.structures.reactantDiagram!.bonds.some((b) => b.from === 'n' && b.to === 'oh' && b.order === 1)).toBe(true);
    expect(beck.structures.productDiagram!.nodes.some((n) => n.label === 'NH')).toBe(true);

    const curt = NAMED_REACTIONS.find((r) => r.reactionId === 'curtius-rearrangement')!;
    expect(curt.structures.reactantDiagram!.bonds.some((b) => b.from === 'n2' && b.to === 'n3' && b.order === 3)).toBe(true);
    expect(curt.structures.intermediateDiagram!.bonds.filter((b) => b.order === 2)).toHaveLength(2);

    const hins = NAMED_REACTIONS.find((r) => r.reactionId === 'hinsberg-test')!;
    expect(hins.structures.reactantDiagram!.nodes.some((n) => n.label === 'S')).toBe(true);
    expect(hins.structures.reactantDiagram!.bonds.filter((b) => b.order === 2)).toHaveLength(2);
    expect(hins.structures.productDiagram!.nodes.some((n) => n.label === 'NHR')).toBe(true);

    const gab = NAMED_REACTIONS.find((r) => r.reactionId === 'gabriel-phthalimide-synthesis')!;
    const phth = gab.structures.reactantDiagram!;
    expect(phth.nodes.some((n) => n.id === 'ca')).toBe(true);
    expect(phth.nodes.some((n) => n.id === 'cb')).toBe(true);
    expect(phth.nodes.some((n) => n.label === 'NH')).toBe(true);
    expect(phth.bonds.some((b) => b.from === 'c2' && b.to === 'ca')).toBe(true);
    expect(phth.bonds.some((b) => b.from === 'c3' && b.to === 'cb')).toBe(true);
  });

  it('verifies Benzyl Alcohol (C6H5-CH2-O-H) and Phenyl Acetate (C6H5-O-C(=O)-CH3) complete connectivity', () => {
    const cc = NAMED_REACTIONS.find((r) => r.reactionId === 'crossed-cannizzaro-reaction')!;
    const benzylAlc = cc.structures.productDiagrams![0];
    expect(benzylAlc.nodes.some((n) => n.label === 'CH2OH')).toBe(false);
    expect(benzylAlc.nodes.some((n) => n.id === 'ch2' && n.label === 'CH2')).toBe(true);
    expect(benzylAlc.nodes.some((n) => n.id === 'o' && n.label === 'O')).toBe(true);
    expect(benzylAlc.nodes.some((n) => n.id === 'h' && n.label === 'H')).toBe(true);
    expect(benzylAlc.bonds.some((b) => b.from === 'c2' && b.to === 'ch2' && b.order === 1)).toBe(true);
    expect(benzylAlc.bonds.some((b) => b.from === 'ch2' && b.to === 'o' && b.order === 1)).toBe(true);
    expect(benzylAlc.bonds.some((b) => b.from === 'o' && b.to === 'h' && b.order === 1)).toBe(true);

    const fries = NAMED_REACTIONS.find((r) => r.reactionId === 'fries-rearrangement')!;
    const phenylAc = fries.structures.reactantDiagram!;
    expect(phenylAc.nodes.some((n) => n.label === 'OCOCH3')).toBe(false);
    expect(phenylAc.bonds.some((b) => b.from === 'c2' && b.to === 'o_link' && b.order === 1)).toBe(true);
    expect(phenylAc.bonds.some((b) => b.from === 'o_link' && b.to === 'carb' && b.order === 1)).toBe(true);
    expect(phenylAc.bonds.some((b) => b.from === 'carb' && b.to === 'o_carb' && b.order === 2)).toBe(true);
    expect(phenylAc.bonds.some((b) => b.from === 'carb' && b.to === 'rg' && b.order === 1)).toBe(true);
  });

  it('verifies 2° Alcohol (4 bonds on C) and Pinacol ((CH3)2C(OH)-C(OH)(CH3)2, 4 bonds per central C)', () => {
    const opp = NAMED_REACTIONS.find((r) => r.reactionId === 'oppenauer-oxidation')!;
    const alc2 = opp.structures.reactantDiagram!;
    expect(alc2.nodes.some((n) => n.label === 'CH(OH)')).toBe(false);
    expect(alc2.nodes.find((n) => n.id === 'c')?.label).toBe('C');
    expect(alc2.bonds.filter((b) => b.from === 'c' || b.to === 'c')).toHaveLength(4);

    const pin = NAMED_REACTIONS.find((r) => r.reactionId === 'pinacol-pinacolone-rearrangement')!;
    const pinacol = pin.structures.reactantDiagram!;
    expect(pinacol.nodes.some((n) => n.label === 'Me2C' || n.label === 'CMe2')).toBe(false);
    expect(pinacol.bonds.some((b) => b.from === 'c1' && b.to === 'c2' && b.order === 1)).toBe(true);
    expect(pinacol.bonds.filter((b) => b.from === 'c1' || b.to === 'c1')).toHaveLength(4);
    expect(pinacol.bonds.filter((b) => b.from === 'c2' || b.to === 'c2')).toHaveLength(4);
    expect(pinacol.nodes.filter((n) => n.label === 'OH')).toHaveLength(2);
    expect(pinacol.nodes.filter((n) => n.label === 'CH3' || n.label === 'H3C')).toHaveLength(4);
  });

  it('verifies Ullmann and Frankland coupling reactions, syllabus alignment, diagrams, and >=2 examples', () => {
    const ull = NAMED_REACTIONS.find((r) => r.reactionId === 'ullmann-reaction')!;
    expect(ull).toBeDefined();
    expect(ull.syllabusMapping.neet).toBe(false);
    expect(ull.syllabusMapping.jeeMain).toBe(false);
    expect(ull.syllabusMapping.jeeAdvanced).toBe(false);
    expect(ull.syllabusMapping.isAdvancedEnrichment).toBe(true);
    expect(ull.structures.reactantDiagrams).toHaveLength(2);
    expect(ull.structures.productDiagrams).toHaveLength(2);
    expect(ull.examples.length).toBeGreaterThanOrEqual(2);

    const frank = NAMED_REACTIONS.find((r) => r.reactionId === 'frankland-reaction')!;
    expect(frank).toBeDefined();
    expect(frank.syllabusMapping.neet).toBe(false);
    expect(frank.syllabusMapping.jeeMain).toBe(false);
    expect(frank.syllabusMapping.jeeAdvanced).toBe(false);
    expect(frank.syllabusMapping.isAdvancedEnrichment).toBe(true);
    expect(frank.structures.reactantDiagrams).toHaveLength(2);
    expect(frank.structures.productDiagrams).toHaveLength(2);
    expect(frank.examples.length).toBeGreaterThanOrEqual(2);
  });

  it('separates Reductive Ozonolysis and Oxidative Ozonolysis with distinct reagents, products, ozonide intermediates, and >=3 examples', () => {
    expect(NAMED_REACTIONS.find((r) => r.reactionId === 'ozonolysis')).toBeUndefined();

    const red = NAMED_REACTIONS.find((r) => r.reactionId === 'reductive-ozonolysis')!;
    expect(red).toBeDefined();
    expect(red.reagents.join(' ')).toContain('Zn');
    expect(red.reagents.join(' ')).toContain('(CH3)2S');
    expect(red.products.join(' ')).toContain('Aldehydes');
    expect(red.structures.intermediateDiagram?.title).toContain('Ozonide');
    expect(red.structures.productDiagrams).toHaveLength(2);
    expect(red.examples.length).toBeGreaterThanOrEqual(3);

    const ox = NAMED_REACTIONS.find((r) => r.reactionId === 'oxidative-ozonolysis')!;
    expect(ox).toBeDefined();
    expect(ox.reagents.join(' ')).toContain('H2O2');
    expect(ox.products.join(' ')).toContain('Carboxylic acids');
    expect(ox.structures.intermediateDiagram?.title).toContain('Ozonide');
    expect(ox.structures.productDiagrams).toHaveLength(2);
    expect(ox.examples.length).toBeGreaterThanOrEqual(3);
  });

  it('enforces global graph connectivity, valency, and explicit functional groups across all 295 reaction diagrams', () => {
    const forbiddenCondensed = new Set([
      'CH2OH', 'COCH3', 'OCOCH3', 'COOH', 'COOCH3', 'COOEt', 'COOC2H5',
      'CONH2', 'SO2Cl', 'SO2NH2', 'CH(OH)', 'Me2C', 'CMe2', 'NCO', 'CO',
    ]);

    let checked = 0;
    for (const rxn of NAMED_REACTIONS) {
      const s = rxn.structures;
      const diagrams = [
        ...(s.reactantDiagrams || (s.reactantDiagram ? [s.reactantDiagram] : [])),
        ...(s.intermediateDiagram ? [s.intermediateDiagram] : []),
        ...(s.productDiagrams || (s.productDiagram ? [s.productDiagram] : [])),
      ];
      for (const spec of diagrams) {
        checked++;
        const nodeMap = new Map(spec.nodes.map((n) => [n.id, n]));
        const deg = new Map<string, number>();
        const bondSum = new Map<string, number>();
        for (const n of spec.nodes) {
          deg.set(n.id, 0);
          bondSum.set(n.id, 0);
          expect(forbiddenCondensed.has(n.label.trim()), `${rxn.reactionId} "${spec.title}" has condensed "${n.label}"`).toBe(false);
        }
        const seen = new Set<string>();
        for (const b of spec.bonds) {
          expect(nodeMap.has(b.from), `${rxn.reactionId} missing bond.from ${b.from}`).toBe(true);
          expect(nodeMap.has(b.to), `${rxn.reactionId} missing bond.to ${b.to}`).toBe(true);
          expect(b.from === b.to, `${rxn.reactionId} self-loop ${b.from}`).toBe(false);
          const key = [b.from, b.to].sort().join('--');
          expect(seen.has(key), `${rxn.reactionId} duplicate bond ${key}`).toBe(false);
          seen.add(key);
          deg.set(b.from, (deg.get(b.from) || 0) + 1);
          deg.set(b.to, (deg.get(b.to) || 0) + 1);
          const w = b.order === 'dashed' ? 0.5 : b.order === 'wedge' ? 1 : b.order;
          bondSum.set(b.from, (bondSum.get(b.from) || 0) + w);
          bondSum.set(b.to, (bondSum.get(b.to) || 0) + w);
        }
        if (spec.nodes.length > 1) {
          for (const n of spec.nodes) {
            if (!n.charge) {
              expect(deg.get(n.id), `${rxn.reactionId} "${spec.title}" isolated node ${n.id}`).toBeGreaterThan(0);
            }
          }
        }
        for (const n of spec.nodes) {
          if (!n.charge) {
            const sum = bondSum.get(n.id) || 0;
            if (n.label === 'C') expect(sum, `${rxn.reactionId} C overvalent`).toBeLessThanOrEqual(4.01);
            if (n.label === 'O') expect(sum, `${rxn.reactionId} O overvalent`).toBeLessThanOrEqual(2.01);
          }
        }
      }
    }
    expect(checked).toBeGreaterThanOrEqual(295);
  });

  it('verifies repaired conjugated dienes, cyclohexene, enone, but-1-ene, octalone, and explicit carbonyls', () => {
    const da = NAMED_REACTIONS.find((r) => r.reactionId === 'diels-alder-reaction')!;
    const butadiene = da.structures.reactantDiagrams![0];
    expect(butadiene.bonds.filter((b) => b.order === 2)).toHaveLength(2);
    const cyclohexene = da.structures.productDiagram!;
    expect(cyclohexene.nodes).toHaveLength(6);
    expect(cyclohexene.nodes.some((n) => n.label === 'O')).toBe(false);
    expect(cyclohexene.bonds.filter((b) => b.order === 2)).toHaveLength(1);

    const mich = NAMED_REACTIONS.find((r) => r.reactionId === 'michael-addition')!;
    const enone = mich.structures.reactantDiagram!;
    expect(enone.bonds.some((b) => b.from === 'a' && b.to === 'b' && b.order === 2)).toBe(true);
    expect(enone.bonds.some((b) => b.from === 'b' && b.to === 'c' && b.order === 1)).toBe(true);
    expect(enone.bonds.some((b) => b.from === 'c' && b.to === 'o' && b.order === 2)).toBe(true);

    const hof = NAMED_REACTIONS.find((r) => r.reactionId === 'hofmann-elimination')!;
    const but1ene = hof.structures.productDiagrams![0];
    expect(but1ene.bonds.some((b) => b.from === 'a' && b.to === 'b' && b.order === 2)).toBe(true);
    expect(but1ene.bonds.some((b) => b.from === 'b' && b.to === 'c' && b.order === 1)).toBe(true);

    const rob = NAMED_REACTIONS.find((r) => r.reactionId === 'robinson-annulation')!;
    const octalone = rob.structures.productDiagrams![0];
    expect(octalone.nodes.filter((n) => n.label === '•')).toHaveLength(10);
    expect(octalone.nodes.some((n) => n.label === 'O')).toBe(true);

    const wm = NAMED_REACTIONS.find((r) => r.reactionId === 'wagner-meerwein-rearrangement')!;
    const alkene = wm.structures.productDiagrams![0];
    expect(alkene.bonds.some((b) => b.from === 'a' && b.to === 'b' && b.order === 2)).toBe(true);
  });
});
