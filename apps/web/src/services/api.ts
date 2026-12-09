import type {
  Conversion,
  NamedReaction,
  PracticeQuestion,
  Reagent,
  SyllabusMapping,
} from '@organic/shared-types';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '';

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

  const promise = fetch(`${API_BASE}${path}`)
    .then(async (res) => {
      if (!res.ok) {
        throw new Error(`API ${res.status}: ${res.statusText}`);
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

export const webApi = {
  getReactions: () => fetchJsonCached<{ items: ReactionSummaryItem[] }>('/api/reactions?limit=200'),
  getCachedReactions: () => getCachedSync<{ items: ReactionSummaryItem[] }>('/api/reactions?limit=200'),
  getReactionById: (id: string) => fetchJsonCached<NamedReaction>(`/api/reactions/${id}`),
  getCachedReactionById: (id: string) => getCachedSync<NamedReaction>(`/api/reactions/${id}`),
  prefetchReactionById: (id: string) => {
    void fetchJsonCached<NamedReaction>(`/api/reactions/${id}`).catch(() => {});
  },
  getReagents: () => fetchJsonCached<{ items: ReagentSummaryItem[] }>('/api/reagents'),
  getCachedReagents: () => getCachedSync<{ items: ReagentSummaryItem[] }>('/api/reagents'),
  getReagentById: (id: string) => fetchJsonCached<Reagent>(`/api/reagents/${id}`),
  getCachedReagentById: (id: string) => getCachedSync<Reagent>(`/api/reagents/${id}`),
  prefetchReagentById: (id: string) => {
    void fetchJsonCached<Reagent>(`/api/reagents/${id}`).catch(() => {});
  },
  getConversions: () => fetchJsonCached<{ items: Conversion[] }>('/api/conversions'),
  getQuestions: () => fetchJsonCached<{ items: PracticeQuestion[] }>('/api/questions'),
  prefetchCore: () => {
    void fetchJsonCached('/api/reactions?limit=200').catch(() => {});
    void fetchJsonCached('/api/reagents').catch(() => {});
    void fetchJsonCached('/api/conversions').catch(() => {});
  },
  searchAll: async (q: string) => {
    const res = await fetch(`${API_BASE}/api/reactions/search?q=${encodeURIComponent(q)}`);
    if (!res.ok) throw new Error('Search failed');
    return res.json() as Promise<{
      results: Array<{
        id: string;
        type: string;
        title: string;
        subtitle: string;
        equationOrFormula: string;
      }>;
    }>;
  },
};
