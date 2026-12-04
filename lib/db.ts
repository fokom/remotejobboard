import 'dotenv/config';
import { executeSql, querySql, getDbConfig } from './db-http';

/* eslint-disable @typescript-eslint/no-explicit-any */
export interface PreparedStatement {
  run: (...params: any[]) => Promise<{ changes: number; lastInsertRowid: number }>;
  get: (...params: any[]) => Promise<Record<string, unknown> | null>;
  all: (...params: any[]) => Promise<Record<string, unknown>[]>;
}
/* eslint-enable @typescript-eslint/no-explicit-any */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function execute(sql: string, params: any[] = []) {
  const { url, authToken } = getDbConfig();
  const result = await executeSql(url, authToken, sql, params);
  return {
    rows: await querySql(url, authToken, sql, params),
    rowsAffected: result.response?.result?.rows_affected ?? 0,
    lastInsertRowid: result.response?.result?.last_insert_rowid ?? 0,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function executeBatch(statements: Array<{ sql: string; args: any[] }>) {
  const { url, authToken } = getDbConfig();
  const results = [];
  for (const stmt of statements) {
    const result = await executeSql(url, authToken, stmt.sql, stmt.args);
    results.push(result);
  }
  return results;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function prepare(sql: string): PreparedStatement {
  const { url, authToken } = getDbConfig();

  return {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async run(...params: any[]) {
      const result = await executeSql(url, authToken, sql, params);
      return {
        changes: result.response?.result?.rows_affected ?? 0,
        lastInsertRowid: Number(result.response?.result?.last_insert_rowid ?? 0),
      };
    },

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async get(...params: any[]) {
      const rows = await querySql(url, authToken, sql, params);
      return rows[0] ?? null;
    },

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async all(...params: any[]) {
      return querySql(url, authToken, sql, params);
    },
  };
}

export async function initializeSchema() {
  const { url, authToken } = getDbConfig();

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
    await executeSql(url, authToken, sql, []);
  }

  console.log('Database schema initialized');
}

export async function seedDefaultAdmin() {
  const { url, authToken } = getDbConfig();
  const bcrypt = await import('bcrypt');

  const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'securepassword';

  const existing = await querySql(url, authToken, 'SELECT id FROM admins WHERE email = ?', [adminEmail]);

  if (existing.length === 0) {
    const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS || '10', 10);
    const passwordHash = await bcrypt.hash(adminPassword, saltRounds);

    await executeSql(url, authToken, 'INSERT INTO admins (email, password_hash) VALUES (?, ?)', [adminEmail, passwordHash]);

    console.log('Default admin created');
  }
}