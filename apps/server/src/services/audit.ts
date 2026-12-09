import { dbAdapter } from '../database/adapter';
import type { AuthenticatedUser } from '../middleware/auth';

export async function recordAuditLog(params: {
  actor: AuthenticatedUser;
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'VERIFY' | 'PUBLISH' | 'IMPORT';
  targetCollection: string;
  targetId: string;
  summary: string;
}) {
  try {
    await dbAdapter.appendAuditLog({
      auditId: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      actorUid: params.actor.uid,
      actorEmail: params.actor.email,
      action: params.action,
      targetCollection: params.targetCollection,
      targetId: params.targetId,
      summary: params.summary,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error('[AuditLog] Failed to record audit entry:', err instanceof Error ? err.message : 'Unknown');
  }
}
