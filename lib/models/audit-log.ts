import { prepare, execute } from '../db';

export interface AuditLog {
  id: number;
  admin_id: number;
  admin_email?: string;
  action: string;
  target_type: string;
  target_id: number;
  details: string | null;
  created_at: string;
}

export interface PaginatedAuditResult {
  logs: AuditLog[];
  total: number;
  limit: number;
  offset: number;
}

function rowToAuditLog(row: Record<string, unknown>): AuditLog {
  return {
    id: row.id as number,
    admin_id: row.admin_id as number,
    admin_email: row.admin_email as string | undefined,
    action: row.action as string,
    target_type: row.target_type as string,
    target_id: row.target_id as number,
    details: row.details as string | null,
    created_at: row.created_at as string,
  };
}

export const AuditLogModel = {
  createTable: async () => {
    await execute(`
      CREATE TABLE IF NOT EXISTS audit_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        admin_id INTEGER NOT NULL,
        action TEXT NOT NULL,
        target_type TEXT NOT NULL,
        target_id INTEGER NOT NULL,
        details TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (admin_id) REFERENCES admins(id)
      )
    `);
    await execute(`CREATE INDEX IF NOT EXISTS idx_audit_logs_admin_id ON audit_logs(admin_id)`);
    await execute(`CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at)`);
  },

  create: async (log: {
    adminId: number;
    action: string;
    targetType: string;
    targetId: number;
    details?: string;
  }): Promise<AuditLog> => {
    const stmt = prepare(`
      INSERT INTO audit_logs (admin_id, action, target_type, target_id, details)
      VALUES (?, ?, ?, ?, ?)
    `);
    const result = await stmt.run(
      log.adminId,
      log.action,
      log.targetType,
      log.targetId,
      log.details || null
    );
    return AuditLogModel.findById(result.lastInsertRowid) as Promise<AuditLog>;
  },

  findById: async (id: number): Promise<AuditLog | null> => {
    const stmt = prepare(`
      SELECT al.*, a.email as admin_email
      FROM audit_logs al
      LEFT JOIN admins a ON al.admin_id = a.id
      WHERE al.id = ?
    `);
    const row = await stmt.get(id) as Record<string, unknown> | null;
    return row ? rowToAuditLog(row) : null;
  },

  findAll: async (filters: { limit?: number; offset?: number } = {}): Promise<PaginatedAuditResult> => {
    const { limit = 50, offset = 0 } = filters;

    const stmt = prepare(`
      SELECT al.*, a.email as admin_email
      FROM audit_logs al
      LEFT JOIN admins a ON al.admin_id = a.id
      ORDER BY al.created_at DESC
      LIMIT ? OFFSET ?
    `);

    const countStmt = prepare('SELECT COUNT(*) as count FROM audit_logs');

    const [logs, countResult] = await Promise.all([
      stmt.all(limit, offset),
      countStmt.get(),
    ]);

    return {
      logs: (logs as Record<string, unknown>[]).map(rowToAuditLog),
      total: (countResult?.count as number) || 0,
      limit,
      offset,
    };
  },
};

export default AuditLogModel;