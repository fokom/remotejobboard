#!/usr/bin/env npx tsx
import 'dotenv/config';

function libsqlToHttpUrl(url: string): string {
  return url.replace(/^libsql:\/\//, 'https://');
}

function toTursoValue(val: any): any {
  if (val === null || val === undefined) return { type: 'null' };
  if (typeof val === 'number') {
    if (Number.isInteger(val)) return { type: 'integer', value: String(val) };
    return { type: 'real', value: String(val) };
  }
  if (typeof val === 'string') return { type: 'text', value: val };
  if (Buffer.isBuffer(val)) return { type: 'blob', value: val.toString('base64') };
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
      requests: [{ type: 'execute', stmt: { sql, args: args.map(toTursoValue) } }],
    }),
  });

  const result = await response.json();
  if (!response.ok) throw new Error(`HTTP ${response.status}: ${JSON.stringify(result)}`);
  const execResult = result.results[0];
  if (execResult.type === 'error') throw new Error(`SQL error: ${execResult.error.message}`);
  return execResult;
}

async function main() {
  const url = process.env.TURSO_DATABASE_URL!;
  const authToken = process.env.TURSO_AUTH_TOKEN!;
  const newHash = '$2b$10$5kl/6ITwgaD5ejdy7YyUh.ezRiZ6uvDqQNbN7Fcr6Aq5OQs5gu0ye';

  await executeSql(url, authToken, 'UPDATE admins SET password_hash = ? WHERE email = ?', [newHash, 'fokovaldes1@gmail.com']);
  console.log('Password updated successfully');
}

main().catch(console.error);