#!/usr/bin/env npx tsx
/** Direct Turso HTTP API admin seeding - bypasses @libsql/client migration system */

import { randomBytes } from 'crypto';

async function hashPassword(password: string, saltRounds = 10): Promise<string> {
  // Use bcrypt via dynamic import
  const bcrypt = await import('bcrypt');
  return bcrypt.hash(password, saltRounds);
}

function libsqlToHttpUrl(url: string): string {
  return url.replace(/^libsql:\/\//, 'https://');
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
      requests: [{ type: 'execute', stmt: { sql, args } }],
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
      requests: [{ type: 'execute', stmt: { sql, args } }],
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
  
  return execResult.response?.result?.rows || [];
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