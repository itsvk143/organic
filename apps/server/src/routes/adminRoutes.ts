import { Router } from 'express';
import {
  NamedReactionInputSchema,
  PracticeQuestionInputSchema,
  ReagentInputSchema,
  VerifyContentSchema,
} from '@organic/validation';
import type { NamedReaction, PracticeQuestion, Reagent } from '@organic/shared-types';
import { dbAdapter } from '../database/adapter';
import { type AuthenticatedRequest, requireRole } from '../middleware/auth';
import { recordAuditLog } from '../services/audit';
import { sendPrivateJson } from '../utils/http';

export const adminRouter = Router();
const requireVerifier = requireRole(['admin', 'verifier']);
const requireAdminOnly = requireRole(['admin']);

adminRouter.post('/admin/reactions', requireVerifier, async (req: AuthenticatedRequest, res) => {
  const parsed = NamedReactionInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Validation failed', details: parsed.error.flatten() });
    return;
  }

  if (dbAdapter.getReactionById(parsed.data.reactionId)) {
    res.status(409).json({ error: `Duplicate reactionId: ${parsed.data.reactionId}` });
    return;
  }

  const now = new Date().toISOString();
  const created: NamedReaction = {
    ...parsed.data,
    structures: {},
    contentVersion: 1,
    createdAt: now,
    updatedAt: now,
  };
  await dbAdapter.saveReaction(created);

  await recordAuditLog({
    actor: req.user!,
    action: 'CREATE',
    targetCollection: 'NamedReactions',
    targetId: parsed.data.reactionId,
    summary: `Created reaction ${parsed.data.name}`,
  });
  sendPrivateJson(res, { reaction: created }, 201);
});

adminRouter.put('/admin/reactions/:id', requireVerifier, async (req: AuthenticatedRequest, res) => {
  const parsed = NamedReactionInputSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Validation failed', details: parsed.error.flatten() });
    return;
  }

  const id = String(req.params.id);
  const current = dbAdapter.getReactionById(id);
  if (!current) {
    res.status(404).json({ error: 'Reaction not found' });
    return;
  }

  const updated: NamedReaction = {
    ...current,
    ...parsed.data,
    contentVersion: current.contentVersion + 1,
    updatedAt: new Date().toISOString(),
  };
  await dbAdapter.saveReaction(updated);

  await recordAuditLog({
    actor: req.user!,
    action: 'UPDATE',
    targetCollection: 'NamedReactions',
    targetId: id,
    summary: `Updated reaction ${id}`,
  });
  sendPrivateJson(res, { reaction: updated });
});

adminRouter.delete('/admin/reactions/:id', requireAdminOnly, async (req: AuthenticatedRequest, res) => {
  const id = String(req.params.id);
  const deleted = await dbAdapter.deleteReaction(id);
  if (!deleted) {
    res.status(404).json({ error: 'Reaction not found' });
    return;
  }

  await recordAuditLog({
    actor: req.user!,
    action: 'DELETE',
    targetCollection: 'NamedReactions',
    targetId: id,
    summary: `Deleted reaction ${id}`,
  });
  sendPrivateJson(res, { deleted: true, reactionId: id });
});

adminRouter.post('/admin/reagents', requireVerifier, async (req: AuthenticatedRequest, res) => {
  const parsed = ReagentInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Validation failed', details: parsed.error.flatten() });
    return;
  }

  if (dbAdapter.getReagentById(parsed.data.reagentId)) {
    res.status(409).json({ error: `Duplicate reagentId: ${parsed.data.reagentId}` });
    return;
  }

  const now = new Date().toISOString();
  const created: Reagent = {
    ...parsed.data,
    contentVersion: 1,
    createdAt: now,
    updatedAt: now,
  };
  await dbAdapter.saveReagent(created);

  await recordAuditLog({
    actor: req.user!,
    action: 'CREATE',
    targetCollection: 'Reagents',
    targetId: parsed.data.reagentId,
    summary: `Created reagent ${parsed.data.name}`,
  });
  sendPrivateJson(res, { reagent: created }, 201);
});

adminRouter.put('/admin/reagents/:id', requireVerifier, async (req: AuthenticatedRequest, res) => {
  const parsed = ReagentInputSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Validation failed', details: parsed.error.flatten() });
    return;
  }

  const id = String(req.params.id);
  const current = dbAdapter.getReagentById(id);
  if (!current) {
    res.status(404).json({ error: 'Reagent not found' });
    return;
  }

  const updated: Reagent = {
    ...current,
    ...parsed.data,
    contentVersion: current.contentVersion + 1,
    updatedAt: new Date().toISOString(),
  };
  await dbAdapter.saveReagent(updated);

  await recordAuditLog({
    actor: req.user!,
    action: 'UPDATE',
    targetCollection: 'Reagents',
    targetId: id,
    summary: `Updated reagent ${id}`,
  });
  sendPrivateJson(res, { reagent: updated });
});

adminRouter.delete('/admin/reagents/:id', requireAdminOnly, async (req: AuthenticatedRequest, res) => {
  const id = String(req.params.id);
  const deleted = await dbAdapter.deleteReagent(id);
  if (!deleted) {
    res.status(404).json({ error: 'Reagent not found' });
    return;
  }

  await recordAuditLog({
    actor: req.user!,
    action: 'DELETE',
    targetCollection: 'Reagents',
    targetId: id,
    summary: `Deleted reagent ${id}`,
  });
  sendPrivateJson(res, { deleted: true, reagentId: id });
});

