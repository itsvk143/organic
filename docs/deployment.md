# Deployment & Rollback Guide

## 1. Vite Frontends on Vercel (`apps/web` & `apps/admin`)
1. Deploy `apps/web` and `apps/admin` as separate Vercel projects (setting Root Directory to `apps/web` or `apps/admin`).
2. Both include `vercel.json` with SPA fallback rewrites (`/(.*) -> /index.html`).
3. Set `VITE_API_BASE_URL` to your deployed Express backend URL.

## 2. Express Backend (`apps/server`)
1. Deploy `apps/server` to a persistent Node.js host (Railway, Render, Fly.io, or VPS) if using `LocalJsonDatabaseAdapter`, or implement a production `DatabaseAdapter` (e.g., PostgreSQL/MongoDB).
2. Build command: `npm run build:server`, Start command: `npm --workspace=apps/server run start`.
3. Set `PORT`, `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`, and `LOCAL_DB_PATH` in server environment variables.

## 3. Rollback
- Revert the Git commit or promote the previous Vercel deployment from the Vercel dashboard; restore `organic-db.json` from backup if needed.
