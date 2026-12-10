import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Beaker, BookOpen, GitBranch, GitCompareArrows, Search } from 'lucide-react';
import { UNIFIED_MODULES, type UnifiedModuleSpec } from '@organic/shared-utils';
import { webApi } from '../services/api';

function ModuleIcon({ iconName }: { iconName: UnifiedModuleSpec['iconName'] }) {
  switch (iconName) {
    case 'book':
      return <BookOpen className="h-6 w-6 text-[#245BEA]" />;
    case 'beaker':
      return <Beaker className="h-6 w-6 text-[#245BEA]" />;
    case 'git-branch':
      return <GitBranch className="h-6 w-6 text-[#245BEA]" />;
    case 'git-compare':
      return <GitCompareArrows className="h-6 w-6 text-[#15956B]" />;
  }
}

function getSearchResultPath(type: string, id: string): string {
  if (type === 'reagent') return `/reagents/${id}`;
  if (type === 'reaction') return `/reactions/${id}`;
  if (type === 'mechanism') return '/mechanisms';
  return '/conversions';
}

export default function HomePage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<
    Array<{ id: string; type: string; title: string; subtitle: string; equationOrFormula: string }>
  >([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      webApi.prefetchCore();
    }, 150);
    return () => window.clearTimeout(timer);
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) {
      setResults([]);
      return;
    }
    setSearching(true);
    try {
      const data = await webApi.searchAll(query);
      setResults(data.results);
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-[#122957] p-6 text-white shadow-lg sm:p-8">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          Organic Chemistry
        </h1>
        <p className="mt-1 text-sm font-semibold text-blue-200">
          Reactions, Reagents &amp; Mechanisms
        </p>
        <p className="mt-2 max-w-2xl text-sm text-blue-100/90">
          Master 101 NCERT &amp; JEE/NEET Named Reactions, 300 Sequenced Reagents, Stepwise
          Reaction Mechanisms, and Multi-Step Synthetic Conversions.
        </p>

        <form onSubmit={handleSearch} className="mt-5 flex max-w-xl gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-4 w-4 text-[#64748B]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search reactions, reagents, mechanisms, conversions..."
              className="w-full rounded-xl bg-white py-2.5 pl-9 pr-3 text-sm text-[#17233D] placeholder:text-[#64748B] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={searching}
            className="rounded-xl bg-[#245BEA] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-600"
          >
            {searching ? 'Searching...' : 'Search'}
          </button>
        </form>
      </section>

      {results.length > 0 && (
        <section className="rounded-2xl border border-[#DCE3EC] bg-white p-5 shadow-sm">
          <h2 className="text-xs font-bold uppercase tracking-wide text-[#64748B]">
            Search Results ({results.length})
          </h2>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            {results.map((r) => (
              <Link
                key={`${r.type}-${r.id}`}
                to={getSearchResultPath(r.type, r.id)}
                className="rounded-xl border border-[#DCE3EC] bg-white p-3.5 transition hover:border-[#245BEA] hover:bg-[#F3F6FC]"
              >
                <span className="text-[10px] font-bold uppercase text-[#245BEA]">{r.type}</span>
                <p className="font-bold text-[#17233D]">{r.title}</p>
                <p className="text-xs text-[#64748B]">{r.subtitle}</p>
                <p className="mt-1 font-mono text-xs text-[#17233D]">{r.equationOrFormula}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="space-y-3">
        <h2 className="text-lg font-extrabold tracking-tight text-[#17233D]">
          Learning Modules
        </h2>
        <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 xl:grid-cols-4">
          {UNIFIED_MODULES.map((mod) => (
            <Link
              key={mod.id}
              to={mod.webRoute}
              className="flex h-full flex-col rounded-2xl border border-[#DCE3EC] bg-white p-5 shadow-sm transition hover:border-[#245BEA] hover:shadow-md"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F3F6FC]">
                <ModuleIcon iconName={mod.iconName} />
              </div>
              <h3 className="mt-4 text-base font-bold text-[#17233D]">{mod.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#64748B]">{mod.description}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
