import { querySql, executeSql, getDbConfig } from '../db-http';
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
  findByEmail: async (email: string): Promise<Admin | null> => {
    const { url, authToken } = getDbConfig();
    const rows = await querySql(url, authToken, 'SELECT * FROM admins WHERE email = ?', [email]);
    return rows.length > 0 ? rowToAdmin(rows[0] as Record<string, unknown>) : null;
  },

  findById: async (id: number): Promise<Admin | null> => {
    const { url, authToken } = getDbConfig();
    const rows = await querySql(url, authToken, 'SELECT * FROM admins WHERE id = ?', [id]);
    return rows.length > 0 ? rowToAdmin(rows[0] as Record<string, unknown>) : null;
  },

  create: async (email: string, password: string): Promise<Admin | null> => {
    const { url, authToken } = getDbConfig();
    const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS || '10', 10);
    const passwordHash = await bcrypt.hash(password, saltRounds);

    await executeSql(url, authToken, 'INSERT INTO admins (email, password_hash) VALUES (?, ?)', [email, passwordHash]);
    const rows = await querySql(url, authToken, 'SELECT * FROM admins WHERE email = ?', [email]);
    return rows.length > 0 ? rowToAdmin(rows[0] as Record<string, unknown>) : null;
  },

  verifyPassword: async (admin: Admin, password: string): Promise<boolean> => {
    return bcrypt.compare(password, admin.password_hash);
  },

  updateLastLogin: async (id: number): Promise<{ changes: number }> => {
    const { url, authToken } = getDbConfig();
    await executeSql(url, authToken, 'UPDATE admins SET last_login_at = CURRENT_TIMESTAMP WHERE id = ?', [id]);
    return { changes: 1 };
  },
};

export default AdminModel;