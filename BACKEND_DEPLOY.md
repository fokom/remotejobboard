# Backend Deployment (Node.js API)

The Node.js API/backend can be deployed to any Node.js hosting platform (Railway, Render, Fly.io, etc.).

## Prerequisites

- Node.js 18+ runtime
- A persistent disk for the SQLite database file

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | 3001 | Server port |
| `NODE_ENV` | development | Environment (development/production) |
| `JWT_SECRET` | change-me-in-production | JWT signing secret (CHANGE THIS) |
| `JWT_EXPIRES_IN` | 7d | Token expiration |
| `BCRYPT_SALT_ROUNDS` | 10 | bcrypt cost factor |
| `DATABASE_PATH` | ./data/jobs.db | SQLite database file path |
| `FRONTEND_URL` | http://localhost:3000 | CORS origin |
| `ADMIN_EMAIL` | admin@example.com | Default admin email |
| `ADMIN_PASSWORD` | securepassword | Default admin password (CHANGE THIS) |

## Deploy

1. Install dependencies:
   ```bash
   cd backend && npm install --production
   ```

2. Set environment variables (especially `JWT_SECRET` and `ADMIN_PASSWORD`).

3. Start the server:
   ```bash
   npm start
   ```

4. The API will be available at `http://<host>:<port>`.

## Database

SQLite is used for simplicity. The database file is created automatically at `DATABASE_PATH`. For production, ensure the directory is writable and backed up regularly.

## Security

- Rate limiting: 100 requests per 15 minutes per IP
- Helmet security headers
- CORS restricted to `FRONTEND_URL`
- bcrypt password hashing
- JWT session authentication
