import { useEffect, useMemo, useState } from 'react';
import type {
  AuditLogEntry,
  Conversion,
  Mechanism,
  PracticeQuestion,
} from '@organic/shared-types';
import {
  Beaker,
  BookOpen,
  CheckCircle2,
  Download,
  FileCheck2,
  FlaskConical,
  HelpCircle,
  Search,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { adminApi, type ReactionListItem, type ReagentListItem } from '../services/adminApi';

type TabId = 'reactions' | 'reagents' | 'questions' | 'import_export' | 'audit';

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState<TabId>('reactions');
  const [search, setSearch] = useState('');
  const [reactions, setReactions] = useState<ReactionListItem[]>([]);
  const [reagents, setReagents] = useState<ReagentListItem[]>([]);
  const [mechanisms, setMechanisms] = useState<Mechanism[]>([]);
  const [conversions, setConversions] = useState<Conversion[]>([]);
  const [questions, setQuestions] = useState<PracticeQuestion[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [authToken, setAuthToken] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [importJson, setImportJson] = useState('');
  const [importType, setImportType] = useState<'reactions' | 'reagents'>('reactions');

  useEffect(() => {
    adminApi
      .loadInitialCounts()
      .then((d) => {
        setReactions(d.reactions);
        setReagents(d.reagents);
        setMechanisms(d.mechanisms);
        setConversions(d.conversions);
        setQuestions(d.questions);
      })
      .catch((err) => setStatusMessage(`Failed to load from Express API: ${err.message}`))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (activeTab === 'audit' && authToken) {
      adminApi
        .getAuditLogs(authToken)
        .then(setAuditLogs)
        .catch((err) => setStatusMessage(err.message));
    }
  }, [activeTab, authToken]);

  const filteredReactions = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return reactions;
    return reactions.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.reactionId.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q) ||
        r.reagents.some((rg) => rg.toLowerCase().includes(q))
    );
  }, [reactions, search]);

  const filteredReagents = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return reagents;
    return reagents.filter(
      (rg) =>
        rg.name.toLowerCase().includes(q) ||
        rg.abbreviation.toLowerCase().includes(q) ||
        rg.formula.toLowerCase().includes(q)
    );
  }, [reagents, search]);

  const verifiedCount = useMemo(
    () =>
      reactions.filter((r) => r.verificationStatus === 'VERIFIED').length +
      reagents.filter((r) => r.verificationStatus === 'VERIFIED').length,
    [reactions, reagents]
  );

  const integrityReport = useMemo(() => {
    const rxnIds = new Set(reactions.map((r) => r.reactionId));
    const regIds = new Set(reagents.map((r) => r.reagentId));
    const qNorms = new Set<string>();
    let duplicateQuestions = 0;
    for (const q of questions) {
      const norm = q.question.trim().toLowerCase().replace(/\s+/g, ' ');
      if (qNorms.has(norm)) duplicateQuestions++;
      qNorms.add(norm);
    }
    const lowExamples = reactions.filter((r) => (r.exampleCount ?? 0) < 3).length;
    const unverifiedRxn = reactions.filter((r) => r.verificationStatus !== 'VERIFIED').length;
    const unverifiedReg = reagents.filter((r) => r.verificationStatus !== 'VERIFIED').length;
    return {
      duplicateReactionIds: reactions.length - rxnIds.size,
      duplicateReagentIds: reagents.length - regIds.size,
      duplicateQuestions,
      lowExamples,
      unverifiedRxn,
      unverifiedReg,
    };
  }, [reactions, reagents, questions]);

  const handleToggleVerify = async (
    targetCollection: 'reactions' | 'reagents',
    targetId: string,
    currentStatus: string,
    currentPublished: boolean
  ) => {
    const nextStatus = currentStatus === 'VERIFIED' ? 'UNDER_REVIEW' : 'VERIFIED';
    const nextPublished = nextStatus === 'VERIFIED' ? true : currentPublished;

    if (!authToken) {
      setStatusMessage('Provide a Firebase Admin Bearer Token or LOCAL_ADMIN_SECRET to persist changes.');
      return;
    }

    try {
      await adminApi.verifyContent(authToken, {
        targetCollection,
        targetId,
        verificationStatus: nextStatus,
        isPublished: nextPublished,
      });
      setReactions((prev) =>
        prev.map((r) =>
          r.reactionId === targetId
            ? {
                ...r,
                verificationStatus: nextStatus as ReactionListItem['verificationStatus'],
                isPublished: nextPublished,
              }
            : r
        )
      );
      setStatusMessage(`Verified & synced ${targetId} (${nextStatus}).`);
    } catch (err) {
      setStatusMessage(`Error: ${err instanceof Error ? err.message : 'Unknown'}`);
    }
  };

  const handleExportJson = (type: 'reactions' | 'reagents' | 'questions') => {
    const payload = type === 'reactions' ? reactions : type === 'reagents' ? reagents : questions;
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `organic-${type}-export.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportCsv = () => {
    const header =
      'reactionId,name,chapter,category,difficulty,verificationStatus,neet,jeeMain,jeeAdvanced\n';
    const rows = reactions
      .map(
        (r) =>
          `"${r.reactionId}","${r.name}","${r.chapter}","${r.category}","${r.difficulty}","${r.verificationStatus}",${r.syllabusMapping.neet},${r.syllabusMapping.jeeMain},${r.syllabusMapping.jeeAdvanced}`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'organic-reactions-export.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportSubmit = () => {
    try {
      const parsed = JSON.parse(importJson);
      if (!Array.isArray(parsed)) {
        setStatusMessage('JSON payload must be an array of records.');
        return;
      }
      setStatusMessage(
        `Validated ${importType} JSON array (${parsed.length} items). Read-only mode: commit updated JSON to data/*.json via GitHub.`
      );
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'Invalid JSON syntax.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-[#0F2557] text-white shadow-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-3">
            <FlaskConical className="h-7 w-7 text-blue-300" />
            <div>
              <h1 className="text-lg font-bold tracking-tight">
                Organic Chemistry – Admin &amp; Verification (Vite)
              </h1>
              <p className="text-xs text-blue-200">
                NEET UG • JEE Main • JEE Advanced Content Platform
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-300" />
            <input
              type="password"
              value={authToken}
              onChange={(e) => setAuthToken(e.target.value)}
              placeholder="Bearer Token (Firebase or LOCAL_ADMIN_SECRET)"
              className="w-80 rounded-md border border-blue-700 bg-blue-950/60 px-3 py-1.5 text-xs text-white placeholder-blue-300 focus:border-blue-400 focus:outline-none"
            />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-6">
        <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900">
          <strong>Fixed JSON Database (Read-Only on Vercel):</strong> All chemistry content is served from{' '}
          <code>data/*.json</code>. Use <strong>Export</strong> to download updated JSON, commit changes to GitHub, and redeploy via Vercel.
        </div>
        {statusMessage && (
          <div className="mb-4 flex items-center justify-between rounded-lg border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm text-blue-900">
            <span>{statusMessage}</span>
            <button
              onClick={() => setStatusMessage(null)}
              className="text-xs font-semibold text-blue-700 hover:underline"
            >
              Dismiss
            </button>
          </div>
        )}

        <section className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-5">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Named Reactions</span>
              <BookOpen className="h-4 w-4 text-blue-600" />
            </div>
            <p className="mt-2 text-2xl font-bold text-[#0F2557]">{reactions.length}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Reagents</span>
              <Beaker className="h-4 w-4 text-indigo-600" />
            </div>
            <p className="mt-2 text-2xl font-bold text-[#0F2557]">{reagents.length}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Mechanisms &amp; Conv.</span>
              <FlaskConical className="h-4 w-4 text-sky-600" />
            </div>
            <p className="mt-2 text-2xl font-bold text-[#0F2557]">
              {mechanisms.length + conversions.length}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Practice MCQs</span>
              <HelpCircle className="h-4 w-4 text-amber-600" />
            </div>
            <p className="mt-2 text-2xl font-bold text-[#0F2557]">{questions.length}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Verified Records</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="mt-2 text-2xl font-bold text-emerald-700">{verifiedCount}</p>
          </div>
        </section>

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['reactions', 'Named Reactions'],
                ['reagents', 'Reagents Handbook'],
                ['questions', 'Practice Questions'],
                ['import_export', 'Import / Export'],
                ['audit', 'Verification & Audit'],
              ] as Array<[TabId, string]>
            ).map(([id, label]) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                  activeTab === id
                    ? 'bg-[#1D4ED8] text-white shadow-sm'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter reactions, reagents..."
              className="w-64 rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>

        {loading ? (
          <div className="h-48 animate-pulse rounded-xl bg-slate-200" />
        ) : (
          <>
            {activeTab === 'reactions' && (
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-100 text-xs uppercase text-slate-600">
                    <tr>
                      <th className="px-4 py-3">Reaction</th>
                      <th className="px-4 py-3">Chapter &amp; Category</th>
                      <th className="px-4 py-3">Examples</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Record ID</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {filteredReactions.map((r) => (
                      <tr key={r.reactionId} className="hover:bg-slate-50">
                        <td className="px-4 py-3">
                          <p className="font-semibold text-[#0F2557]">{r.name}</p>
                          <p className="mt-0.5 font-mono text-xs text-slate-500">{r.equation}</p>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600">
                          <div>{r.category}</div>
                          <div className="text-slate-400">{r.chapter}</div>
                        </td>
                        <td className="px-4 py-3 text-xs font-medium text-slate-700">
                          {r.exampleCount} verified
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                            <FileCheck2 className="h-3 w-3" />
                            {r.verificationStatus}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-xs text-slate-500">
                          {r.reactionId}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'reagents' && (
              <div className="grid gap-4 md:grid-cols-2">
                {filteredReagents.map((rg) => (
                  <div
                    key={rg.reagentId}
                    className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-base font-bold text-[#0F2557]">
                          {rg.name} ({rg.abbreviation})
                        </h3>
                        <p className="font-mono text-xs text-blue-700">{rg.formula}</p>
                      </div>
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                        {rg.verificationStatus}
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-slate-600">{rg.chemoselectivity}</p>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'questions' && (
              <div className="space-y-3">
                {questions.map((q) => (
                  <div
                    key={q.questionId}
                    className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                  >
                    <span className="rounded bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-800">
                      {q.questionType} • {q.examType}
                    </span>
                    <p className="mt-2 whitespace-pre-line text-sm font-medium text-slate-900">
                      {q.question}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'import_export' && (
              <div className="grid gap-6 md:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <h3 className="flex items-center gap-2 text-base font-bold text-[#0F2557]">
                    <Download className="h-4 w-4 text-blue-600" /> Export Verified Content
                  </h3>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      onClick={() => handleExportJson('reactions')}
                      className="rounded-lg bg-[#1D4ED8] px-3 py-2 text-xs font-semibold text-white"
                    >
                      Export Reactions (JSON)
                    </button>
                    <button
                      onClick={handleExportCsv}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
                    >
                      Export Reactions (CSV)
                    </button>
                    <button
                      onClick={() => handleExportJson('reagents')}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
                    >
                      Export Reagents (JSON)
                    </button>
                    <button
                      onClick={() => handleExportJson('questions')}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
                    >
                      Export Questions (JSON)
                    </button>
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <h3 className="flex items-center gap-2 text-base font-bold text-[#0F2557]">
                    <Upload className="h-4 w-4 text-blue-600" /> Bulk JSON Import
                  </h3>
                  <div className="mt-3 flex gap-2">
                    <select
                      value={importType}
                      onChange={(e) => setImportType(e.target.value as 'reactions' | 'reagents')}
                      className="rounded-md border border-slate-300 px-2.5 py-1.5 text-xs"
                    >
                      <option value="reactions">Named Reactions</option>
                      <option value="reagents">Reagents</option>
                    </select>
                    <button
                      onClick={handleImportSubmit}
                      className="rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      Validate JSON (Read-Only)
                    </button>
                  </div>
                  <textarea
                    value={importJson}
                    onChange={(e) => setImportJson(e.target.value)}
                    rows={5}
                    placeholder="Paste JSON array..."
                    className="mt-3 w-full rounded-lg border border-slate-300 p-2.5 font-mono text-xs"
                  />
                </div>
              </div>
            )}

            {activeTab === 'audit' && (
              <div className="space-y-4">
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <h3 className="text-base font-bold text-[#0F2557]">Fixed JSON Integrity &amp; Duplicate Audit</h3>
                  <div className="mt-3 grid gap-3 sm:grid-cols-3 text-xs">
                    <div className="rounded-lg border border-slate-200 p-3">
                      <div className="text-slate-500">Duplicate Reaction IDs</div>
                      <div className="mt-1 text-lg font-bold text-slate-900">{integrityReport.duplicateReactionIds}</div>
                    </div>
                    <div className="rounded-lg border border-slate-200 p-3">
                      <div className="text-slate-500">Duplicate Reagent IDs</div>
                      <div className="mt-1 text-lg font-bold text-slate-900">{integrityReport.duplicateReagentIds}</div>
                    </div>
                    <div className="rounded-lg border border-slate-200 p-3">
                      <div className="text-slate-500">Duplicate Questions</div>
                      <div className="mt-1 text-lg font-bold text-slate-900">{integrityReport.duplicateQuestions}</div>
                    </div>
                    <div className="rounded-lg border border-slate-200 p-3">
                      <div className="text-slate-500">Reactions with &lt; 3 Examples</div>
                      <div className="mt-1 text-lg font-bold text-slate-900">{integrityReport.lowExamples}</div>
                    </div>
                    <div className="rounded-lg border border-slate-200 p-3">
                      <div className="text-slate-500">Unverified Reactions</div>
                      <div className="mt-1 text-lg font-bold text-slate-900">{integrityReport.unverifiedRxn}</div>
                    </div>
                    <div className="rounded-lg border border-slate-200 p-3">
                      <div className="text-slate-500">Unverified Reagents</div>
                      <div className="mt-1 text-lg font-bold text-slate-900">{integrityReport.unverifiedReg}</div>
                    </div>
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <h3 className="text-base font-bold text-[#0F2557]">Local Dev Audit Logs</h3>
                  {auditLogs.length === 0 ? (
                    <p className="mt-2 text-xs text-slate-500">
                      Live audit logs are available only when connected to a local dev server. On Vercel, content changes are tracked via Git commits.
                    </p>
                  ) : (
                    <ul className="mt-3 space-y-2 text-xs">
                      {auditLogs.map((log) => (
                        <li key={log.auditId} className="rounded border border-slate-200 p-2.5">
                          <span className="font-bold text-blue-700">{log.action}</span> • {log.targetCollection}/{log.targetId} — {log.summary}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
