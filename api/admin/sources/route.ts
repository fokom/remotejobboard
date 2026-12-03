import { NextRequest, NextResponse } from 'next/server';
import { JobSourceModel } from '@/lib/models/job-source';
import { AuditLogModel } from '@/lib/models/audit-log';
import { adminAuthMiddleware } from '@/api/admin/_middleware';

export async function GET(request: NextRequest) {
  const auth = await adminAuthMiddleware(request);
  if (auth instanceof NextResponse) return auth;

  const searchParams = request.nextUrl.searchParams;
  const action = searchParams.get('action');

  // Audit log
  if (action === 'audit') {
    const limit = Math.min(parseInt(searchParams.get('limit') || '50', 10), 100);
    const offset = parseInt(searchParams.get('offset') || '0', 10);
    const entries = await AuditLogModel.findAll({ limit, offset });
    return NextResponse.json({ entries });
  }

  // Job sources
  const sources = await JobSourceModel.findAll();
  return NextResponse.json({ sources });
}

export async function POST(request: NextRequest) {
  const auth = await adminAuthMiddleware(request);
  if (auth instanceof NextResponse) return auth;

  const body = await request.json();
  const { action, name, url, source_type, scraping_permitted, fetch_method, fetch_config } = body;

  // Trigger fetch via GitHub Actions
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

  // Create new source
  if (!name || !url || !source_type) {
    return NextResponse.json({ error: 'Name, URL, and source type required' }, { status: 400 });
  }

  const existing = await JobSourceModel.findByName(name);
  if (existing) {
    return NextResponse.json({ error: 'Source already exists' }, { status: 400 });
  }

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
}