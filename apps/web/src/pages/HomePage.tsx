import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Beaker, BookOpen, GitCompareArrows, HelpCircle, Search } from 'lucide-react';
import { webApi } from '../services/api';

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
    if (!query.trim()) return;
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
      <section className="rounded-2xl bg-[#0F2557] p-8 text-white shadow-lg">
        <h1 className="text-3xl font-extrabold tracking-tight">
          Organic Chemistry – Reactions, Reagents &amp; Examples
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-blue-200">
          Master NCERT &amp; JEE/NEET Named Reactions, 300 Sequenced Reagents with Transformation
          Matrices, Multi-Step Conversions, and Practice Questions.
        </p>

        <form onSubmit={handleSearch} className="mt-5 flex max-w-xl gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search e.g. 'What does PCC do?', 'Cannizzaro', 'LiAlH4'..."
              className="w-full rounded-xl bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={searching}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            {searching ? 'Searching...' : 'Search'}
          </button>
        </form>
      </section>

      {results.length > 0 && (
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">
            Search Results ({results.length})
          </h2>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            {results.map((r) => (
              <Link
                key={`${r.type}-${r.id}`}
                to={r.type === 'reagent' ? `/reagents/${r.id}` : r.type === 'reaction' ? `/reactions/${r.id}` : '/conversions'}
                className="rounded-lg border border-slate-200 p-3.5 hover:border-blue-400 hover:bg-blue-50/40"
              >
                <span className="text-[10px] font-bold uppercase text-blue-700">{r.type}</span>
                <p className="font-bold text-[#0F2557]">{r.title}</p>
                <p className="text-xs text-slate-500">{r.subtitle}</p>
                <p className="mt-1 font-mono text-xs text-slate-700">{r.equationOrFormula}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="grid gap-4 md:grid-cols-4">
        <Link
          to="/reactions"
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-400"
        >
          <BookOpen className="h-6 w-6 text-blue-600" />
          <h3 className="mt-3 font-bold text-[#0F2557]">Named Reactions</h3>
          <p className="mt-1 text-xs text-slate-600">
            Mechanisms, exceptions &amp; 3 solved examples each.
          </p>
        </Link>
        <Link
          to="/reagents"
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-400"
        >
          <Beaker className="h-6 w-6 text-indigo-600" />
          <h3 className="mt-3 font-bold text-[#0F2557]">Reagents Handbook</h3>
          <p className="mt-1 text-xs text-slate-600">
            300 sequenced reagents with chemoselectivity &amp; transformation matrices.
          </p>
        </Link>
        <Link
          to="/conversions"
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-400"
        >
          <GitCompareArrows className="h-6 w-6 text-emerald-600" />
          <h3 className="mt-3 font-bold text-[#0F2557]">Conversions</h3>
          <p className="mt-1 text-xs text-slate-600">
            Multi-step synthetic pathways across functional groups.
          </p>
        </Link>
        <Link
          to="/practice"
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-400"
        >
          <HelpCircle className="h-6 w-6 text-amber-600" />
          <h3 className="mt-3 font-bold text-[#0F2557]">Practice Quiz</h3>
          <p className="mt-1 text-xs text-slate-600">
            JEE Main, JEE Advanced &amp; NEET MCQs with explanations.
          </p>
        </Link>
      </section>
    </div>
  );
}
