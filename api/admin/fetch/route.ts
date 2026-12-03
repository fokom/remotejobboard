import { NextRequest, NextResponse } from 'next/server';
import { adminAuthMiddleware } from '@/api/admin/_middleware';
import { JobSourceModel } from '@/lib/models/job-source';
import { JobModel } from '@/lib/models/job';
import { CompanyModel } from '@/lib/models/company';
import { AuditLogModel } from '@/lib/models/audit-log';

const fetchersSrc = process.cwd() + '/fetchers/src';

async function runFetcher(source: any): Promise<{ jobs_found: number; jobs: any[]; error?: string }> {
  const { spawnSync } = await import('child_process');
  const path = await import('path');
  
  const fetchConfig = source.fetch_config ? JSON.stringify(source.fetch_config) : '{}';
  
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

export async function POST(request: NextRequest) {
  const auth = await adminAuthMiddleware(request);
  if (auth instanceof NextResponse) return auth;

  try {
    const sources = await JobSourceModel.findAll();
    const enabledSources = sources.filter(s => s.scraping_permitted);

    let totalJobsFound = 0;
    let totalJobsSaved = 0;
    const results: any[] = [];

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