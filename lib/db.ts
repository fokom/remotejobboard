import { createClient } from '@libsql/client';

let db: ReturnType<typeof createClient> | null = null;

export function getDb() {
  if (!db) {
    const url = process.env.TURSO_DATABASE_URL;
    const authToken = process.env.TURSO_AUTH_TOKEN;

    if (!url) {
      throw new Error('TURSO_DATABASE_URL not set');
    }

    db = createClient({
      url,
      authToken,
    });
  }
  return db;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function execute(sql: string, params: any[] = []) {
  return getDb().execute({ sql, args: params });
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function executeBatch(statements: Array<{ sql: string; args: any[] }>) {
  return getDb().batch(statements);
}

export function close() {
  if (db) {
    db.close();
    db = null;
  }
}

/* eslint-disable @typescript-eslint/no-explicit-any */
export interface PreparedStatement {
  run: (...params: any[]) => Promise<{ changes: number; lastInsertRowid: number }>;
  get: (...params: any[]) => Promise<Record<string, unknown> | null>;
  all: (...params: any[]) => Promise<Record<string, unknown>[]>;
}
/* eslint-enable @typescript-eslint/no-explicit-any */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function prepare(sql: string): PreparedStatement {
  const database = getDb();

  return {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async run(...params: any[]) {
      const result = await database.execute({ sql, args: params });
      return {
        changes: result.rowsAffected,
        lastInsertRowid: Number(result.lastInsertRowid ?? 0),
      };
    },

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async get(...params: any[]) {
      const result = await database.execute({ sql, args: params });
      return result.rows[0] ?? null;
    },

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async all(...params: any[]) {
      const result = await database.execute({ sql, args: params });
      return result.rows;
    },
  };
}

export async function initializeSchema() {
  const database = getDb();

  const schema = `
    -- Jobs table
    CREATE TABLE IF NOT EXISTS jobs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      company TEXT NOT NULL,
      location TEXT NOT NULL,
      description TEXT NOT NULL,
      application_url TEXT NOT NULL UNIQUE,
      source TEXT NOT NULL,
      source_url TEXT NOT NULL,
      verification_status TEXT NOT NULL DEFAULT 'unverified' CHECK (verification_status IN ('unverified', 'verified', 'rejected')),
      publish_date DATETIME,
      merged_from INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (merged_from) REFERENCES jobs(id)
    );

    -- Job Sources table
    CREATE TABLE IF NOT EXISTS job_sources (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      url TEXT NOT NULL,
      source_type TEXT NOT NULL,
      scraping_permitted BOOLEAN DEFAULT 1,
      fetch_method TEXT DEFAULT 'rss',
      fetch_config TEXT,
      last_fetched_at DATETIME,
      fetch_interval_hours INTEGER DEFAULT 24,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Companies table
    CREATE TABLE IF NOT EXISTS companies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      description TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Posts table (blog)
    CREATE TABLE IF NOT EXISTS posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      content TEXT NOT NULL,
      excerpt TEXT,
      featured_image TEXT,
      author_id INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
      published_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (author_id) REFERENCES admins(id)
    );

    -- Admins table
    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      last_login_at DATETIME
    );

    -- Audit Log table
    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      admin_id INTEGER NOT NULL,
      action TEXT NOT NULL,
      target_type TEXT NOT NULL,
      target_id INTEGER NOT NULL,
      details TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (admin_id) REFERENCES admins(id)
    );

    -- Indexes
    CREATE INDEX IF NOT EXISTS idx_jobs_verification_status ON jobs(verification_status);
    CREATE INDEX IF NOT EXISTS idx_jobs_publish_date ON jobs(publish_date);
    CREATE INDEX IF NOT EXISTS idx_jobs_company ON jobs(company);
    CREATE INDEX IF NOT EXISTS idx_jobs_source ON jobs(source);
    CREATE INDEX IF NOT EXISTS idx_posts_slug ON posts(slug);
    CREATE INDEX IF NOT EXISTS idx_posts_status ON posts(status);
    CREATE INDEX IF NOT EXISTS idx_posts_published_at ON posts(published_at);
    CREATE INDEX IF NOT EXISTS idx_companies_name ON companies(name);
    CREATE INDEX IF NOT EXISTS idx_audit_logs_admin_id ON audit_logs(admin_id);
    CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at);
  `;

  const statements = schema
    .split(';')
    .map(s => s.trim())
    .filter(s => s.length > 0);

  for (const sql of statements) {
    await database.execute({ sql, args: [] });
  }

  console.log('Database schema initialized');
}

export async function seedDefaultAdmin() {
  const database = getDb();

  const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'securepassword';

  const existing = await database.execute({
    sql: 'SELECT id FROM admins WHERE email = ?',
    args: [adminEmail],
  });

  if (existing.rows.length === 0) {
    const bcrypt = await import('bcrypt');
    const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS || '10', 10);
    const passwordHash = await bcrypt.hash(adminPassword, saltRounds);

    await database.execute({
      sql: 'INSERT INTO admins (email, password_hash) VALUES (?, ?)',
      args: [adminEmail, passwordHash],
    });

    console.log('Default admin created');
  }
}