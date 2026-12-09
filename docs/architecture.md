# System Architecture

- **Vite + React + TypeScript Frontends**:
  - `apps/web`: Student web portal (Reactions, Reagents Handbook, Conversions, Practice Quiz) with `React.lazy()` code splitting and SPA routing (`vercel.json`).
  - `apps/admin`: Admin & verification dashboard.
- **Node.js + Express Backend (`apps/server`)**:
  - Stateless REST API endpoints (`/api/*`) with Firebase Admin ID token verification (`Authorization: Bearer TOKEN`) and `LOCAL_ADMIN_SECRET` for local dev.
  - `DatabaseAdapter` interface (`apps/server/src/database/adapter.ts`) with `LocalJsonDatabaseAdapter` (atomic temp-file + rename writes, concurrent write mutex, auto-seeding, backup/recovery).
- **Important Persistence Note**:
  - Local JSON filesystem storage works for local development and persistent Node.js hosts (Render, Railway, Fly.io, VPS). It is **not** persistent on Vercel's ephemeral serverless filesystem; configure a persistent backend host or implement a production `DatabaseAdapter` before production deployment.
- **React Native Mobile (`apps/mobile`)**:
  - Offline-first SQLite + MMKV storage with 4-directional Shorts swipe engine.