adminRouter.post('/admin/questions', requireVerifier, async (req: AuthenticatedRequest, res) => {
  const parsed = PracticeQuestionInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Validation failed', details: parsed.error.flatten() });
    return;
  }

  const questions = dbAdapter.getQuestions();
  if (questions.some((q) => q.questionId === parsed.data.questionId)) {
    res.status(409).json({ error: `Duplicate questionId: ${parsed.data.questionId}` });
    return;
  }

  const created: PracticeQuestion = { ...parsed.data, contentVersion: 1 };
  await dbAdapter.saveQuestions([...questions, created]);

  await recordAuditLog({
    actor: req.user!,
    action: 'CREATE',
    targetCollection: 'PracticeQuestions',
    targetId: parsed.data.questionId,
    summary: `Created practice question ${parsed.data.questionId}`,
  });
  sendPrivateJson(res, { question: created }, 201);
});

adminRouter.post('/admin/content/verify', requireVerifier, async (req: AuthenticatedRequest, res) => {
  const parsed = VerifyContentSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Validation failed', details: parsed.error.flatten() });
    return;
  }

  const { targetCollection, targetId, verificationStatus, isPublished } = parsed.data;
  const now = new Date().toISOString();
  let updated: unknown = null;

  if (targetCollection === 'reactions') {
    const item = dbAdapter.getReactionById(targetId);
    if (item) {
      item.verificationStatus = verificationStatus;
      item.isPublished = isPublished;
      item.verifiedBy = req.user!.email;
      item.lastVerifiedAt = now;
      item.contentVersion += 1;
      item.updatedAt = now;
      await dbAdapter.saveReaction(item);
      updated = item;
    }
  } else if (targetCollection === 'reagents') {
    const item = dbAdapter.getReagentById(targetId);
    if (item) {
      item.verificationStatus = verificationStatus;
      item.isPublished = isPublished;
      item.verifiedBy = req.user!.email;
      item.lastVerifiedAt = now;
      item.contentVersion += 1;
      item.updatedAt = now;
      await dbAdapter.saveReagent(item);
      updated = item;
    }
  } else if (targetCollection === 'mechanisms') {
    const items = dbAdapter.getMechanisms();
    const item = items.find((m) => m.mechanismId === targetId);
    if (item) {
      item.verificationStatus = verificationStatus;
      item.isPublished = isPublished;
      item.contentVersion += 1;
      item.updatedAt = now;
      await dbAdapter.saveMechanisms(items);
      updated = item;
    }
  } else if (targetCollection === 'questions') {
    const items = dbAdapter.getQuestions();
    const item = items.find((q) => q.questionId === targetId);
    if (item) {
      item.verificationStatus = verificationStatus;
      item.isPublished = isPublished;
      item.contentVersion += 1;
      await dbAdapter.saveQuestions(items);
      updated = item;
    }
  }

  if (!updated) {
    res.status(404).json({ error: 'Target record not found' });
    return;
  }

  await recordAuditLog({
    actor: req.user!,
    action: 'VERIFY',
    targetCollection,
    targetId,
    summary: `Set status=${verificationStatus}, published=${isPublished}`,
  });
  sendPrivateJson(res, { updated });
});

adminRouter.post('/admin/import', requireAdminOnly, async (req: AuthenticatedRequest, res) => {
  const { type, records } = req.body as { type?: 'reactions' | 'reagents'; records?: unknown[] };
  if (!type || !Array.isArray(records)) {
    res.status(400).json({ error: 'Expected { type: "reactions" | "reagents", records: [...] }' });
    return;
  }

  const now = new Date().toISOString();
  let inserted = 0;
  let duplicates = 0;
  const errors: Array<{ index: number; error: string }> = [];

  for (let i = 0; i < records.length; i++) {
    if (type === 'reactions') {
      const parsed = NamedReactionInputSchema.safeParse(records[i]);
      if (!parsed.success) {
        errors.push({ index: i, error: parsed.error.issues[0]?.message ?? 'Invalid reaction' });
        continue;
      }
      if (dbAdapter.getReactionById(parsed.data.reactionId)) {
        duplicates++;
        continue;
      }
      await dbAdapter.saveReaction({
        ...parsed.data,
        structures: {},
        contentVersion: 1,
        createdAt: now,
        updatedAt: now,
      });
      inserted++;
    } else {
      const parsed = ReagentInputSchema.safeParse(records[i]);
      if (!parsed.success) {
        errors.push({ index: i, error: parsed.error.issues[0]?.message ?? 'Invalid reagent' });
        continue;
      }
      if (dbAdapter.getReagentById(parsed.data.reagentId)) {
        duplicates++;
        continue;
      }
      await dbAdapter.saveReagent({
        ...parsed.data,
        contentVersion: 1,
        createdAt: now,
        updatedAt: now,
      });
      inserted++;
    }
  }

  await recordAuditLog({
    actor: req.user!,
    action: 'IMPORT',
    targetCollection: type,
    targetId: `batch-${records.length}`,
    summary: `Imported ${inserted} ${type}, skipped ${duplicates} duplicates, ${errors.length} errors`,
  });
  sendPrivateJson(res, { inserted, duplicates, errors });
});

adminRouter.get('/admin/audit', requireVerifier, (_req, res) => {
  sendPrivateJson(res, { logs: dbAdapter.getAuditLogs().slice(0, 100) });
});
