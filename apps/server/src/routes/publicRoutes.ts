import { Router } from 'express';
import { ConversionSearchSchema } from '@organic/validation';
import type { ExamType } from '@organic/shared-types';
import { dbAdapter } from '../database/adapter';
import { sendPrivateJson, sendPublicJson } from '../utils/http';

export const publicRouter = Router();

// --- Reactions (list/search read only lightweight index.json; :id reads only <id>.json) ---
publicRouter.get('/reactions', (req, res) => {
  const index = dbAdapter.getReactionIndex();
  const page = Math.max(1, Number(req.query.page ?? 1));
  const limit = Math.min(500, Math.max(1, Number(req.query.limit ?? 200)));
  const exam = req.query.exam as string | undefined;
  const chapter = req.query.chapter as string | undefined;
  const includeUnpublished = req.query.all === 'true';

  let items = includeUnpublished ? index : index.filter((r) => r.isPublished);
  if (exam === 'NEET') items = items.filter((r) => r.syllabusMapping.neet);
  else if (exam === 'JEE_MAIN') items = items.filter((r) => r.syllabusMapping.jeeMain);
  else if (exam === 'JEE_ADVANCED') items = items.filter((r) => r.syllabusMapping.jeeAdvanced);
  if (chapter) items = items.filter((r) => r.chapter === chapter);

  const total = items.length;
  const start = (page - 1) * limit;
  sendPublicJson(req, res, {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
    items: items.slice(start, start + limit),
  });
});

publicRouter.get('/reactions/search', (req, res) => {
  const q = String(req.query.q ?? '').trim().toLowerCase();
  const exam = (req.query.exam as ExamType | 'ALL' | undefined) ?? 'ALL';

  const matchesExam = (m: { neet: boolean; jeeMain: boolean; jeeAdvanced: boolean }) => {
    if (exam === 'ALL') return true;
    if (exam === 'NEET') return m.neet;
    if (exam === 'JEE_MAIN') return m.jeeMain;
    return m.jeeAdvanced;
  };

  const tokens = q
    .replace(/what does | do\??|how to convert |convert | into | to /g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 2);

  const results: Array<{
    id: string;
    type: string;
    title: string;
    subtitle: string;
    equationOrFormula: string;
    score: number;
  }> = [];

  for (const r of dbAdapter.getReactionIndex()) {
    if (!r.isPublished || !matchesExam(r.syllabusMapping)) continue;
    const text = `${r.name} ${r.aliases.join(' ')} ${r.category} ${r.chapter} ${r.reagents.join(' ')} ${r.equation}`.toLowerCase();
    let score = text.includes(q) ? 50 : 0;
    for (const t of tokens) if (text.includes(t)) score += 15;
    if (score > 0) {
      results.push({
        id: r.reactionId,
        type: 'reaction',
        title: r.name,
        subtitle: `${r.category} • ${r.chapter}`,
        equationOrFormula: r.equation,
        score,
      });
    }
  }

  for (const rg of dbAdapter.getReagentIndex()) {
    if (!rg.isPublished || !matchesExam(rg.syllabusMapping)) continue;
    const text = `${rg.name} ${rg.abbreviation} ${rg.formula} ${rg.category} ${rg.chemoselectivity} ${rg.compatibleFunctionalGroups.join(' ')}`.toLowerCase();
    let score = text.includes(q) ? 55 : 0;
    for (const t of tokens) if (text.includes(t)) score += 15;
    if (score > 0) {
      results.push({
        id: rg.reagentId,
        type: 'reagent',
        title: `${rg.name} (${rg.abbreviation})`,
        subtitle: `${rg.category} • ${rg.redoxProperty}`,
        equationOrFormula: rg.formula,
        score,
      });
    }
  }

  for (const c of dbAdapter.getConversions()) {
    if (!c.isPublished || !matchesExam(c.syllabusMapping)) continue;
    const text = `${c.title} ${c.startingGroup} ${c.targetGroup} ${c.reagents.join(' ')}`.toLowerCase();
    let score = text.includes(q) ? 50 : 0;
    for (const t of tokens) if (text.includes(t)) score += 15;
    if (score > 0) {
      results.push({
        id: c.conversionId,
        type: 'conversion',
        title: `${c.startingGroup} → ${c.targetGroup}`,
        subtitle: c.title,
        equationOrFormula: c.reagents.join(' → '),
        score,
      });
    }
  }

  results.sort((a, b) => b.score - a.score);
  sendPublicJson(req, res, { query: q, total: results.length, results: results.slice(0, 30) }, 60);
});

publicRouter.get('/reactions/category/:category', (req, res) => {
  const decoded = decodeURIComponent(req.params.category).toLowerCase();
  const items = dbAdapter
    .getReactionIndex()
    .filter(
      (r) =>
        r.isPublished &&
        (r.category.toLowerCase() === decoded || r.chapter.toLowerCase() === decoded)
    );
  sendPublicJson(req, res, {
    category: decodeURIComponent(req.params.category),
    total: items.length,
    items,
  });
});

