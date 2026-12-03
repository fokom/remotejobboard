#!/usr/bin/env npx tsx
import 'dotenv/config';

function libsqlToHttpUrl(url: string): string {
  return url.replace(/^libsql:\/\//, 'https://');
}

async function main() {
  const url = process.env.TURSO_DATABASE_URL!;
  const authToken = process.env.TURSO_AUTH_TOKEN!;
  const httpUrl = libsqlToHttpUrl(url);

  const response = await fetch(`${httpUrl}/v2/pipeline`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${authToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      requests: [{ type: 'execute', stmt: { sql: 'SELECT * FROM admins WHERE email = ?', args: [{ type: 'text', value: 'fokovaldes1@gmail.com' }] } }],
    }),
  });

  const result = await response.json();
  console.log(JSON.stringify(result, null, 2));
}

main().catch(console.error);