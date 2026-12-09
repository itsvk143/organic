import type { ChemicalDiagramSpec } from '@organic/shared-types';
import { ChemicalStructureSvg } from './ChemicalStructureSvg';

interface StereochemistryRuleBoxProps {
  mode: 'syn_addition' | 'anti_addition';
}

const MESO_DIAGRAM: ChemicalDiagramSpec = {
  title: 'MESO (Internal σ plane)',
  width: 165,
  height: 92,
  nodes: [
    { id: 'c1', label: 'CH3', x: 24, y: 46 },
    { id: 'c2', label: 'C', x: 60, y: 46 },
    { id: 'c3', label: 'C', x: 105, y: 46 },
    { id: 'c4', label: 'CH3', x: 141, y: 46 },
    { id: 'x1', label: 'X', x: 56, y: 18 },
    { id: 'x2', label: 'X', x: 109, y: 18 },
  ],
  bonds: [
    { from: 'c1', to: 'c2', order: 1 },
    { from: 'c2', to: 'c3', order: 1 },
    { from: 'c3', to: 'c4', order: 1 },
    { from: 'c2', to: 'x1', order: 'wedge' },
    { from: 'c3', to: 'x2', order: 'wedge' },
  ],
  annotations: [
    { x: 82, y: 16, text: '| σ |', color: '#047857' },
    { x: 82, y: 80, text: 'Achiral (MESO)', color: '#047857' },
  ],
};

const RACEMIC_DIAGRAM: ChemicalDiagramSpec = {
  title: '± Racemic (50% R,R + 50% S,S)',
  width: 215,
  height: 92,
  nodes: [
    { id: 'a1', label: 'Me', x: 18, y: 44 },
    { id: 'a2', label: 'C', x: 44, y: 44 },
    { id: 'a3', label: 'C', x: 74, y: 44 },
    { id: 'a4', label: 'Me', x: 98, y: 44 },
    { id: 'ax1', label: 'X', x: 42, y: 18 },
    { id: 'ax2', label: 'X', x: 76, y: 70 },
    { id: 'b1', label: 'Me', x: 124, y: 44 },
    { id: 'b2', label: 'C', x: 148, y: 44 },
    { id: 'b3', label: 'C', x: 178, y: 44 },
    { id: 'b4', label: 'Me', x: 202, y: 44 },
    { id: 'bx1', label: 'X', x: 146, y: 70 },
    { id: 'bx2', label: 'X', x: 180, y: 18 },
  ],
  bonds: [
    { from: 'a1', to: 'a2', order: 1 },
    { from: 'a2', to: 'a3', order: 1 },
    { from: 'a3', to: 'a4', order: 1 },
    { from: 'a2', to: 'ax1', order: 'wedge' },
    { from: 'a3', to: 'ax2', order: 'dashed' },
    { from: 'b1', to: 'b2', order: 1 },
    { from: 'b2', to: 'b3', order: 1 },
    { from: 'b3', to: 'b4', order: 1 },
    { from: 'b2', to: 'bx1', order: 'dashed' },
    { from: 'b3', to: 'bx2', order: 'wedge' },
  ],
  annotations: [
    { x: 58, y: 84, text: '(R,R)', color: '#B45309' },
    { x: 111, y: 48, text: '+', color: '#0F2557' },
    { x: 164, y: 84, text: '(S,S) (±)', color: '#B45309' },
  ],
};

const RULES = [
  {
    code: 'CAR',
    alkene: 'Cis',
    addition: 'Anti',
    product: 'Racemic (±)',
    diagram: RACEMIC_DIAGRAM,
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-300',
  },
  {
    code: 'TAM',
    alkene: 'Trans',
    addition: 'Anti',
    product: 'Meso',
    diagram: MESO_DIAGRAM,
    badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  },
  {
    code: 'CSM',
    alkene: 'Cis',
    addition: 'Syn',
    product: 'Meso',
    diagram: MESO_DIAGRAM,
    badgeClass: 'bg-sky-100 text-sky-900 border-sky-300',
  },
  {
    code: 'TSR',
    alkene: 'Trans',
    addition: 'Syn',
    product: 'Racemic (±)',
    diagram: RACEMIC_DIAGRAM,
    badgeClass: 'bg-indigo-100 text-indigo-900 border-indigo-300',
  },
] as const;

export function StereochemistryRuleBox({ mode }: StereochemistryRuleBoxProps) {
  const isAnti = mode === 'anti_addition';

  return (
    <section
      aria-label="Quick Stereochemistry Rule (CAR and TAM Mnemonic)"
      className="mt-8 rounded-2xl border-2 border-[#0F2557]/20 bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-6 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-extrabold text-[#0F2557]">
          Quick Stereochemistry Rule (CAR / TAM Mnemonic)
        </h2>
        <span className="rounded-full bg-[#0F2557] px-3 py-1 text-xs font-semibold text-white">
          {isAnti ? 'Anti-Addition Focus: CAR & TAM' : 'Syn-Addition Focus: CSM & TSR'}
        </span>
      </div>

      <p className="mt-2 text-sm text-slate-700">
        These rules help predict whether a <strong>symmetrical alkene</strong> produces a{' '}
        <strong>meso compound</strong> (achiral via internal plane of symmetry σ) or a{' '}
        <strong>racemic (±) mixture</strong> (equal 50:50 enantiomers) following a stereospecific
        addition.
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {RULES.map((rule) => {
          const highlighted =
            (isAnti && rule.addition === 'Anti') || (!isAnti && rule.addition === 'Syn');
          return (
            <div
              key={rule.code}
              className={`rounded-xl border p-4 transition ${
                highlighted
                  ? 'border-[#0F2557] bg-white shadow-sm ring-1 ring-[#0F2557]/20'
                  : 'border-slate-200 bg-white/80 opacity-90'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-2xl font-black tracking-tight text-[#0F2557]">
                  {rule.code}
                </span>
                <span
                  className={`rounded-md border px-2 py-0.5 text-xs font-bold ${rule.badgeClass}`}
                >
                  {rule.alkene} + {rule.addition} = {rule.product}
                </span>
              </div>
              <div className="mt-2 flex justify-center overflow-x-auto rounded-lg bg-slate-50/70 p-2">
                <ChemicalStructureSvg spec={rule.diagram} compact />
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#0F2557] text-xs uppercase tracking-wider text-white">
            <tr>
              <th className="px-4 py-2.5">Rule</th>
              <th className="px-4 py-2.5">Starting Alkene</th>
              <th className="px-4 py-2.5">Addition</th>
              <th className="px-4 py-2.5">Product</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {RULES.map((rule) => (
              <tr key={rule.code} className="hover:bg-slate-50">
                <td className="px-4 py-2.5 font-extrabold text-[#0F2557]">{rule.code}</td>
                <td className="px-4 py-2.5 font-medium text-slate-800">{rule.alkene}</td>
                <td className="px-4 py-2.5 text-slate-700">{rule.addition}</td>
                <td className="px-4 py-2.5 font-semibold text-emerald-700">{rule.product}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-950">
        <strong>Scientific Qualification:</strong> CAR, TAM, CSM, and TSR apply{' '}
        <strong>only to suitable symmetrical alkenes</strong> undergoing{' '}
        <strong>stereospecific syn or anti addition</strong> (where two identical groups are added
        across a symmetrical C=C). Do not apply them indiscriminately to unsymmetrical alkenes or
        reactions that lose stereospecificity (e.g., radical `NaBH₄` demercuration in
        oxymercuration–demercuration, or vinyl-cation alkyne hydrohalogenation).
      </div>
    </section>
  );
}
