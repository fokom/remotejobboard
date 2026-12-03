# Cloudflare Deployment (Admin Dashboard)

The admin dashboard is hosted on Cloudflare, per Constitution Principle IV (Admin Edit-Before-Publish). The admin UI is a Next.js app that can be deployed to Cloudflare Pages.

## Prerequisites

- A [Cloudflare](https://cloudflare.com) account (free tier)
- The backend API deployed and accessible
- The backend `ADMIN_EMAIL` and `ADMIN_PASSWORD` configured

## Deploy to Cloudflare Pages

1. Install Wrangler (Cloudflare CLI):
   ```bash
   npm install -g wrangler
   ```

2. Authenticate:
   ```bash
   wrangler login
   ```

3. Create a `wrangler.toml` in the `frontend/` directory:
   ```toml
   name = "remote-job-board-admin"
   compatibility_date = "2026-12-01"
   [build]
   command = "npm run build"
   functions = ""
   [env.production]
   ```

4. Deploy:
   ```bash
   cd frontend
   wrangler pages deploy .next --project-name remote-job-board-admin
   ```

5. Add environment variable in Cloudflare Pages dashboard:
   - `NEXT_PUBLIC_API_URL` = your deployed backend API URL

## Alternative: Cloudflare Workers + Pages Functions

The admin dashboard can also be deployed as Cloudflare Pages Functions for server-side rendering with edge caching.

## Admin Authentication

Admins authenticate via email/password against the backend API. The JWT token is stored in `localStorage` and sent as `Authorization: Bearer <token>` on all admin API requests.

## Free Tier Limits

- Cloudflare Pages: Unlimited requests, 100 builds/month
- Suitable for a single-admin job board.
