#!/usr/bin/env npx tsx
/** Direct Turso HTTP API admin seeding - bypasses @libsql/client migration system */

import 'dotenv/config';
import { randomBytes } from 'crypto';

async function hashPassword(password: string, saltRounds = 10): Promise<string> {
  const bcrypt = await import('bcrypt');
  return bcrypt.hash(password, saltRounds);
}

function libsqlToHttpUrl(url: string): string {
  return url.replace(/^libsql:\/\//, 'https://');
}

function toTursoValue(val: any): any {
  if (val === null || val === undefined) {
    return { type: 'null' };
  }
  if (typeof val === 'number') {
    if (Number.isInteger(val)) {
      return { type: 'integer', value: String(val) };
    }
    return { type: 'real', value: String(val) };
  }
  if (typeof val === 'string') {
    return { type: 'text', value: val };
  }
  if (Buffer.isBuffer(val)) {
    return { type: 'blob', value: val.toString('base64') };
  }
  return { type: 'text', value: String(val) };
}

async function executeSql(url: string, authToken: string, sql: string, args: any[] = []) {
  const httpUrl = libsqlToHttpUrl(url);
  const response = await fetch(`${httpUrl}/v2/pipeline`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${authToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      requests: [{
        type: 'execute',
        stmt: {
          sql,
          args: args.map(toTursoValue),
        },
      }],
    }),
  });

  const result = await response.json();
  
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${JSON.stringify(result)}`);
  }

  const execResult = result.results[0];
  if (execResult.type === 'error') {
    throw new Error(`SQL error: ${execResult.error.message}`);
  }
  
  return execResult;
}

async function querySql(url: string, authToken: string, sql: string, args: any[] = []): Promise<any[]> {
  const httpUrl = libsqlToHttpUrl(url);
  const response = await fetch(`${httpUrl}/v2/pipeline`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${authToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      requests: [{
        type: 'execute',
        stmt: {
          sql,
          args: args.map(toTursoValue),
        },
      }],
    }),
  });

  const result = await response.json();
  
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${JSON.stringify(result)}`);
  }

  const execResult = result.results[0];
  if (execResult.type === 'error') {
    throw new Error(`SQL error: ${execResult.error.message}`);
  }
  
  // Parse rows from response
  const rows = execResult.response?.result?.rows || [];
  return rows.map((row: any) => {
    const obj: Record<string, any> = {};
    const cols = execResult.response?.result?.cols || [];
    cols.forEach((col: string, i: number) => {
      const cell = row[i];
      if (cell && cell.type === 'text') obj[col] = cell.value;
      else if (cell && cell.type === 'integer') obj[col] = parseInt(cell.value, 10);
      else if (cell && cell.type === 'real') obj[col] = parseFloat(cell.value);
      else if (cell && cell.type === 'blob') obj[col] = Buffer.from(cell.value, 'base64');
      else obj[col] = null;
    });
    return obj;
  });
}

async function main() {
  const url = process.env.TURSO_DATABASE_URL;
  const authToken = process.env.TURSO_AUTH_TOKEN;
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'securepassword';
  const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS || '10', 10);

  if (!url || !authToken) {
    console.error('TURSO_DATABASE_URL and TURSO_AUTH_TOKEN must be set');
    process.exit(1);
  }

  console.log('Seeding default admin...');

  // Check if admin exists
  const existing = await querySql(url, authToken, 'SELECT id FROM admins WHERE email = ?', [adminEmail]);
  
  if (existing.length > 0) {
    console.log('Admin already exists');
    return;
  }

  const passwordHash = await hashPassword(adminPassword, saltRounds);

  await executeSql(url, authToken, 'INSERT INTO admins (email, password_hash) VALUES (?, ?)', [adminEmail, passwordHash]);

  console.log('Default admin created successfully!');
}

main().catch(error => {
  console.error('Admin seeding failed:', error);
  process.exit(1);
});