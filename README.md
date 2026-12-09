# Organic Chemistry – Reactions, Reagents & Examples

A production-ready educational platform for **NEET UG, JEE Main, and JEE Advanced** featuring:
- **Student Web App (`apps/web`)**: Vite + React + TypeScript + React Router
- **Admin Dashboard (`apps/admin`)**: Vite + React + TypeScript + React Router
- **Backend API (`apps/server`)**: Node.js + Express + TypeScript + `DatabaseAdapter` (local JSON file-backed DB for development, extensible for production persistence)
- **Mobile App (`apps/mobile`)**: React Native + Expo + TypeScript with YouTube Shorts-inspired 4-directional swipe navigation and offline-first **SQLite + MMKV**

## Quick Start

```bash
# 1. Install all workspace dependencies
npm install

# 2. Seed local database (apps/server/.data/organic-db.json)
npm run seed:db

# 3. Typecheck all apps & packages
npm run typecheck

# 4. Validate chemistry dataset & run tests
npm run validate:chemistry
npm test

# 5. Start Express API, Vite Web, and Vite Admin
npm run dev:server
npm run dev:web
npm run dev:admin
```
