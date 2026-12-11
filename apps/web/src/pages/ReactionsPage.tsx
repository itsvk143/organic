import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import type { NamedReaction } from '@organic/shared-types';
import { webApi, type ReactionSummaryItem } from '../services/api';
import { StereochemistryRuleBox } from '../components/StereochemistryRuleBox';
import { ResponsiveReactionDiagram } from '../components/ResponsiveReactionDiagram';
import { ReactionProgressBar } from '../components/ReactionProgressBar';
import { ReactionCardHeader } from '../components/reactions/ReactionCardHeader';
import { ExamRelevanceBadges } from '../components/ExamRelevanceBadges';
import { REACTION_INFO_CARD_TOKENS, splitEquationAtArrow } from '@organic/shared-utils';
import { useHorizontalSwipe } from '../hooks/useHorizontalSwipe';
import { formatChem } from '../utils/formatChem';

type CategoryFilter = 'all' | 'syn_addition' | 'anti_addition';
type ExamFilter = 'ALL' | 'NEET' | 'JEE_MAIN' | 'JEE_ADVANCED';

function parseCategoryFilter(raw: string | null): CategoryFilter {
  if (raw === 'syn_addition' || raw === 'anti_addition') return raw;
  return 'all';
}

const CATEGORY_ORDER: CategoryFilter[] = ['all', 'syn_addition', 'anti_addition'];

