import type {
  AuditLogEntry,
  Conversion,
  DifficultyLevel,
  Mechanism,
  PracticeQuestion,
  SyllabusMapping,
  VerificationStatus,
} from '@organic/shared-types';

export interface ReactionListItem {
  reactionId: string;
  name: string;
  chapter: string;
  category: string;
  equation: string;
  reagents: string[];
  difficulty: DifficultyLevel;
  syllabusMapping: SyllabusMapping;
  verificationStatus: VerificationStatus;
  isPublished: boolean;
  exampleCount: number;
}

export interface ReagentListItem {
  reagentId: string;
  name: string;
  formula: string;
  abbreviation: string;
  chemoselectivity: string;
  verificationStatus: VerificationStatus;
}

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '';

export const adminApi = {
  async loadInitialCounts(): Promise<{
    reactions: ReactionListItem[];
    reagents: ReagentListItem[];
    mechanisms: Mechanism[];
    conversions: Conversion[];
    questions: PracticeQuestion[];
  }> {
    const [rRes, rgRes, mRes, cRes, qRes] = await Promise.all([
      fetch(`${API_BASE}/api/reactions?all=true&limit=100`).then((r) => r.json()),
      fetch(`${API_BASE}/api/reagents?all=true`).then((r) => r.json()),
      fetch(`${API_BASE}/api/mechanisms`).then((r) => r.json()),
      fetch(`${API_BASE}/api/conversions`).then((r) => r.json()),
      fetch(`${API_BASE}/api/questions`).then((r) => r.json()),
    ]);
    return {
      reactions: rRes.items ?? [],
      reagents: rgRes.items ?? [],
      mechanisms: mRes.items ?? [],
      conversions: cRes.items ?? [],
      questions: qRes.items ?? [],
    };
  },

  async verifyContent(
    token: string,
    payload: {
      targetCollection: 'reactions' | 'reagents';
      targetId: string;
      verificationStatus: string;
      isPublished: boolean;
    }
  ) {
    const res = await fetch(`${API_BASE}/api/admin/content/verify`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error ?? 'Failed to verify');
    return data;
  },

  async importRecords(token: string, type: 'reactions' | 'reagents', records: unknown[]) {
    const res = await fetch(`${API_BASE}/api/admin/import`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ type, records }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error ?? 'Import failed');
    return data as { inserted: number; duplicates: number; errors: Array<{ index: number; error: string }> };
  },

  async getAuditLogs(token: string): Promise<AuditLogEntry[]> {
    const res = await fetch(`${API_BASE}/api/admin/audit`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error ?? 'Failed to load audit logs');
    return data.logs ?? [];
  },
};
