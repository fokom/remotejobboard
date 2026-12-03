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

async function querySql(url: string, authToken: string, sql: string, args: any[] = []) {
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
  
  const rows = execResult.response?.result?.rows || [];
  const cols = execResult.response?.result?.cols || [];
  return rows.map((row: any) => {
    const obj: Record<string, any> = {};
    cols.forEach((col: string, i: number) => {
      const cell = row[i];
      if (cell?.type === 'text') obj[col] = cell.value;
      else if (cell?.type === 'integer') obj[col] = parseInt(cell.value, 10);
      else if (cell?.type === 'real') obj[col] = parseFloat(cell.value);
      else if (cell?.type === 'blob') obj[col] = Buffer.from(cell.value, 'base64');
      else obj[col] = null;
    });
    return obj;
  });
}

async function main() {
  const url = process.env.TURSO_DATABASE_URL!;
  const authToken = process.env.TURSO_AUTH_TOKEN!;

  const rows = await querySql(url, authToken, 'SELECT email, password_hash FROM admins WHERE email = ?', ['fokovaldes1@gmail.com']);
  console.log('Admin rows:', rows);

  if (rows.length > 0) {
    const bcrypt = await import('bcrypt');
    const valid = await bcrypt.compare('s3curep@sswOrd', rows[0].password_hash as string);
    console.log('Password valid:', valid);
  }
}

main().catch(console.error);