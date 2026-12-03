import { prepare, execute } from '../db';
import bcrypt from 'bcrypt';

export interface Admin {
  id: number;
  email: string;
  password_hash: string;
  created_at: string;
  last_login_at: string | null;
}

function rowToAdmin(row: Record<string, unknown>): Admin {
  return {
    id: row.id as number,
    email: row.email as string,
    password_hash: row.password_hash as string,
    created_at: row.created_at as string,
    last_login_at: row.last_login_at as string | null,
  };
}

export const AdminModel = {
  createTable: async () => {
    await execute(`
      CREATE TABLE IF NOT EXISTS admins (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        last_login_at DATETIME
      )
    `);
  },

  findByEmail: async (email: string): Promise<Admin | null> => {
    const stmt = prepare('SELECT * FROM admins WHERE email = ?');
    const row = await stmt.get(email) as Record<string, unknown> | null;
    return row ? rowToAdmin(row) : null;
  },

  findById: async (id: number): Promise<Admin | null> => {
    const stmt = prepare('SELECT * FROM admins WHERE id = ?');
    const row = await stmt.get(id) as Record<string, unknown> | null;
    return row ? rowToAdmin(row) : null;
  },

  create: async (email: string, password: string): Promise<Admin> => {
    const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS || '10', 10);
    const passwordHash = await bcrypt.hash(password, saltRounds);

    const stmt = prepare(`
      INSERT INTO admins (email, password_hash)
      VALUES (?, ?)
    `);
    const result = await stmt.run(email, passwordHash);
    return AdminModel.findById(result.lastInsertRowid) as Promise<Admin>;
  },

  verifyPassword: async (admin: Admin, password: string): Promise<boolean> => {
    return bcrypt.compare(password, admin.password_hash);
  },

  updateLastLogin: async (id: number): Promise<{ changes: number }> => {
    const stmt = prepare(`
      UPDATE admins SET last_login_at = CURRENT_TIMESTAMP WHERE id = ?
    `);
    return stmt.run(id);
  },
};

export default AdminModel;