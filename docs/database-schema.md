# Local Database Schema

Defined in `apps/admin/lib/local-db.ts` (persisted atomically to `apps/admin/.data/organic-db.json`) and mirrored in `apps/mobile/database/sqlite.ts` (SQLite):

- `reactions` (`reactionId` unique)
- `reagents` (`reagentId` unique)
- `conversions` (`conversionId` unique)
- `mechanisms` (`mechanismId` unique)
- `questions` (`questionId` unique)
- `users` (keyed by `firebaseUid`, server-authoritative `role`: `student | verifier | admin`)
- `userProgress` (keyed by `firebaseUid`, stores `currentCategory`, `currentCardByCategory`, `bookmarks`, `completedTopics`, `quizHistory`, `weakTopics`)
- `contentVersions` (tracks `collection`, `version`, `lastUpdatedAt`, `recordCount`)
- `reports` (`ContentReport[]`)
- `auditLogs` (`AuditLogEntry[]`)
