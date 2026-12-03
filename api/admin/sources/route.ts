import { NextRequest, NextResponse } from 'next/server';
import { JobSourceModel } from '@/lib/models/job-source';
import { adminAuthMiddleware } from '@/api/admin/_middleware';
import { AuditLogModel } from '@/lib/models/audit-log';

export async function GET(request: NextRequest) {
  const auth = await adminAuthMiddleware(request);
  if (auth instanceof NextResponse) return auth;

  const sources = await JobSourceModel.findAll();
  return NextResponse.json({ sources });
}

export async function POST(request: NextRequest) {
  const auth = await adminAuthMiddleware(request);
  if (auth instanceof NextResponse) return auth;

  const body = await request.json();
  const { name, url, source_type, scraping_permitted, fetch_method, fetch_config } = body;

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