import { useEffect, useState } from 'react';
import type { Conversion } from '@organic/shared-types';
import { webApi } from '../services/api';

export default function ConversionsPage() {
  const [items, setItems] = useState<Conversion[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    webApi
      .getConversions()
      .then((d) => setItems(d.items))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="h-48 animate-pulse rounded-xl bg-slate-200" />;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold text-[#0F2557]">Functional Group Conversions</h1>
      <div className="grid gap-4 md:grid-cols-2">
        {items.map((c) => (
          <div key={c.conversionId} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <span className="rounded bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-800">
              {c.startingGroup} → {c.targetGroup}
            </span>
            <h2 className="mt-2 text-lg font-bold text-[#0F2557]">{c.title}</h2>
            <ol className="mt-3 space-y-2 text-xs text-slate-700">
              {c.pathway.map((s) => (
                <li key={s.stepNumber} className="rounded-lg bg-slate-50 p-2.5">
                  <span className="font-bold text-blue-700">Step {s.stepNumber}:</span> {s.from} → {s.to}{' '}
                  <span className="font-mono text-slate-600">({s.reagent})</span>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </div>
  );
}
