import { useEffect, useMemo, useState } from 'react';
import { GitBranch, Search } from 'lucide-react';
import type { Mechanism } from '@organic/shared-types';
import { ExamRelevanceBadges } from '../components/ExamRelevanceBadges';
import { webApi } from '../services/api';

export default function MechanismsPage() {
  const [items, setItems] = useState<Mechanism[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    webApi
      .getMechanisms()
      .then((d) => setItems(d.items))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q) ||
        m.summary.toLowerCase().includes(q) ||
        m.intermediates.some((i) => i.toLowerCase().includes(q)) ||
        m.finalProduct.toLowerCase().includes(q)
    );
  }, [items, query]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-[#122957]">
            <GitBranch className="h-6 w-6 text-[#245BEA]" />
            Mechanisms ({filtered.length})
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Organic reaction mechanisms with detailed stepwise explanations, electron movement, and stereochemistry.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter mechanisms..."
            className="w-full rounded-xl border border-[#DCE3EC] bg-white py-2 pl-9 pr-3 text-sm text-[#17233D] focus:border-[#245BEA] focus:outline-none"
          />
        </div>
      </div>

      {loading ? (
        <div className="h-48 animate-pulse rounded-2xl bg-slate-200" />
      ) : (
        <div className="space-y-4">
          {filtered.map((m) => (
            <article
              key={m.mechanismId}
              className="rounded-2xl border border-[#DCE3EC] bg-white p-6 shadow-sm"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-[#245BEA]">
                  {m.category}
                </span>
                <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                  {m.difficulty}
                </span>
                <ExamRelevanceBadges syllabusMapping={m.syllabusMapping} />
              </div>

              <h2 className="mt-2 text-xl font-extrabold text-[#17233D]">{m.name}</h2>
              <p className="mt-1 text-sm text-[#64748B]">{m.summary}</p>

              <div className="mt-4 rounded-xl bg-[#122957] p-4 font-mono text-xs text-white sm:text-sm">
                <div className="text-[10px] font-bold uppercase tracking-wider text-blue-200">
                  Electron Movement &amp; Pathway
                </div>
                <div className="mt-1">{m.electronMovement}</div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-[#DCE3EC] bg-[#F3F6FC] p-3">
                  <div className="text-[11px] font-bold uppercase text-[#122957]">Kinetics</div>
                  <div className="mt-1 text-xs text-[#17233D]">{m.kinetics}</div>
                </div>
                <div className="rounded-xl border border-[#DCE3EC] bg-[#F3F6FC] p-3">
                  <div className="text-[11px] font-bold uppercase text-[#122957]">Stereochemistry</div>
                  <div className="mt-1 text-xs text-[#17233D]">{m.stereochemistry}</div>
                </div>
                <div className="rounded-xl border border-[#DCE3EC] bg-[#F3F6FC] p-3">
                  <div className="text-[11px] font-bold uppercase text-[#122957]">Solvent &amp; Intermediates</div>
                  <div className="mt-1 text-xs text-[#17233D]">
                    {m.solventEffect} ({m.intermediates.join(', ') || 'Concerted'})
                  </div>
                </div>
              </div>

              <div className="mt-4 space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#122957]">
                  Stepwise Mechanism
                </h3>
                {m.steps.map((step) => (
                  <div
                    key={step.stepNumber}
                    className="rounded-xl border border-[#DCE3EC] bg-white p-3.5"
                  >
                    <div className="flex items-center gap-2">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#245BEA] text-[11px] font-bold text-white">
                        {step.stepNumber}
                      </span>
                      <span className="text-sm font-bold text-[#17233D]">{step.title}</span>
                    </div>
                    <p className="mt-1 text-xs text-[#64748B]">{step.description}</p>
                    <p className="mt-1 font-mono text-[11px] text-[#245BEA]">
                      {step.electronMovement}
                    </p>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
