import admin from 'firebase-admin';
import type { NextFunction, Request, Response } from 'express';
import type { UserRole } from '@organic/shared-types';
import { dbAdapter } from '../database/adapter';

function getFirebaseAdminApp() {
  if (admin.apps.length > 0) {
    return admin.apps[0]!;
  }
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

  if (!projectId || !clientEmail || !privateKey) {
    return null;
  }

  return admin.initializeApp({
    credential: admin.credential.cert({
      projectId,
      clientEmail,
      privateKey,
    }),
  });
}

export interface AuthenticatedUser {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUser;
}

export async function authenticateToken(req: Request): Promise<AuthenticatedUser | null> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) return null;

  const localSecret = process.env.LOCAL_ADMIN_SECRET;
  if (process.env.NODE_ENV !== 'production' && localSecret && token === localSecret) {
    return {
      uid: 'local-admin',
      email: 'admin@local.organic',
      displayName: 'Local Admin',
      role: 'admin',
    };
  }

  const app = getFirebaseAdminApp();
  if (!app) {
    return null;
  }

  try {
    const decoded = await admin.auth(app).verifyIdToken(token);
    const uid = decoded.uid;
    const email = decoded.email ?? '';
    const displayName = decoded.name ?? email.split('@')[0] ?? 'Student';

    const role = await dbAdapter.mutateUsers((users) => {
      const existing = users[uid];
      const now = new Date().toISOString();
      if (existing) {
        existing.lastLoginAt = now;
        return existing.role;
      }
      users[uid] = {
        firebaseUid: uid,
        email,
        displayName,
        role: 'student',
        preferredExam: 'JEE_MAIN',
        createdAt: now,
        lastLoginAt: now,
      };
      return 'student' as UserRole;
    });

    return { uid, email, displayName, role };
  } catch {
    return null;
  }
}

export function requireRole(allowedRoles: UserRole[]) {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const user = await authenticateToken(req);
    if (!user) {
      res.status(401).json({ error: 'Unauthorized: Valid token required' });
      return;
    }
    if (!allowedRoles.includes(user.role)) {
      res.status(403).json({ error: 'Forbidden: Insufficient permissions' });
      return;
    }
    req.user = user;
    next();
  };
}
