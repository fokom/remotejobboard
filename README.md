# remotejobboard
Serve remote jobs to all, everyday.

## Stack
- **Frontend**: Next.js 14 (App Router) + TypeScript + Tailwind CSS
- **Database**: Turso (libSQL/SQLite over HTTP)
- **Auth**: JWT with HttpOnly cookies
- **Deployment**: Vercel (frontend + API routes)
- **Job Fetching**: GitHub Actions (Python scrapers)
- **Scheduler**: Cron (every 6 hours) + manual trigger

## Local Development
```bash
npm install
cp .env.example .env.local  # Add your credentials
npm run init-db              # Initialize Turso schema
npm run dev                  # http://localhost:3000
```

## Environment Variables
| Variable | Description |
|----------|-------------|
| `TURSO_DATABASE_URL` | Turso database URL (libsql://...) |
| `TURSO_AUTH_TOKEN` | Turso auth token |
| `ADMIN_EMAIL` | Admin login email |
| `ADMIN_PASSWORD` | Admin login password |
| `JWT_SECRET` | 32+ char secret (`openssl rand -base64 32`) |
| `BCRYPT_SALT_ROUNDS` | Default: 10 |

## Deployment
1. Push to GitHub → Vercel auto-deploys
2. Add env vars in Vercel dashboard
3. Add secrets in GitHub Actions settings
4. Update `VERCEL_URL` secret after first deploy

## GitHub Actions
- **Scheduled**: Every 6 hours (`.github/workflows/fetchers.yml`)
- **Manual**: "Run workflow" in Actions tab
- **Trigger via Admin UI**: POST `/api/admin/fetch`

## Admin Features
- `/admin/review` — Review unverified jobs
- `/admin/published` — Manage published jobs
- `/admin/rejected` — View rejected jobs
- `/admin/sources` — Manage job sources
- `/admin/fetch` — Trigger manual fetch
- `/admin/posts` — Blog posts CMS
- `/admin/audit` — Audit log