import { prepare, execute } from '../db';

export interface Company {
  id: number;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface PaginatedCompaniesResult {
  companies: Company[];
  total: number;
  limit: number;
  offset: number;
}

function rowToCompany(row: Record<string, unknown>): Company {
  return {
    id: row.id as number,
    name: row.name as string,
    description: row.description as string | null,
    created_at: row.created_at as string,
    updated_at: row.updated_at as string,
  };
}

export const CompanyModel = {
  createTable: async () => {
    await execute(`
      CREATE TABLE IF NOT EXISTS companies (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE,
        description TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
    await execute(`CREATE INDEX IF NOT EXISTS idx_companies_name ON companies(name)`);
  },

  findByName: async (name: string): Promise<Company | null> => {
    const stmt = prepare('SELECT * FROM companies WHERE name = ?');
    const row = await stmt.get(name) as Record<string, unknown> | null;
    return row ? rowToCompany(row) : null;
  },

  findById: async (id: number): Promise<Company | null> => {
    const stmt = prepare('SELECT * FROM companies WHERE id = ?');
    const row = await stmt.get(id) as Record<string, unknown> | null;
    return row ? rowToCompany(row) : null;
  },

  findAll: async (filters: { limit?: number; offset?: number; search?: string } = {}): Promise<PaginatedCompaniesResult> => {
    const { limit = 50, offset = 0, search = '' } = filters;

    const conditions: string[] = [];
    const params: unknown[] = [];

    if (search) {
      conditions.push('(name LIKE ? OR description LIKE ?)');
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    params.push(limit, offset);

    const companiesStmt = prepare(`
      SELECT * FROM companies
      ${whereClause}
      ORDER BY name ASC
      LIMIT ? OFFSET ?
    `);

    const countStmt = prepare(`
      SELECT COUNT(*) as count FROM companies
      ${whereClause}
    `);

    const [companies, countResult] = await Promise.all([
      companiesStmt.all(...params),
      countStmt.get(...params.slice(0, -2)),
    ]);

    return {
      companies: (companies as Record<string, unknown>[]).map(rowToCompany),
      total: (countResult?.count as number) || 0,
      limit,
      offset,
    };
  },

  createOrUpdate: async (name: string, description: string = ''): Promise<{ id: number; created?: boolean; updated?: boolean }> => {
    const existing = await CompanyModel.findByName(name);

    if (existing) {
      if (description && description !== existing.description) {
        const stmt = prepare(`
          UPDATE companies
          SET description = ?, updated_at = CURRENT_TIMESTAMP
          WHERE id = ?
        `);
        await stmt.run(description, existing.id);
        return { id: existing.id, updated: true };
      }
      return { id: existing.id };
    }

    const stmt = prepare(`
      INSERT INTO companies (name, description)
      VALUES (?, ?)
    `);
    const result = await stmt.run(name, description);
    return { id: result.lastInsertRowid, created: true };
  },

  count: async (): Promise<number> => {
    const stmt = prepare('SELECT COUNT(*) as count FROM companies');
    const result = await stmt.get();
    return (result?.count as number) || 0;
  },

  updateDescription: async (name: string, description: string): Promise<boolean> => {
    const stmt = prepare(`
      UPDATE companies
      SET description = ?, updated_at = CURRENT_TIMESTAMP
      WHERE name = ?
    `);
    const result = await stmt.run(description, name);
    return result.changes > 0;
  },
};

export default CompanyModel;