// Reads ONLY reactions/<id>.json
publicRouter.get('/reactions/:id', (req, res) => {
  const reaction = dbAdapter.getReactionById(req.params.id);
  if (!reaction) {
    res.status(404).json({ error: 'Reaction not found' });
    return;
  }
  sendPublicJson(req, res, reaction);
});

// --- Reagents (list/search read only lightweight index.json; :id reads only <id>.json) ---
publicRouter.get('/reagents', (req, res) => {
  const category = req.query.category as string | undefined;
  const includeUnpublished = req.query.all === 'true';
  let items = dbAdapter.getReagentIndex();
  if (!includeUnpublished) items = items.filter((r) => r.isPublished);
  if (category) items = items.filter((r) => r.category.toLowerCase() === category.toLowerCase());
  sendPublicJson(req, res, { total: items.length, items });
});

publicRouter.get('/reagents/search', (req, res) => {
  const q = String(req.query.q ?? '').trim().toLowerCase();
  const reagents = dbAdapter.getReagentIndex().filter((r) => r.isPublished);
  if (!q) {
    sendPublicJson(req, res, { query: q, total: reagents.length, items: reagents });
    return;
  }
  const matched = reagents.filter(
    (r) =>
      r.name.toLowerCase().includes(q) ||
      r.abbreviation.toLowerCase().includes(q) ||
      r.formula.toLowerCase().includes(q) ||
      r.chemoselectivity.toLowerCase().includes(q)
  );
  sendPublicJson(req, res, { query: q, total: matched.length, items: matched }, 60);
});

// Reads ONLY reagents/<id>.json
publicRouter.get('/reagents/:id/transformations', (req, res) => {
  const reagent = dbAdapter.getReagentById(req.params.id);
  if (!reagent) {
    res.status(404).json({ error: 'Reagent not found' });
    return;
  }
  sendPublicJson(req, res, {
    reagentId: reagent.reagentId,
    name: reagent.name,
    abbreviation: reagent.abbreviation,
    transformations: reagent.transformations,
    selectivity: reagent.selectivity,
  });
});

// Reads ONLY reagents/<id>.json
publicRouter.get('/reagents/:id', (req, res) => {
  const reagent = dbAdapter.getReagentById(req.params.id);
  if (!reagent) {
    res.status(404).json({ error: 'Reagent not found' });
    return;
  }
  sendPublicJson(req, res, reagent);
});

// --- Conversions ---
publicRouter.get('/conversions', (req, res) => {
  const items = dbAdapter.getConversions().filter((c) => c.isPublished);
  sendPublicJson(req, res, { total: items.length, items });
});

publicRouter.post('/conversions/search', (req, res) => {
  const parsed = ConversionSearchSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid conversion search payload', details: parsed.error.flatten() });
    return;
  }
  const { startingGroup, targetGroup } = parsed.data;
  const matches = dbAdapter
    .getConversions()
    .filter(
      (c) =>
        c.isPublished &&
        c.startingGroup.toLowerCase() === startingGroup.toLowerCase() &&
        c.targetGroup.toLowerCase() === targetGroup.toLowerCase()
    );
  sendPrivateJson(res, { startingGroup, targetGroup, total: matches.length, pathways: matches });
});

// --- Mechanisms ---
publicRouter.get('/mechanisms', (req, res) => {
  const items = dbAdapter.getMechanisms().filter((m) => m.isPublished);
  sendPublicJson(req, res, { total: items.length, items });
});

publicRouter.get('/mechanisms/:id', (req, res) => {
  const mech = dbAdapter.getMechanisms().find((m) => m.mechanismId === req.params.id);
  if (!mech) {
    res.status(404).json({ error: 'Mechanism not found' });
    return;
  }
  sendPublicJson(req, res, mech);
});

// --- Examples ---
publicRouter.get('/examples', (req, res) => {
  const reactions = dbAdapter.getAllReactionsFull().filter((r) => r.isPublished);
  const reagents = dbAdapter.getAllReagentsFull().filter((rg) => rg.isPublished);
  const examples = [
    ...reactions.flatMap((r) =>
      r.examples.map((ex) => ({
        ...ex,
        parentType: 'reaction',
        parentId: r.reactionId,
        parentName: r.name,
      }))
    ),
    ...reagents.flatMap((rg) =>
      rg.examples.map((ex) => ({
        ...ex,
        parentType: 'reagent',
        parentId: rg.reagentId,
        parentName: rg.name,
      }))
    ),
  ];
  sendPublicJson(req, res, { total: examples.length, items: examples });
});

