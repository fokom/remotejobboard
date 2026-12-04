#!/usr/bin/env npx tsx
import 'dotenv/config';
import { querySql, getDbConfig } from '../lib/db-http';

async function main() {
  const { url, authToken } = getDbConfig();

  const sources = await querySql(url, authToken, 'SELECT * FROM job_sources') as any[];

  for (const s of sources) {
    console.log(`${s.name}: scraping_permitted=${s.scraping_permitted} (type: ${typeof s.scraping_permitted})`);
  }
}

main();