# Vercel Deployment (Frontend — Free Tier)

The Next.js frontend is deployed to Vercel on the free tier, per Constitution Principle I (Static-First Frontend Deployment).

## Prerequisites

- A [Vercel](https://vercel.com) account (free tier)
- The backend API deployed and accessible (e.g., on Railway, Render, or a VPS)
- Python fetchers running on a scheduler (e.g., cron job or GitHub Actions)

## Deploy

1. Push the `frontend/` directory to a GitHub repository.
2. Connect the repository to Vercel.
3. Configure build settings:
   - Framework preset: Next.js
   - Build command: `npm run build`
   - Output directory: `.next`
   - Install command: `npm install`
4. Add environment variable:
   - `NEXT_PUBLIC_API_URL` = your deployed backend API URL (e.g., `https://api.remotejobboard.example.com`)
5. Deploy.

## Static Generation

The frontend uses static generation (`force-dynamic` is set on data-fetching pages to ensure fresh data on each request). On Vercel, pages are prerendered at build time. For truly dynamic data, consider using Incremental Static Regeneration (ISR) or client-side data fetching.

## Free Tier Limits

- Bandwidth: 100 GB/month
- Build minutes: 6,000/month
- These are sufficient for a job board with hundreds of listings.
