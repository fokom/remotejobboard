import 'dotenv/config';

export function libsqlToHttpUrl(url: string): string {
  return url.replace(/^libsql:\/\//, 'https://');
}

export function toTursoValue(val: unknown): Record<string, unknown> {
  if (val === null || val === undefined) return { type: 'null' };
  if (typeof val === 'number') {
    if (Number.isInteger(val)) return { type: 'integer', value: String(val) };
    return { type: 'real', value: String(val) };
  }
  if (typeof val === 'string') return { type: 'text', value: val };
  if (Buffer.isBuffer(val)) return { type: 'blob', value: val.toString('base64') };
  return { type: 'text', value: String(val) };
}

export async function executeSql(url: string, authToken: string, sql: string, args: unknown[] = []) {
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

export async function querySql(url: string, authToken: string, sql: string, args: unknown[] = []): Promise<Record<string, unknown>[]> {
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
  return rows.map((row: Record<string, unknown>[]) => {
    const obj: Record<string, unknown> = {};
    cols.forEach((col: { name: string }, i: number) => {
      const cell = row[i] as Record<string, unknown> | undefined;
      if (cell?.type === 'text') obj[col.name] = cell.value;
      else if (cell?.type === 'integer') obj[col.name] = parseInt(cell.value as string, 10);
      else if (cell?.type === 'real') obj[col.name] = parseFloat(cell.value as string);
      else if (cell?.type === 'blob') obj[col.name] = Buffer.from(cell.value as string, 'base64');
      else obj[col.name] = null;
    });
    return obj;
  });
}

export function getDbConfig() {
  const url = process.env.TURSO_DATABASE_URL;
  const authToken = process.env.TURSO_AUTH_TOKEN;
  if (!url || !authToken) throw new Error('TURSO_DATABASE_URL and TURSO_AUTH_TOKEN must be set');
  return { url, authToken };
}