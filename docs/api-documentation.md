# API Documentation (Vercel Next.js Route Handlers)

## Public Content Endpoints (ETag + Cache-Control)
- `GET /api/reactions` (`page`, `limit`, `exam`, `chapter`)
- `GET /api/reactions/[id]`
- `GET /api/reactions/search?q=...&exam=...`
- `GET /api/reactions/category/[category]`
- `GET /api/reagents`, `GET /api/reagents/[id]`, `GET /api/reagents/search?q=...`, `GET /api/reagents/[id]/transformations`
- `GET /api/conversions`, `POST /api/conversions/search`
- `GET /api/mechanisms`, `GET /api/mechanisms/[id]`
- `GET /api/examples`, `GET /api/examples/[id]`
- `GET /api/questions`
- `GET /api/content/version`, `GET /api/content/updates?sinceVersion=N`, `GET /api/content/download`

## Authenticated Student Endpoints (`Authorization: Bearer <Firebase ID Token>`)
- `GET /api/user/profile`
- `GET /api/user/progress`, `POST /api/user/progress/sync`
- `GET /api/user/bookmarks`, `POST /api/user/bookmarks/sync`
- `POST /api/quiz/submit`, `GET /api/user/quiz-history`
- `POST /api/reports`

## Admin Endpoints (Server-Side RBAC: `admin` / `verifier`)
- `POST /api/admin/reactions`, `PUT /api/admin/reactions/[id]`, `DELETE /api/admin/reactions/[id]`
- `POST /api/admin/reagents`, `PUT /api/admin/reagents/[id]`, `DELETE /api/admin/reagents/[id]`
- `POST /api/admin/questions`
- `POST /api/admin/content/verify`
- `POST /api/admin/import`
- `GET /api/admin/audit`
