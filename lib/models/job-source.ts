import { prepare, execute } from '../db';

export interface JobSource {
  id: number;
  name: string;
  url: string;
  source_type: string;
  scraping_permitted: boolean;
  fetch_method: string;
  fetch_config: string | null;
  last_fetched_at: string | null;
  fetch_interval_hours: number;
  created_at: string;
}

function rowToJobSource(row: Record<string, unknown>): JobSource {
  return {
    id: row.id as number,
    name: row.name as string,
    url: row.url as string,
    source_type: row.source_type as string,
    scraping_permitted: Boolean(row.scraping_permitted),
    fetch_method: row.fetch_method as string,
    fetch_config: row.fetch_config as string | null,
    last_fetched_at: row.last_fetched_at as string | null,
    fetch_interval_hours: row.fetch_interval_hours as number,
    created_at: row.created_at as string,
  };
}

export const JobSourceModel = {
  createTable: async () => {
    await execute(`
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
      )
    `);
  },

  findAll: async (): Promise<JobSource[]> => {
    const stmt = prepare('SELECT * FROM job_sources ORDER BY name');
    const rows = await stmt.all() as Record<string, unknown>[];
    return rows.map(rowToJobSource);
  },

  findById: async (id: number): Promise<JobSource | null> => {
    const stmt = prepare('SELECT * FROM job_sources WHERE id = ?');
    const row = await stmt.get(id) as Record<string, unknown> | null;
    return row ? rowToJobSource(row) : null;
  },

  findByName: async (name: string): Promise<JobSource | null> => {
    const stmt = prepare('SELECT * FROM job_sources WHERE name = ?');
    const row = await stmt.get(name) as Record<string, unknown> | null;
    return row ? rowToJobSource(row) : null;
  },

  create: async (source: {
    name: string;
    url: string;
    source_type: string;
    scraping_permitted?: boolean;
    fetch_method?: string;
    fetch_config?: Record<string, unknown>;
  }): Promise<JobSource> => {
    const stmt = prepare(`
      INSERT INTO job_sources (name, url, source_type, scraping_permitted, fetch_method, fetch_config)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    const result = await stmt.run(
      source.name,
      source.url,
      source.source_type,
      source.scraping_permitted ?? true,
      source.fetch_method || 'rss',
      source.fetch_config ? JSON.stringify(source.fetch_config) : null
    );
    return JobSourceModel.findById(result.lastInsertRowid) as Promise<JobSource>;
  },

  update: async (id: number, updates: Partial<JobSource>): Promise<JobSource | null> => {
    const fields: string[] = [];
    const values: unknown[] = [];
    const allowed = ['name', 'url', 'source_type', 'scraping_permitted', 'fetch_method', 'fetch_config', 'fetch_interval_hours'];

    for (const [key, value] of Object.entries(updates)) {
      if (allowed.includes(key) && value !== undefined) {
        fields.push(`${key} = ?`);
        values.push(key === 'fetch_config' ? JSON.stringify(value) : value);
      }
    }

    if (fields.length === 0) return null;

    values.push(id);
    const stmt = prepare(`UPDATE job_sources SET ${fields.join(', ')} WHERE id = ?`);
    await stmt.run(...values);
    return JobSourceModel.findById(id);
  },

  updateLastFetched: async (id: number): Promise<{ changes: number }> => {
    const stmt = prepare(`
      UPDATE job_sources SET last_fetched_at = CURRENT_TIMESTAMP WHERE id = ?
    `);
    return stmt.run(id);
  },

  delete: async (id: number): Promise<{ changes: number }> => {
    const stmt = prepare('DELETE FROM job_sources WHERE id = ?');
    return stmt.run(id);
  },
};

export default JobSourceModel;