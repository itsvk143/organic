import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import type { Reagent } from '@organic/shared-types';
import { webApi, type ReagentSummaryItem } from '../services/api';
import { formatChem } from '../utils/formatChem';
import { ExamRelevanceBadges } from '../components/ExamRelevanceBadges';

type ExamFilter = 'ALL' | 'NEET' | 'JEE_MAIN' | 'JEE_ADVANCED';
const PAGE_BATCH = 48;

export default function ReagentsPage() {
  const { id } = useParams();
  const [reagents, setReagents] = useState<ReagentSummaryItem[]>(
    () => webApi.getCachedReagents()?.items ?? []
  );
  const [selected, setSelected] = useState<Reagent | null>(() =>
    id ? webApi.getCachedReagentById(id) ?? null : null
  );
  const [filter, setFilter] = useState('');
  const [examFilter, setExamFilter] = useState<ExamFilter>('ALL');
  const deferredFilter = useDeferredValue(filter);
  const [visibleLimit, setVisibleLimit] = useState(PAGE_BATCH);
  const [loading, setLoading] = useState(() =>
    id ? !webApi.getCachedReagentById(id) : !webApi.getCachedReagents()
  );
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    if (id) {
      const cached = webApi.getCachedReagentById(id);
      if (cached) {
        setSelected(cached);
        setLoading(false);
        return;
      }
      setLoading(true);
      webApi
        .getReagentById(id)
        .then((r) => active && setSelected(r))
        .finally(() => active && setLoading(false));
    } else {
      setSelected(null);
      const cachedList = webApi.getCachedReagents();
      if (cachedList) {
        setReagents(cachedList.items);
        setLoading(false);
        return;
      }
      setLoading(true);
      webApi
        .getReagents()
        .then((d) => active && setReagents(d.items))
        .finally(() => active && setLoading(false));
    }
    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    setVisibleLimit(PAGE_BATCH);
  }, [deferredFilter]);

  const filtered = useMemo(() => {
    const q = deferredFilter.trim().toLowerCase();
    return reagents.filter((rg) => {
      if (examFilter === 'NEET' && !rg.syllabusMapping?.neet) return false;
      if (examFilter === 'JEE_MAIN' && !rg.syllabusMapping?.jeeMain) return false;
      if (examFilter === 'JEE_ADVANCED' && !rg.syllabusMapping?.jeeAdvanced) return false;
      if (!q) return true;
      return (
        rg.name.toLowerCase().includes(q) ||
        rg.abbreviation.toLowerCase().includes(q) ||
        rg.formula.toLowerCase().includes(q) ||
        rg.category.toLowerCase().includes(q)
      );
    });
  }, [reagents, examFilter, deferredFilter]);

  const displayed = useMemo(() => filtered.slice(0, visibleLimit), [filtered, visibleLimit]);
  const hasMore = visibleLimit < filtered.length;

  useEffect(() => {
    if (id || !hasMore) return;
    const el = sentinelRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisibleLimit((prev) => Math.min(filtered.length, prev + PAGE_BATCH));
        }
      },
      { rootMargin: '300px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [id, hasMore, filtered.length]);

  if (loading) {
    return <div className="h-48 animate-pulse rounded-xl bg-slate-200" />;
  }

  if (id && selected) {
    return (
      <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <Link to="/reagents" className="text-xs font-semibold text-blue-600 hover:underline">
          ← Back to Reagents Handbook
        </Link>
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="rounded bg-indigo-100 px-2 py-0.5 text-xs font-bold text-indigo-800">
              {selected.category}
            </span>
            <ExamRelevanceBadges syllabusMapping={selected.syllabusMapping} />
          </div>
          <h1 className="text-2xl font-extrabold text-[#0F2557]">
            {selected.name} ({selected.abbreviation})
          </h1>
          <p className="font-mono text-sm text-blue-700">{formatChem(selected.formula)}</p>
        </div>
        <p className="text-sm text-slate-700">{formatChem(selected.mechanismSummary)}</p>
        <div className="overflow-hidden rounded-xl border border-slate-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#0F2557] text-xs text-white">
              <tr>
                <th className="px-4 py-2.5">Starting Group</th>
                <th className="px-4 py-2.5">Product</th>
                <th className="px-4 py-2.5">Conditions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {selected.transformations.map((t, idx) => (
                <tr key={idx}>
                  <td className="px-4 py-2.5 font-medium">{formatChem(t.startingGroup)}</td>
                  <td className="px-4 py-2.5 font-semibold text-emerald-700">
                    {formatChem(t.product)}
                  </td>
                  <td className="px-4 py-2.5 text-xs text-slate-600">{formatChem(t.conditions)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-[#0F2557]">
          Reagents Handbook ({filtered.length})
        </h1>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap items-center gap-1.5" aria-label="Filter reagents by exam">
            {(
              [
                ['ALL', 'All Exams'],
                ['NEET', 'NEET UG'],
                ['JEE_MAIN', 'JEE Main'],
                ['JEE_ADVANCED', 'JEE Adv'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setExamFilter(key)}
                className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                  examFilter === key
                    ? 'bg-blue-600 text-white'
                    : 'border border-slate-200 bg-white text-slate-600 hover:border-blue-400'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter by reagent or formula..."
            aria-label="Filter reagents by name or formula"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm sm:w-64"
          />
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {displayed.map((rg) => (
          <Link
            key={rg.reagentId}
            to={`/reagents/${rg.reagentId}`}
            onMouseEnter={() => webApi.prefetchReagentById(rg.reagentId)}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition [content-visibility:auto] [contain-intrinsic-size:150px] hover:border-blue-400"
          >
            <div className="flex flex-wrap items-center justify-between gap-1">
              <span className="rounded bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-800">
                {rg.category}
              </span>
              <ExamRelevanceBadges syllabusMapping={rg.syllabusMapping} compact />
            </div>
            <h2 className="mt-2 font-bold text-[#0F2557]">
              {rg.name} ({rg.abbreviation})
            </h2>
            <p className="font-mono text-xs text-blue-700">{formatChem(rg.formula)}</p>
            <p className="mt-2 line-clamp-2 text-xs text-slate-600">
              {formatChem(rg.chemoselectivity)}
            </p>
          </Link>
        ))}
      </div>
      {hasMore && (
        <div ref={sentinelRef} className="flex justify-center pt-2">
          <button
            type="button"
            onClick={() => setVisibleLimit((prev) => Math.min(filtered.length, prev + PAGE_BATCH))}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0F2557] hover:border-blue-400"
          >
            Load more ({filtered.length - displayed.length} remaining)
          </button>
        </div>
      )}
    </div>
  );
}
