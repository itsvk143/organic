import type {
  Conversion,
  Mechanism,
  NamedReaction,
  PracticeQuestion,
  Reagent,
  SyllabusMapping,
} from '@organic/shared-types';

const inflight = new Map<string, Promise<unknown>>();
const cache = new Map<string, unknown>();

export function getCachedSync<T>(path: string): T | undefined {
  return cache.get(path) as T | undefined;
}

async function fetchJsonCached<T>(path: string): Promise<T> {
  if (cache.has(path)) {
    return cache.get(path) as T;
  }
  const existing = inflight.get(path);
  if (existing) {
    return existing as Promise<T>;
  }

  const promise = fetch(path)
    .then(async (res) => {
      if (!res.ok) {
        throw new Error(`Static data ${res.status}: ${res.statusText}`);
      }
      const data = (await res.json()) as T;
      cache.set(path, data);
      return data;
    })
    .finally(() => {
      inflight.delete(path);
    });

  inflight.set(path, promise);
  return promise;
}

export interface ReagentSummaryItem {
  reagentId: string;
  name: string;
  formula: string;
  abbreviation: string;
  category: string;
  chemoselectivity: string;
  syllabusMapping?: SyllabusMapping;
}

export interface ReactionSummaryItem {
  reactionId: string;
  name: string;
  aliases: string[];
  chapter: string;
  category: string;
  equation: string;
  reagents: string[];
  conditions: string[];
  structures?: NamedReaction['structures'];
  mechanismSummary?: string;
  stereochemistry?: string;
  importantObservations?: string[];
  syllabusMapping?: SyllabusMapping;
  difficulty: string;
}

interface ContentIndexJson {
  reactionSummaries: ReactionSummaryItem[];
  reagentSummaries: ReagentSummaryItem[];
}

export const webApi = {
  getReactions: async () => {
    const idx = await fetchJsonCached<ContentIndexJson>('/data/content-index.json');
    return { items: idx.reactionSummaries };
  },
  getCachedReactions: () => {
    const idx = getCachedSync<ContentIndexJson>('/data/content-index.json');
    return idx ? { items: idx.reactionSummaries } : undefined;
  },
  getReactionById: (id: string) =>
    fetchJsonCached<NamedReaction>(`/data/reactions/${encodeURIComponent(id)}.json`),
  getCachedReactionById: (id: string) =>
    getCachedSync<NamedReaction>(`/data/reactions/${encodeURIComponent(id)}.json`),
  prefetchReactionById: (id: string) => {
    void fetchJsonCached<NamedReaction>(`/data/reactions/${encodeURIComponent(id)}.json`).catch(() => {});
  },
  getReagents: async () => {
    const idx = await fetchJsonCached<ContentIndexJson>('/data/content-index.json');
    return { items: idx.reagentSummaries };
  },
  getCachedReagents: () => {
    const idx = getCachedSync<ContentIndexJson>('/data/content-index.json');
    return idx ? { items: idx.reagentSummaries } : undefined;
  },
  getReagentById: (id: string) =>
    fetchJsonCached<Reagent>(`/data/reagents/${encodeURIComponent(id)}.json`),
  getCachedReagentById: (id: string) =>
    getCachedSync<Reagent>(`/data/reagents/${encodeURIComponent(id)}.json`),
  prefetchReagentById: (id: string) => {
    void fetchJsonCached<Reagent>(`/data/reagents/${encodeURIComponent(id)}.json`).catch(() => {});
  },
  getMechanisms: async () => {
    const items = await fetchJsonCached<Mechanism[]>('/data/mechanisms.json');
    return { items };
  },
  getConversions: async () => {
    const items = await fetchJsonCached<Conversion[]>('/data/conversions.json');
    return { items };
  },
  getQuestions: async () => {
    const items = await fetchJsonCached<PracticeQuestion[]>('/data/questions.json');
    return { items };
  },
  prefetchCore: () => {
    void fetchJsonCached<ContentIndexJson>('/data/content-index.json').catch(() => {});
  },
  searchAll: async (q: string) => {
    const term = q.trim().toLowerCase();
    const [idx, mechanisms, conversions] = await Promise.all([
      fetchJsonCached<ContentIndexJson>('/data/content-index.json'),
      fetchJsonCached<Mechanism[]>('/data/mechanisms.json'),
      fetchJsonCached<Conversion[]>('/data/conversions.json'),
    ]);

    const seenKeys = new Set<string>();
    const results: Array<{
      id: string;
      type: string;
      title: string;
      subtitle: string;
      equationOrFormula: string;
    }> = [];

    const pushUnique = (item: {
      id: string;
      type: string;
      title: string;
      subtitle: string;
      equationOrFormula: string;
    }) => {
      const key = `${item.type}:${item.id}`;
      if (seenKeys.has(key)) return;
      seenKeys.add(key);
      results.push(item);
    };

    for (const r of idx.reactionSummaries) {
      if (
        !term ||
        r.name.toLowerCase().includes(term) ||
        r.reactionId.toLowerCase().includes(term) ||
        r.chapter.toLowerCase().includes(term) ||
        r.category.toLowerCase().includes(term) ||
        r.reagents.some((rg) => rg.toLowerCase().includes(term)) ||
        r.aliases.some((a) => a.toLowerCase().includes(term))
      ) {
        pushUnique({
          id: r.reactionId,
          type: 'reaction',
          title: r.name,
          subtitle: `${r.chapter} • ${r.category}`,
          equationOrFormula: r.equation,
        });
      }
    }

    for (const rg of idx.reagentSummaries) {
      if (
        !term ||
        rg.name.toLowerCase().includes(term) ||
        rg.abbreviation.toLowerCase().includes(term) ||
        rg.formula.toLowerCase().includes(term) ||
        rg.category.toLowerCase().includes(term)
      ) {
        pushUnique({
          id: rg.reagentId,
          type: 'reagent',
          title: rg.name,
          subtitle: rg.category,
          equationOrFormula: rg.formula,
        });
      }
    }

    for (const m of mechanisms) {
      if (
        !term ||
        m.name.toLowerCase().includes(term) ||
        m.category.toLowerCase().includes(term) ||
        m.summary.toLowerCase().includes(term) ||
        m.intermediates.some((i) => i.toLowerCase().includes(term))
      ) {
        pushUnique({
          id: m.mechanismId,
          type: 'mechanism',
          title: m.name,
          subtitle: `${m.category} • ${m.kinetics}`,
          equationOrFormula: m.electronMovement,
        });
      }
    }

    for (const c of conversions) {
      if (
        !term ||
        c.title.toLowerCase().includes(term) ||
        c.startingGroup.toLowerCase().includes(term) ||
        c.targetGroup.toLowerCase().includes(term)
      ) {
        pushUnique({
          id: c.conversionId,
          type: 'conversion',
          title: c.title,
          subtitle: `${c.startingGroup} → ${c.targetGroup}`,
          equationOrFormula: c.pathway.map((p) => p.reagent).join(' → '),
        });
      }
    }

    return { results: results.slice(0, 50) };
  },
};