export default function ReactionsPage({ presetCategory }: { presetCategory?: CategoryFilter }) {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const categoryFilter = presetCategory ?? parseCategoryFilter(searchParams.get('category'));
  const detailCategory =
    ((location.state as { fromCategory?: CategoryFilter } | null)?.fromCategory) ?? 'all';

  const [reactions, setReactions] = useState<ReactionSummaryItem[]>(
    () => webApi.getCachedReactions()?.items ?? []
  );
  const [selected, setSelected] = useState<NamedReaction | null>(() =>
    id ? webApi.getCachedReactionById(id) ?? null : null
  );
  const [bookmarks, setBookmarks] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('organic_web_bookmarks');
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const [mechanismOpen, setMechanismOpen] = useState(false);
  const mechanismRef = useRef<HTMLDetailsElement>(null);
  const [search, setSearch] = useState('');
  const [examFilter, setExamFilter] = useState<ExamFilter>('ALL');
  const deferredSearch = useDeferredValue(search);
  const [loading, setLoading] = useState(() =>
    id ? !webApi.getCachedReactionById(id) : !webApi.getCachedReactions()
  );

  useEffect(() => {
    let active = true;
    const cachedList = webApi.getCachedReactions();
    if (cachedList) setReactions(cachedList.items);

    const listPromise = cachedList
      ? Promise.resolve()
      : webApi.getReactions().then((d) => {
          if (active) setReactions(d.items);
        });

    if (id) {
      const cachedDetail = webApi.getCachedReactionById(id);
      if (cachedDetail) {
        setSelected(cachedDetail);
        setLoading(false);
        void listPromise;
      } else {
        setLoading(true);
        Promise.all([
          listPromise,
          webApi.getReactionById(id).then((r) => active && setSelected(r)),
        ]).finally(() => active && setLoading(false));
      }
    } else {
      setSelected(null);
      if (cachedList) {
        setLoading(false);
      } else {
        setLoading(true);
        listPromise.finally(() => active && setLoading(false));
      }
    }
    return () => {
      active = false;
    };
  }, [id]);

  const counts = useMemo(() => {
    const syn = reactions.filter((r) => r.category === 'Syn-Addition Reagents').length;
    const anti = reactions.filter((r) => r.category === 'Anti-Addition Reagents').length;
    return { all: reactions.length, syn, anti };
  }, [reactions]);

  const filteredReactions = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    return reactions.filter((r) => {
      if (categoryFilter === 'syn_addition' && r.category !== 'Syn-Addition Reagents') return false;
      if (categoryFilter === 'anti_addition' && r.category !== 'Anti-Addition Reagents') return false;
      if (examFilter === 'NEET' && !r.syllabusMapping?.neet) return false;
      if (examFilter === 'JEE_MAIN' && !r.syllabusMapping?.jeeMain) return false;
      if (examFilter === 'JEE_ADVANCED' && !r.syllabusMapping?.jeeAdvanced) return false;
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q) ||
        r.reagents.some((rg) => rg.toLowerCase().includes(q)) ||
        r.equation.toLowerCase().includes(q)
      );
    });
  }, [reactions, categoryFilter, examFilter, deferredSearch]);

  const detailSequence = useMemo(() => {
    if (detailCategory === 'syn_addition') {
      return reactions.filter((r) => r.category === 'Syn-Addition Reagents');
    }
    if (detailCategory === 'anti_addition') {
      return reactions.filter((r) => r.category === 'Anti-Addition Reagents');
    }
    return reactions;
  }, [reactions, detailCategory]);

  const currentIndex = useMemo(() => {
    if (!selected) return -1;
    return detailSequence.findIndex((r) => r.reactionId === selected.reactionId);
  }, [detailSequence, selected]);

  const prevReaction = currentIndex > 0 ? detailSequence[currentIndex - 1] : null;
  const nextReaction =
    currentIndex >= 0 && currentIndex < detailSequence.length - 1
      ? detailSequence[currentIndex + 1]
      : null;

  useEffect(() => {
    if (prevReaction) webApi.prefetchReactionById(prevReaction.reactionId);
    if (nextReaction) webApi.prefetchReactionById(nextReaction.reactionId);
  }, [prevReaction, nextReaction]);

  const goToDetail = useCallback(
    (target: ReactionSummaryItem | null) => {
      if (!target) return;
      navigate(`/reactions/${target.reactionId}`, {
        state: { fromCategory: detailCategory },
      });
    },
    [navigate, detailCategory]
  );

  useEffect(() => {
    setMechanismOpen(false);
    setShareFeedback(null);
  }, [id]);

  const toggleBookmark = useCallback((reactionId: string) => {
    setBookmarks((prev) => {
      const next = prev.includes(reactionId)
        ? prev.filter((item) => item !== reactionId)
        : [...prev, reactionId];
      try {
        localStorage.setItem('organic_web_bookmarks', JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  }, []);

  const handleShare = useCallback(async (rxn: NamedReaction) => {
    const shareText = `${rxn.name}\n${rxn.equation}\nReagents: ${rxn.reagents.join(', ')}\nConditions: ${rxn.conditions.join(', ')}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: rxn.name,
          text: shareText,
          url: window.location.href,
        });
        return;
      }
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(`${shareText}\n${window.location.href}`);
        setShareFeedback('Copied!');
        window.setTimeout(() => setShareFeedback(null), 1800);
      }
    } catch {
      // Ignore share cancellation
    }
  }, []);

  const handleOpenDetails = useCallback(() => {
    setMechanismOpen(true);
    window.setTimeout(() => {
      mechanismRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 40);
  }, []);

  const detailSwipeHandlers = useHorizontalSwipe({
    enabled: Boolean(id && selected),
    onSwipeLeft: () => goToDetail(nextReaction),
    onSwipeRight: () => goToDetail(prevReaction),
  });

  const setCategory = useCallback(
    (next: CategoryFilter) => {
      if (next === 'syn_addition') {
        navigate('/reactions/syn-addition');
      } else if (next === 'anti_addition') {
        navigate('/reactions/anti-addition');
      } else {
        navigate('/reactions');
      }
    },
    [navigate]
  );

  const listSwipeHandlers = useHorizontalSwipe({
    enabled: !id,
    onSwipeLeft: () => {
      const idx = CATEGORY_ORDER.indexOf(categoryFilter);
      if (idx >= 0 && idx < CATEGORY_ORDER.length - 1) {
        setCategory(CATEGORY_ORDER[idx + 1]);
      }
    },
    onSwipeRight: () => {
      const idx = CATEGORY_ORDER.indexOf(categoryFilter);
      if (idx > 0) {
        setCategory(CATEGORY_ORDER[idx - 1]);
      }
    },
  });

  if (loading) {
    return <div className="h-48 animate-pulse rounded-xl bg-slate-200" />;
  }

  if (id && selected) {
    const backUrl =
      detailCategory === 'syn_addition' || selected.category === 'Syn-Addition Reagents'
        ? '/reactions/syn-addition'
        : detailCategory === 'anti_addition' || selected.category === 'Anti-Addition Reagents'
          ? '/reactions/anti-addition'
          : '/reactions';
    const backLabel =
      backUrl === '/reactions/syn-addition'
        ? '← Back to Syn-Addition Reactions'
        : backUrl === '/reactions/anti-addition'
          ? '← Back to Anti-Addition Reactions'
          : '← Back to Named Reactions';

    return (
      <div
        key={selected.reactionId}
        data-testid="reaction-detail-card"
        {...detailSwipeHandlers}
        className="reaction-card-animate touch-pan-y overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
      >
        {detailSequence.length > 0 && currentIndex >= 0 && (
          <ReactionProgressBar
            currentCardIndex={currentIndex}
            totalCards={detailSequence.length}
          />
        )}
        <div className="space-y-5 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link to={backUrl} className="text-xs font-semibold text-blue-600 hover:underline">
            {backLabel}
          </Link>
          {detailSequence.length > 0 && currentIndex >= 0 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!prevReaction}
                onClick={() => goToDetail(prevReaction)}
                aria-label="Previous reaction"
                className="min-h-[36px] rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold text-[#0F2557] transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                ← Prev
              </button>
              <span className="text-xs font-medium text-slate-500">
                {currentIndex + 1} / {detailSequence.length}
              </span>
              <button
                type="button"
                disabled={!nextReaction}
                onClick={() => goToDetail(nextReaction)}
                aria-label="Next reaction"
                className="min-h-[36px] rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold text-[#0F2557] transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next →
              </button>
            </div>
          )}
        </div>
        <ReactionCardHeader
          category={selected.category}
          isBookmarked={bookmarks.includes(selected.reactionId)}
          onDetails={handleOpenDetails}
          onBookmark={() => toggleBookmark(selected.reactionId)}
          onShare={() => void handleShare(selected)}
        />
        {shareFeedback && (
          <p className="text-right text-[11px] font-semibold text-blue-600">{shareFeedback}</p>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <ExamRelevanceBadges syllabusMapping={selected.syllabusMapping} />
          {selected.syllabusMapping.ncertClass && (
            <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
              Class {selected.syllabusMapping.ncertClass}
              {selected.syllabusMapping.ncertChapter ? ` • ${selected.syllabusMapping.ncertChapter}` : ''}
            </span>
          )}
        </div>

        <div>
          <h1 className="text-xl font-extrabold text-[#17233D] sm:text-2xl">{selected.name}</h1>
          {selected.aliases.length > 0 && (
            <p className="mt-0.5 text-xs text-slate-500">
              Also: {selected.aliases.join(', ')}
            </p>
          )}
        </div>

        <div className="space-y-2 rounded-2xl border border-[#DCE3EC] bg-white p-3">
          <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#2563EB]">
            Complete Reaction
          </p>
          {(() => {
            const formattedEq = formatChem(selected.equation);
            const parsedEq = splitEquationAtArrow(formattedEq);
            if (!parsedEq) {
              return (
                <div className="overflow-x-auto rounded-xl bg-[#122957] p-3.5 text-center font-mono text-xs text-white sm:text-sm">
                  {formattedEq}
                </div>
              );
            }
            return (
              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 overflow-x-auto rounded-xl bg-[#122957] p-3.5 font-mono text-xs text-white sm:gap-3 sm:text-sm">
                <span className="text-right">{parsedEq.left}</span>
                <span className="flex flex-col items-center justify-center px-1">
                  {parsedEq.arrowLabel && (
                    <span className="mb-0.5 text-[10px] font-semibold text-blue-200 sm:text-[11px]">
                      {parsedEq.arrowLabel}
                    </span>
                  )}
                  <span aria-hidden="true" className="flex items-center">
                    <span className="inline-block h-0.5 w-7 bg-white sm:w-8" />
                    <span className="-ml-0.5 text-[10px] leading-none text-white">▶</span>
                  </span>
                </span>
                <span className="text-left">{parsedEq.right}</span>
              </div>
            );
          })()}
          <ResponsiveReactionDiagram
            structures={selected.structures}
            reagents={selected.reagents}
            conditions={selected.conditions}
            compact
            equationFallback={selected.equation}
          />
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div
            className="rounded-[14px] border p-4"
            style={{
              backgroundColor: REACTION_INFO_CARD_TOKENS.light.reactants.background,
              borderColor: REACTION_INFO_CARD_TOKENS.light.reactants.border,
            }}
          >
            <p
              className="text-[16px] font-bold leading-snug"
              style={{ color: REACTION_INFO_CARD_TOKENS.light.reactants.heading }}
            >
              Reactants
            </p>
            <p
              className="mt-1.5 text-[15px] leading-relaxed"
              style={{ color: REACTION_INFO_CARD_TOKENS.light.reactants.text }}
            >
              {formatChem(selected.reactants.join(' + '))}
            </p>
          </div>
          <div
            className="rounded-[14px] border p-4"
            style={{
              backgroundColor: REACTION_INFO_CARD_TOKENS.light.reagents.background,
              borderColor: REACTION_INFO_CARD_TOKENS.light.reagents.border,
            }}
          >
            <p
              className="text-[16px] font-bold leading-snug"
              style={{ color: REACTION_INFO_CARD_TOKENS.light.reagents.heading }}
            >
              Reagents
            </p>
            <p
              className="mt-1.5 text-[15px] leading-relaxed"
              style={{ color: REACTION_INFO_CARD_TOKENS.light.reagents.text }}
            >
              {formatChem(selected.reagents.join(', '))}
            </p>
          </div>
          <div
            className="rounded-[14px] border p-4"
            style={{
              backgroundColor: REACTION_INFO_CARD_TOKENS.light.conditions.background,
              borderColor: REACTION_INFO_CARD_TOKENS.light.conditions.border,
            }}
          >
            <p
              className="text-[16px] font-bold leading-snug"
              style={{ color: REACTION_INFO_CARD_TOKENS.light.conditions.heading }}
            >
              Conditions
            </p>
            <p
              className="mt-1.5 text-[15px] leading-relaxed"
              style={{ color: REACTION_INFO_CARD_TOKENS.light.conditions.text }}
            >
              {formatChem(selected.conditions.join(' • '))}
            </p>
          </div>
          <div
            className="rounded-[14px] border p-4"
            style={{
              backgroundColor: REACTION_INFO_CARD_TOKENS.light.products.background,
              borderColor: REACTION_INFO_CARD_TOKENS.light.products.border,
            }}
          >
            <p
              className="text-[16px] font-bold leading-snug"
              style={{ color: REACTION_INFO_CARD_TOKENS.light.products.heading }}
            >
              Products
            </p>
            <p
              className="mt-1.5 text-[15px] leading-relaxed"
              style={{ color: REACTION_INFO_CARD_TOKENS.light.products.text }}
            >
              {formatChem(selected.products.join(', '))}
            </p>
          </div>
        </div>

        {selected.importantObservations.length > 0 && (
          <div
            className="rounded-[14px] border p-4"
            style={{
              backgroundColor: REACTION_INFO_CARD_TOKENS.light.observations.background,
              borderColor: REACTION_INFO_CARD_TOKENS.light.observations.border,
            }}
          >
            <p
              className="text-[16px] font-bold leading-snug"
              style={{ color: REACTION_INFO_CARD_TOKENS.light.observations.heading }}
            >
              Important Observations
            </p>
            <ul
              className="mt-1.5 list-disc space-y-1 pl-5 text-[15px] leading-relaxed"
              style={{ color: REACTION_INFO_CARD_TOKENS.light.observations.text }}
            >
              {selected.importantObservations.map((obs, idx) => (
                <li key={idx}>{formatChem(obs)}</li>
              ))}
            </ul>
          </div>
        )}

        {selected.mechanism.stereochemistry && (
          <div
            className="rounded-[14px] border p-4"
            style={{
              backgroundColor: REACTION_INFO_CARD_TOKENS.light.stereochemistry.background,
              borderColor: REACTION_INFO_CARD_TOKENS.light.stereochemistry.border,
            }}
          >
            <p
              className="text-[16px] font-bold leading-snug"
              style={{ color: REACTION_INFO_CARD_TOKENS.light.stereochemistry.heading }}
            >
              Stereochemistry
            </p>
            <p
              className="mt-1.5 text-[15px] leading-relaxed"
              style={{ color: REACTION_INFO_CARD_TOKENS.light.stereochemistry.text }}
            >
              {selected.mechanism.stereochemistry}
            </p>
          </div>
        )}

        <div className="border-t border-[#DCE3EC] pt-2.5">
          <div className="mb-1 flex items-center justify-between gap-2">
            <span className="text-[10px] font-bold uppercase tracking-[0.7px] text-[#64748B]">
              Mechanism Preview
            </span>
            <button
              type="button"
              onClick={handleOpenDetails}
              className="text-[11px] font-bold text-[#245BEA] hover:underline"
            >
              View Full Mechanism →
            </button>
          </div>
          <p className="line-clamp-2 text-[12.5px] leading-[17px] text-[#64748B]">
            {formatChem(selected.mechanism.summary)}
          </p>
        </div>

        <details
          ref={mechanismRef}
          key={`mechanism-${selected.reactionId}`}
          open={mechanismOpen}
          onToggle={(e) => setMechanismOpen((e.currentTarget as HTMLDetailsElement).open)}
          className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs text-slate-900"
        >
          <summary
            aria-controls="mechanism-panel"
            className="cursor-pointer font-bold uppercase tracking-wide text-[#0F2557]"
          >
            Mechanism
          </summary>
          <div id="mechanism-panel" className="mt-3 space-y-3">
            <p className="text-sm leading-relaxed text-slate-700">
              {formatChem(selected.mechanism.summary)}
            </p>
            {selected.mechanism.electronMovement && (
              <p className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700">
                <strong className="text-[#0F2557]">Electron Movement:</strong>{' '}
                {formatChem(selected.mechanism.electronMovement)}
              </p>
            )}
            {selected.mechanism.rateDeterminingStep && (
              <p className="rounded-lg border border-amber-200 bg-amber-50/70 px-3 py-2 text-xs text-amber-950">
                <strong>Rate-Determining Step:</strong>{' '}
                {formatChem(selected.mechanism.rateDeterminingStep)}
              </p>
            )}
            {selected.mechanism.intermediates.length > 0 && (
              <p className="text-xs text-slate-600">
                <strong className="text-[#0F2557]">Key Intermediates:</strong>{' '}
                {formatChem(selected.mechanism.intermediates.join(' • '))}
              </p>
            )}
            {selected.mechanism.steps.length > 0 && (
              <ol className="space-y-2">
                {selected.mechanism.steps.map((step) => (
                  <li
                    key={step.stepNumber}
                    className="rounded-lg border border-slate-200 bg-white p-3"
                  >
                    <p className="font-semibold text-[#0F2557]">
                      Step {step.stepNumber}: {step.title}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-700">
                      {formatChem(step.description)}
                    </p>
                    {step.electronMovement && (
                      <p className="mt-1 font-mono text-[11px] text-blue-700">
                        {formatChem(step.electronMovement)}
                      </p>
                    )}
                    {step.intermediate && (
                      <p className="mt-1 text-[11px] font-semibold text-emerald-700">
                        Intermediate: {formatChem(step.intermediate)}
                      </p>
                    )}
                  </li>
                ))}
              </ol>
            )}
          </div>
        </details>
        {(selected.exceptions.length > 0 || selected.limitations.length > 0) && (
          <details className="rounded-xl border border-rose-200 bg-rose-50/70 p-4 text-xs text-rose-950">
            <summary className="cursor-pointer font-bold uppercase tracking-wide">
              Exceptions &amp; Limitations ({selected.exceptions.length + selected.limitations.length})
            </summary>
            <ul className="mt-2 list-disc space-y-1 pl-4">
              {selected.exceptions.map((exc, idx) => (
                <li key={`exc-${idx}`}>
                  <strong>Exception:</strong> {formatChem(exc)}
                </li>
              ))}
              {selected.limitations.map((lim, idx) => (
                <li key={`lim-${idx}`}>
                  <strong>Limitation:</strong> {formatChem(lim)}
                </li>
              ))}
            </ul>
          </details>
        )}
        {selected.examples.length > 0 && (
          <details
            key={`examples-${selected.reactionId}`}
            className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs text-slate-900"
          >
            <summary
              aria-controls="solved-examples-panel"
              className="cursor-pointer font-bold uppercase tracking-wide text-[#0F2557]"
            >
              Solved Examples ({selected.examples.length})
            </summary>
            <div id="solved-examples-panel" className="mt-3 space-y-3">
              {selected.examples.map((ex) => (
                <div key={ex.exampleId} className="rounded-lg border border-slate-200 bg-white p-4">
                  <p className="text-sm font-semibold text-slate-900">
                    {ex.title} ({ex.examType})
                  </p>
                  <p className="mt-1 text-sm text-slate-600">{formatChem(ex.question)}</p>
                  <p className="mt-1 font-mono text-xs text-blue-700">{formatChem(ex.equation)}</p>
                  <p className="mt-1 text-xs font-semibold text-emerald-700">
                    Product: {formatChem(ex.expectedProduct)}
                  </p>
                  {ex.explanation && (
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                      {formatChem(ex.explanation)}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </details>
        )}
        </div>
      </div>
    );
  }

  const pageHeading =
    categoryFilter === 'syn_addition'
      ? `Syn-Addition Reactions (${filteredReactions.length})`
      : categoryFilter === 'anti_addition'
        ? `Anti-Addition Reactions (${filteredReactions.length})`
        : `Named Organic Reactions (${filteredReactions.length})`;

  return (
    <div data-testid="reactions-list-view" {...listSwipeHandlers} className="touch-pan-y space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0F2557]">{pageHeading}</h1>
          {categoryFilter !== 'all' && (
            <p className="mt-0.5 text-sm text-slate-600">
              {categoryFilter === 'syn_addition'
                ? 'Concerted or surface-mediated additions delivering both groups to the same face of a π-bond.'
                : 'Stereospecific additions delivering groups to opposite faces of a π-bond (including bridged halonium/epoxide openings).'}
            </p>
          )}
        </div>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter reactions or reagents..."
          aria-label="Filter reactions or reagents"
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm sm:w-64"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Reaction categories">
          {(
            [
              ['all', `All Reactions (${counts.all})`],
              ['syn_addition', `Syn-Addition (${counts.syn})`],
              ['anti_addition', `Anti-Addition (${counts.anti})`],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={categoryFilter === key}
              onClick={() => setCategory(key)}
              className={`min-h-[40px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                categoryFilter === key
                  ? 'bg-[#0F2557] text-white shadow-sm'
                  : 'border border-slate-300 bg-white text-slate-700 hover:border-blue-400'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5" aria-label="Filter by exam">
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
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {filteredReactions.map((r) => (
          <Link
            key={r.reactionId}
            to={`/reactions/${r.reactionId}`}
            state={{ fromCategory: categoryFilter }}
            onMouseEnter={() => webApi.prefetchReactionById(r.reactionId)}
            className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition [content-visibility:auto] [contain-intrinsic-size:260px] hover:border-blue-400 hover:shadow"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                    r.category === 'Syn-Addition Reagents'
                      ? 'bg-sky-100 text-sky-800'
                      : r.category === 'Anti-Addition Reagents'
                        ? 'bg-amber-100 text-amber-900'
                        : 'bg-blue-100 text-blue-800'
                  }`}
                >
                  {r.category}
                </span>
                <ExamRelevanceBadges syllabusMapping={r.syllabusMapping} compact />
              </div>

              <h2 className="mt-2 text-lg font-bold text-[#0F2557]">{r.name}</h2>

              <p className="mt-1.5 text-xs text-slate-600">
                <strong className="text-slate-800">Reagents:</strong>{' '}
                {formatChem(r.reagents.join(', '))}
                {r.conditions.length > 0 ? ` (${formatChem(r.conditions[0])})` : ''}
              </p>

              <div className="mt-2 overflow-x-auto rounded-lg bg-slate-50 px-3 py-2 font-mono text-xs text-[#0F2557]">
                {formatChem(r.equation)}
              </div>

              <ResponsiveReactionDiagram
                structures={r.structures}
                reagents={r.reagents}
                conditions={r.conditions}
                equationFallback={r.equation}
                compact
              />

              {r.mechanismSummary && (
                <p className="mt-2.5 line-clamp-2 text-xs text-slate-700">
                  <strong className="text-slate-900">Mechanism:</strong>{' '}
                  {formatChem(r.mechanismSummary)}
                </p>
              )}
            </div>

            {r.stereochemistry && (
              <p className="mt-2 border-t border-slate-100 pt-2 text-[11px] font-medium text-emerald-700">
                {formatChem(r.stereochemistry)}
              </p>
            )}
          </Link>
        ))}
      </div>

      {categoryFilter !== 'all' && <StereochemistryRuleBox mode={categoryFilter} />}
    </div>
  );
}
