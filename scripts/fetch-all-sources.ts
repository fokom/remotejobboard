#!/usr/bin/env npx tsx
/**
 * Fetch jobs from all enabled sources directly in GitHub Actions.
 * Runs fetchers via Python subprocess and saves to Turso via HTTP API.
 */

import 'dotenv/config';
import { spawnSync } from 'child_process';
import { join } from 'path';
import { executeSql, querySql, getDbConfig } from '../lib/db-http';

interface JobSource {
  id: number;
  name: string;
  url: string;
  fetch_method: string | null;
  fetch_config: string | null;
  scraping_permitted: boolean;
}

interface FetchResult {
  jobs_found: number;
  jobs: Array<{
    title: string;
    company: string;
    location: string;
    description: string;
    application_url: string;
    source?: string;
    source_url?: string;
  }>;
  error?: string;
}

async function runFetcher(source: JobSource): Promise<FetchResult> {
  const fetchersSrc = join(process.cwd(), 'fetchers', 'src');
  
  let fetchConfig = '{}';
  if (source.fetch_config) {
    try {
      const parsed = typeof source.fetch_config === 'string' ? JSON.parse(source.fetch_config) : source.fetch_config;
      fetchConfig = JSON.stringify(parsed);
    } catch {
      fetchConfig = '{}';
    }
  }

  const result = spawnSync('python', [
    'run_fetch.py',
    source.name,
    source.url,
    source.fetch_method || 'scraper',
    fetchConfig
  ], {
    cwd: join(fetchersSrc, 'scrapers'),
    encoding: 'utf-8',
    timeout: 120000,
    env: { ...process.env, PYTHONPATH: fetchersSrc }
  });

  if (result.error) {
    return { jobs_found: 0, jobs: [], error: result.error.message };
  }

  try {
    const output = result.stdout.trim();
    const lastLine = output.split('\n').pop() || '{}';
    return JSON.parse(lastLine);
  } catch {
    return { jobs_found: 0, jobs: [], error: 'Failed to parse fetcher output' };
  }
}

async function main() {
  const { url, authToken } = getDbConfig();
  
  console.log('Fetching all enabled job sources...');
  
  // Get all enabled sources
  const sources = await querySql(url, authToken, `
    SELECT * FROM job_sources 
    WHERE scraping_permitted = 'true'
    ORDER BY name
  `) as unknown as JobSource[];

  if (sources.length === 0) {
    console.log('No enabled sources found');
    return;
  }

  console.log(`Found ${sources.length} enabled sources`);
  
  let totalJobsFound = 0;
  let totalJobsSaved = 0;

  for (const source of sources) {
    console.log(`\nFetching from: ${source.name}`);
    
    const fetchResult = await runFetcher(source);
    
    if (fetchResult.error) {
      console.error(`  Error: ${fetchResult.error}`);
      continue;
    }

    console.log(`  Found ${fetchResult.jobs_found} jobs`);
    totalJobsFound += fetchResult.jobs_found;

    // Save jobs to database
    let saved = 0;
    for (const job of fetchResult.jobs) {
      // Check if job already exists
      const existing = await querySql(url, authToken, 
        'SELECT id FROM jobs WHERE application_url = ?', 
        [job.application_url]
      );

      if (existing.length === 0) {
        await executeSql(url, authToken, `
          INSERT INTO jobs (title, company, location, description, application_url, source, source_url, verification_status)
          VALUES (?, ?, ?, ?, ?, ?, ?, 'unverified')
        `, [
          job.title,
          job.company,
          job.location || 'Remote',
          job.description || '',
          job.application_url,
          job.source || source.name,
          job.source_url || source.url
        ]);
        saved++;
      }
    }
    
    console.log(`  Saved ${saved} new jobs`);
    totalJobsSaved += saved;
    
    // Update last_fetched_at
    await executeSql(url, authToken, 
      'UPDATE job_sources SET last_fetched_at = CURRENT_TIMESTAMP WHERE id = ?', 
      [source.id]
    );
  }

  console.log(`\n=== Summary ===`);
  console.log(`Sources processed: ${sources.length}`);
  console.log(`Total jobs found: ${totalJobsFound}`);
  console.log(`Total jobs saved: ${totalJobsSaved}`);
  console.log(`Total duplicates skipped: ${totalJobsFound - totalJobsSaved}`);
}

main().catch(err => {
  console.error('Fetch failed:', err);
  process.exit(1);
});