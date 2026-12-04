import { NextRequest, NextResponse } from 'next/server';
import { JobSourceModel } from '@/lib/models/job-source';
import { JobModel } from '@/lib/models/job';
import { AuditLogModel } from '@/lib/models/audit-log';
import { adminAuthMiddleware } from '@/app/api/admin/_middleware';

const fetchersSrc = process.cwd() + '/fetchers/src';

interface JobSource {
  id: number;
  name: string;
  url: string;
  fetch_method: string | null;
  fetch_config: string | null;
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
  const { spawnSync } = await import('child_process');
  const path = await import('path');
  
  // Fix: fetch_config from DB is already a JSON string, don't double-encode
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
    cwd: path.join(fetchersSrc, 'scrapers'),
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

export async function GET(request: NextRequest) {
  const auth = await adminAuthMiddleware(request);
  if (auth instanceof NextResponse) return auth;

  try {
    const searchParams = request.nextUrl.searchParams;
    const action = searchParams.get('action');

    // Audit log
    if (action === 'audit') {
      const limit = Math.min(parseInt(searchParams.get('limit') || '50', 10), 100);
      const offset = parseInt(searchParams.get('offset') || '0', 10);
      const result = await AuditLogModel.findAll({ limit, offset });
      return NextResponse.json({ entries: result.logs });
    }

    // Job sources
    const sources = await JobSourceModel.findAll();
    return NextResponse.json({ sources });
  } catch (error) {
    console.error('GET /api/admin/sources error:', error);
    const msg = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: 'Database error', detail: msg }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await adminAuthMiddleware(request);
  if (auth instanceof NextResponse) return auth;

  const body = await request.json();
  const { action, name, url, source_type, scraping_permitted, fetch_method, fetch_config } = body;

  // Trigger fetch via GitHub Actions (for scheduled runs)
  if (action === 'fetch') {
    try {
      const ghToken = process.env.GITHUB_TOKEN;
      const ghRepo = process.env.GITHUB_REPOSITORY;

      if (!ghToken || !ghRepo) {
        return NextResponse.json(
          { error: 'GitHub integration not configured' },
          { status: 500 }
        );
      }

      const response = await fetch(
        `https://api.github.com/repos/${ghRepo}/dispatches`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${ghToken}`,
            Accept: 'application/vnd.github.v3+json',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            event_type: 'fetch-jobs',
            client_payload: {
              triggered_by: auth.admin.email,
              timestamp: new Date().toISOString(),
            },
          }),
        }
      );

      if (!response.ok) {
        const error = await response.json();
        console.error('GitHub dispatch failed:', error);
        return NextResponse.json(
          { error: 'Failed to trigger fetch' },
          { status: 500 }
        );
      }

      await AuditLogModel.create({
        adminId: auth.admin.adminId,
        action: 'trigger_fetch',
        targetType: 'job_source',
        targetId: 0,
        details: `Triggered manual job fetch`,
      });

      return NextResponse.json({ triggered: true });
    } catch (error) {
      console.error('Fetch trigger error:', error);
      return NextResponse.json({ error: 'Failed to trigger fetch' }, { status: 500 });
    }
  }

  // Run fetchers directly (called by GitHub Actions workflow)
  if (action === 'fetch-run') {
    try {
      const sources = await JobSourceModel.findAll();
      const enabledSources = sources.filter(s => s.scraping_permitted);

      let totalJobsFound = 0;
      let totalJobsSaved = 0;
      const results: Array<{ source: string; jobs_found?: number; jobs_saved?: number; error?: string }> = [];

      for (const source of enabledSources) {
        const fetchResult = await runFetcher(source);
        
        if (fetchResult.error) {
          results.push({ source: source.name, error: fetchResult.error });
          continue;
        }

        totalJobsFound += fetchResult.jobs_found;

        // Save jobs to database
        let saved = 0;
        for (const job of fetchResult.jobs) {
          const existing = await JobModel.findByApplicationUrl(job.application_url);
          if (!existing) {
            await JobModel.create({
              title: job.title,
              company: job.company,
              location: job.location || 'Remote',
              description: job.description || '',
              application_url: job.application_url,
              source: job.source || source.name,
              source_url: job.source_url || source.url,
            });
            saved++;
          }
        }
        totalJobsSaved += saved;
        results.push({ source: source.name, jobs_found: fetchResult.jobs_found, jobs_saved: saved });
      }

      await AuditLogModel.create({
        adminId: auth.admin.adminId,
        action: 'fetch_jobs',
        targetType: 'job_source',
        targetId: 0,
        details: `Fetched from ${enabledSources.length} sources: ${totalJobsFound} found, ${totalJobsSaved} saved`,
      });

      return NextResponse.json({
        sources_processed: enabledSources.length,
        total_jobs_found: totalJobsFound,
        total_jobs_saved: totalJobsSaved,
        results,
      });
    } catch (error) {
      console.error('Fetch error:', error);
      return NextResponse.json({ error: 'Fetch failed' }, { status: 500 });
    }
  }

  // Create new source
  if (!name || !url || !source_type) {
    return NextResponse.json({ error: 'Name, URL, and source type required' }, { status: 400 });
  }

  const existing = await JobSourceModel.findByName(name);
  if (existing) {
    return NextResponse.json({ error: 'Source already exists' }, { status: 400 });
  }

  try {
    const source = await JobSourceModel.create({
      name,
      url,
      source_type,
      scraping_permitted,
      fetch_method,
      fetch_config,
    });

    await AuditLogModel.create({
      adminId: auth.admin.adminId,
      action: 'create',
      targetType: 'job_source',
      targetId: source.id,
      details: `Created job source: ${name}`,
    });

    return NextResponse.json(source);
  } catch (error) {
    console.error('Create source error:', error);
    const msg = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: 'Failed to create source', detail: msg }, { status: 500 });
  }
}