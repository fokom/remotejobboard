import { prepare, execute } from '../db';

export interface Job {
  id: number;
  title: string;
  company: string;
  location: string;
  description: string;
  application_url: string;
  source: string;
  source_url: string;
  verification_status: 'unverified' | 'verified' | 'rejected';
  publish_date: string | null;
  merged_from: number | null;
  created_at: string;
  updated_at: string;
}

export interface PaginatedJobsResult {
  jobs: Job[];
  total: number;
  limit: number;
  offset: number;
}

export interface JobFilters {
  limit?: number;
  offset?: number;
  search?: string;
  source?: string;
  region?: string;
  category?: string;
  remote?: string;
  job_type?: string;
  q?: string;
}

function rowToJob(row: Record<string, unknown>): Job {
  return {
    id: row.id as number,
    title: row.title as string,
    company: row.company as string,
    location: row.location as string,
    description: row.description as string,
    application_url: row.application_url as string,
    source: row.source as string,
    source_url: row.source_url as string,
    verification_status: row.verification_status as 'unverified' | 'verified' | 'rejected',
    publish_date: row.publish_date as string | null,
    merged_from: row.merged_from as number | null,
    created_at: row.created_at as string,
    updated_at: row.updated_at as string,
  };
}

function buildWhereClause(filters: JobFilters, baseConditions: string[] = []): { whereClause: string; params: unknown[] } {
  const conditions = [...baseConditions];
  const params: unknown[] = [];

  if (filters.search || filters.q) {
    const searchTerm = `%${filters.search || filters.q}%`;
    conditions.push('(title LIKE ? OR company LIKE ? OR location LIKE ? OR description LIKE ?)');
    params.push(searchTerm, searchTerm, searchTerm, searchTerm);
  }

  if (filters.source) {
    conditions.push('source = ?');
    params.push(filters.source);
  }

  if (filters.region) {
    conditions.push('location LIKE ?');
    params.push(`%${filters.region}%`);
  }

  if (filters.category) {
    conditions.push('location LIKE ?');
    params.push(`%${filters.category}%`);
  }

  if (filters.remote) {
    conditions.push('location LIKE ?');
    params.push(`%${filters.remote}%`);
  }

  if (filters.job_type) {
    const jobTypeTerm = `%${filters.job_type}%`;
    conditions.push('(description LIKE ? OR title LIKE ?)');
    params.push(jobTypeTerm, jobTypeTerm);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  return { whereClause, params };
}

export const JobModel = {
  createTable: async () => {
    await execute(`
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
      )
    `);
    await execute(`CREATE INDEX IF NOT EXISTS idx_jobs_verification_status ON jobs(verification_status)`);
    await execute(`CREATE INDEX IF NOT EXISTS idx_jobs_publish_date ON jobs(publish_date)`);
    await execute(`CREATE INDEX IF NOT EXISTS idx_jobs_company ON jobs(company)`);
    await execute(`CREATE INDEX IF NOT EXISTS idx_jobs_source ON jobs(source)`);
  },

  findAllPublished: async (limit = 50, offset = 0): Promise<Job[]> => {
    const stmt = prepare(`
      SELECT * FROM jobs
      WHERE verification_status = 'verified' AND publish_date IS NOT NULL
      ORDER BY publish_date DESC
      LIMIT ? OFFSET ?
    `);
    const rows = await stmt.all(limit, offset) as Record<string, unknown>[];
    return rows.map(rowToJob);
  },

  findPublishedFiltered: async (filters: JobFilters): Promise<PaginatedJobsResult> => {
    const { limit = 50, offset = 0, q, category, remote, job_type } = filters;

    const { whereClause, params } = buildWhereClause(
      { q, category, remote, job_type },
      ["verification_status = 'verified'", 'publish_date IS NOT NULL']
    );

    params.push(limit, offset);

    const jobsStmt = prepare(`
      SELECT * FROM jobs
      ${whereClause}
      ORDER BY publish_date DESC
      LIMIT ? OFFSET ?
    `);

    const countStmt = prepare(`
      SELECT COUNT(*) as count FROM jobs
      ${whereClause}
    `);

    const [jobs, countResult] = await Promise.all([
      jobsStmt.all(...params),
      countStmt.get(...params.slice(0, -2)),
    ]);

    return {
      jobs: (jobs as Record<string, unknown>[]).map(rowToJob),
      total: (countResult?.count as number) || 0,
      limit,
      offset,
    };
  },

  countPublished: async (): Promise<number> => {
    const stmt = prepare(`
      SELECT COUNT(*) as count FROM jobs
      WHERE verification_status = 'verified' AND publish_date IS NOT NULL
    `);
    const result = await stmt.get();
    return (result?.count as number) || 0;
  },

  findById: async (id: number): Promise<Job | null> => {
    const stmt = prepare('SELECT * FROM jobs WHERE id = ?');
    const row = await stmt.get(id) as Record<string, unknown> | null;
    return row ? rowToJob(row) : null;
  },

  findByApplicationUrl: async (applicationUrl: string): Promise<Job | null> => {
    const stmt = prepare('SELECT * FROM jobs WHERE application_url = ?');
    const row = await stmt.get(applicationUrl) as Record<string, unknown> | null;
    return row ? rowToJob(row) : null;
  },

  findUnverified: async (): Promise<Job[]> => {
    const stmt = prepare(`
      SELECT * FROM jobs
      WHERE verification_status = 'unverified'
      ORDER BY created_at DESC
    `);
    const rows = await stmt.all() as Record<string, unknown>[];
    return rows.map(rowToJob);
  },

  findUnverifiedPaginated: async (filters: JobFilters): Promise<PaginatedJobsResult> => {
    const { limit = 50, offset = 0, search, source, region } = filters;

    const { whereClause, params } = buildWhereClause(
      { search, source, region },
      ["verification_status = 'unverified'"]
    );

    params.push(limit, offset);

    const jobsStmt = prepare(`
      SELECT * FROM jobs
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT ? OFFSET ?
    `);

    const countStmt = prepare(`
      SELECT COUNT(*) as count FROM jobs
      ${whereClause}
    `);

    const [jobs, countResult] = await Promise.all([
      jobsStmt.all(...params),
      countStmt.get(...params.slice(0, -2)),
    ]);

    return {
      jobs: (jobs as Record<string, unknown>[]).map(rowToJob),
      total: (countResult?.count as number) || 0,
      limit,
      offset,
    };
  },

  getUnverifiedSources: async (): Promise<{ source: string }[]> => {
    const stmt = prepare(`
      SELECT DISTINCT source FROM jobs
      WHERE verification_status = 'unverified'
      ORDER BY source
    `);
    return (await stmt.all()) as { source: string }[];
  },

  findRejectedPaginated: async (filters: JobFilters): Promise<PaginatedJobsResult> => {
    const { limit = 50, offset = 0, search, source, region } = filters;

    const { whereClause, params } = buildWhereClause(
      { search, source, region },
      ["verification_status = 'rejected'"]
    );

    params.push(limit, offset);

    const jobsStmt = prepare(`
      SELECT * FROM jobs
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT ? OFFSET ?
    `);

    const countStmt = prepare(`
      SELECT COUNT(*) as count FROM jobs
      ${whereClause}
    `);

    const [jobs, countResult] = await Promise.all([
      jobsStmt.all(...params),
      countStmt.get(...params.slice(0, -2)),
    ]);

    return {
      jobs: (jobs as Record<string, unknown>[]).map(rowToJob),
      total: (countResult?.count as number) || 0,
      limit,
      offset,
    };
  },

  getRejectedSources: async (): Promise<{ source: string }[]> => {
    const stmt = prepare(`
      SELECT DISTINCT source FROM jobs
      WHERE verification_status = 'rejected'
      ORDER BY source
    `);
    return (await stmt.all()) as { source: string }[];
  },

  countRejected: async (): Promise<number> => {
    const stmt = prepare(`
      SELECT COUNT(*) as count FROM jobs
      WHERE verification_status = 'rejected'
    `);
    const result = await stmt.get();
    return (result?.count as number) || 0;
  },

  findPublishedPaginated: async (filters: JobFilters): Promise<PaginatedJobsResult> => {
    const { limit = 50, offset = 0, search, source, region } = filters;

    const { whereClause, params } = buildWhereClause(
      { search, source, region },
      ["verification_status = 'verified'", 'publish_date IS NOT NULL']
    );

    params.push(limit, offset);

    const jobsStmt = prepare(`
      SELECT * FROM jobs
      ${whereClause}
      ORDER BY publish_date DESC
      LIMIT ? OFFSET ?
    `);

    const countStmt = prepare(`
      SELECT COUNT(*) as count FROM jobs
      ${whereClause}
    `);

    const [jobs, countResult] = await Promise.all([
      jobsStmt.all(...params),
      countStmt.get(...params.slice(0, -2)),
    ]);

    return {
      jobs: (jobs as Record<string, unknown>[]).map(rowToJob),
      total: (countResult?.count as number) || 0,
      limit,
      offset,
    };
  },

  getPublishedSources: async (): Promise<{ source: string }[]> => {
    const stmt = prepare(`
      SELECT DISTINCT source FROM jobs
      WHERE verification_status = 'verified' AND publish_date IS NOT NULL
      ORDER BY source
    `);
    return (await stmt.all()) as { source: string }[];
  },

  bulkPublish: async (ids: number[]): Promise<{ updated: number }> => {
    if (!ids.length) return { updated: 0 };
    const placeholders = ids.map(() => '?').join(',');
    const stmt = prepare(`
      UPDATE jobs
      SET verification_status = 'verified', publish_date = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
      WHERE id IN (${placeholders}) AND verification_status = 'unverified'
    `);
    const result = await stmt.run(...ids);
    return { updated: result.changes };
  },

  bulkDelete: async (ids: number[]): Promise<{ deleted: number }> => {
    if (!ids.length) return { deleted: 0 };
    const placeholders = ids.map(() => '?').join(',');
    const stmt = prepare(`DELETE FROM jobs WHERE id IN (${placeholders})`);
    const result = await stmt.run(...ids);
    return { deleted: result.changes };
  },

  bulkReject: async (ids: number[]): Promise<{ rejected: number }> => {
    if (!ids.length) return { rejected: 0 };
    const placeholders = ids.map(() => '?').join(',');
    const stmt = prepare(`
      UPDATE jobs
      SET verification_status = 'rejected', updated_at = CURRENT_TIMESTAMP
      WHERE id IN (${placeholders}) AND verification_status = 'unverified'
    `);
    const result = await stmt.run(...ids);
    return { rejected: result.changes };
  },

  create: async (job: Omit<Job, 'id' | 'created_at' | 'updated_at' | 'verification_status' | 'publish_date' | 'merged_from'>): Promise<Job> => {
    const stmt = prepare(`
      INSERT INTO jobs (title, company, location, description, application_url, source, source_url, verification_status)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'unverified')
    `);
    const result = await stmt.run(
      job.title,
      job.company,
      job.location,
      job.description,
      job.application_url,
      job.source,
      job.source_url
    );
    return JobModel.findById(result.lastInsertRowid) as Promise<Job>;
  },

  update: async (id: number, updates: Partial<Job>): Promise<Job | null> => {
    const fields: string[] = [];
    const values: unknown[] = [];
    const allowed = ['title', 'company', 'location', 'description', 'application_url', 'source', 'source_url', 'verification_status', 'publish_date'];

    for (const [key, value] of Object.entries(updates)) {
      if (allowed.includes(key)) {
        fields.push(`${key} = ?`);
        values.push(value);
      }
    }

    if (fields.length === 0) return null;

    fields.push('updated_at = CURRENT_TIMESTAMP');
    values.push(id);

    const stmt = prepare(`UPDATE jobs SET ${fields.join(', ')} WHERE id = ?`);
    await stmt.run(...values);
    return JobModel.findById(id);
  },

  setPublishDate: async (id: number): Promise<{ changes: number }> => {
    const stmt = prepare(`
      UPDATE jobs SET verification_status = 'verified', publish_date = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);
    return stmt.run(id);
  },

  setRejected: async (id: number): Promise<{ changes: number }> => {
    const stmt = prepare(`
      UPDATE jobs SET verification_status = 'rejected', updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);
    return stmt.run(id);
  },

  unpublish: async (id: number): Promise<{ changes: number }> => {
    const stmt = prepare(`
      UPDATE jobs SET verification_status = 'unverified', publish_date = NULL, updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND verification_status = 'verified'
    `);
    return stmt.run(id);
  },

  bulkUnpublish: async (ids: number[]): Promise<{ unpublished: number }> => {
    if (!ids.length) return { unpublished: 0 };
    const placeholders = ids.map(() => '?').join(',');
    const stmt = prepare(`
      UPDATE jobs
      SET verification_status = 'unverified', publish_date = NULL, updated_at = CURRENT_TIMESTAMP
      WHERE id IN (${placeholders}) AND verification_status = 'verified'
    `);
    const result = await stmt.run(...ids);
    return { unpublished: result.changes };
  },

  mergeDuplicate: async (survivingId: number, duplicateId: number): Promise<{ changes: number }> => {
    const stmt = prepare(`UPDATE jobs SET merged_from = ? WHERE id = ?`);
    return stmt.run(survivingId, duplicateId);
  },

  delete: async (id: number): Promise<{ changes: number }> => {
    const stmt = prepare('DELETE FROM jobs WHERE id = ?');
    return stmt.run(id);
  },
};

export default JobModel;