publicRouter.get('/examples/:id', (req, res) => {
  for (const r of dbAdapter.getAllReactionsFull()) {
    const found = r.examples.find((e) => e.exampleId === req.params.id);
    if (found) {
      sendPublicJson(req, res, {
        ...found,
        parentType: 'reaction',
        parentId: r.reactionId,
        parentName: r.name,
      });
      return;
    }
  }
  for (const rg of dbAdapter.getAllReagentsFull()) {
    const found = rg.examples.find((e) => e.exampleId === req.params.id);
    if (found) {
      sendPublicJson(req, res, {
        ...found,
        parentType: 'reagent',
        parentId: rg.reagentId,
        parentName: rg.name,
      });
      return;
    }
  }
  res.status(404).json({ error: 'Example not found' });
});

// --- Practice Questions ---
publicRouter.get('/questions', (req, res) => {
  const exam = req.query.exam as string | undefined;
  const difficulty = req.query.difficulty as string | undefined;
  const topic = req.query.topic as string | undefined;
  let items = dbAdapter.getQuestions().filter((q) => q.isPublished);
  if (exam && exam !== 'ALL') items = items.filter((q) => q.examType === exam);
  if (difficulty && difficulty !== 'ALL') items = items.filter((q) => q.difficulty === difficulty);
  if (topic) items = items.filter((q) => q.topic.toLowerCase().includes(topic.toLowerCase()));
  sendPublicJson(req, res, { total: items.length, items });
});

// --- Content Sync (incremental: loads only files with contentVersion > sinceVersion) ---
publicRouter.get('/content/version', (req, res) => {
  sendPublicJson(req, res, { versions: dbAdapter.getContentVersions() }, 60);
});

publicRouter.get('/content/updates', (req, res) => {
  const sinceVersion = Number(req.query.sinceVersion ?? 0);
  const updatedRxnIds = dbAdapter
    .getReactionIndex()
    .filter((r) => r.isPublished && r.contentVersion > sinceVersion)
    .map((r) => r.reactionId);
  const updatedRegIds = dbAdapter
    .getReagentIndex()
    .filter((rg) => rg.isPublished && rg.contentVersion > sinceVersion)
    .map((rg) => rg.reagentId);

  sendPublicJson(
    req,
    res,
    {
      sinceVersion,
      updates: {
        reactions: updatedRxnIds.map((id) => dbAdapter.getReactionById(id)).filter(Boolean),
        reagents: updatedRegIds.map((id) => dbAdapter.getReagentById(id)).filter(Boolean),
        mechanisms: dbAdapter.getMechanisms().filter((m) => m.isPublished && m.contentVersion > sinceVersion),
        conversions: dbAdapter.getConversions().filter((c) => c.isPublished && c.contentVersion > sinceVersion),
        questions: dbAdapter.getQuestions().filter((q) => q.isPublished && q.contentVersion > sinceVersion),
      },
    },
    120
  );
});

publicRouter.get('/content/download', (req, res) => {
  const collection = String(req.query.collection ?? 'all');
  const page = Math.max(1, Number(req.query.page ?? 1));
  const limit = Math.min(500, Math.max(1, Number(req.query.limit ?? 200)));
  const sinceVersion = Number(req.query.sinceVersion ?? 0);

  if (collection === 'all') {
    const rxnIds = dbAdapter
      .getReactionIndex()
      .filter((r) => r.isPublished && r.contentVersion > sinceVersion)
      .map((r) => r.reactionId);
    const regIds = dbAdapter
      .getReagentIndex()
      .filter((rg) => rg.isPublished && rg.contentVersion > sinceVersion)
      .map((rg) => rg.reagentId);

    sendPublicJson(req, res, {
      sinceVersion,
      reactions: rxnIds.map((id) => dbAdapter.getReactionById(id)).filter(Boolean),
      reagents: regIds.map((id) => dbAdapter.getReagentById(id)).filter(Boolean),
      mechanisms: dbAdapter.getMechanisms().filter((m) => m.isPublished && m.contentVersion > sinceVersion),
      conversions: dbAdapter.getConversions().filter((c) => c.isPublished && c.contentVersion > sinceVersion),
      questions: dbAdapter.getQuestions().filter((q) => q.isPublished && q.contentVersion > sinceVersion),
    });
    return;
  }

  let items: Array<{ contentVersion?: number; isPublished?: boolean }> = [];
  if (collection === 'reactions') items = dbAdapter.getAllReactionsFull();
  else if (collection === 'reagents') items = dbAdapter.getAllReagentsFull();
  else if (collection === 'mechanisms') items = dbAdapter.getMechanisms();
  else if (collection === 'conversions') items = dbAdapter.getConversions();
  else if (collection === 'questions') items = dbAdapter.getQuestions();

  const filtered = items.filter((i) => i.isPublished && (i.contentVersion ?? 1) > sinceVersion);
  const start = (page - 1) * limit;
  sendPublicJson(req, res, {
    collection,
    page,
    limit,
    total: filtered.length,
    totalPages: Math.ceil(filtered.length / limit),
    items: filtered.slice(start, start + limit),
  });
});
