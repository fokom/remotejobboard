import { NextRequest, NextResponse } from 'next/server';
import { JobSourceModel } from '@/lib/models/job-source';
import { adminAuthMiddleware } from '@/app/api/admin/_middleware';
import { AuditLogModel } from '@/lib/models/audit-log';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await adminAuthMiddleware(request);
  if (auth instanceof NextResponse) return auth;

  const { id } = await params;
  const sourceId = parseInt(id, 10);

  if (isNaN(sourceId)) {
    return NextResponse.json({ error: 'Invalid source ID' }, { status: 400 });
  }

  const source = await JobSourceModel.findById(sourceId);
  if (!source) {
    return NextResponse.json({ error: 'Source not found' }, { status: 404 });
  }

  return NextResponse.json(source);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await adminAuthMiddleware(request);
  if (auth instanceof NextResponse) return auth;

  const { id } = await params;
  const sourceId = parseInt(id, 10);

  if (isNaN(sourceId)) {
    return NextResponse.json({ error: 'Invalid source ID' }, { status: 400 });
  }

  const body = await request.json();
  const { name, url, source_type, scraping_permitted, fetch_method, fetch_config } = body;

  const source = await JobSourceModel.findById(sourceId);
  if (!source) {
    return NextResponse.json({ error: 'Source not found' }, { status: 404 });
  }

  if (name && name !== source.name) {
    const existing = await JobSourceModel.findByName(name);
    if (existing) {
      return NextResponse.json({ error: 'Source name already exists' }, { status: 400 });
    }
  }

  const updated = await JobSourceModel.update(sourceId, {
    name,
    url,
    source_type,
    scraping_permitted,
    fetch_method,
    fetch_config,
  });

  if (!updated) {
    return NextResponse.json({ error: 'Failed to update source' }, { status: 500 });
  }

  await AuditLogModel.create({
    adminId: auth.admin.adminId,
    action: 'update',
    targetType: 'job_source',
    targetId: sourceId,
    details: `Updated job source: ${updated.name}`,
  });

  return NextResponse.json(updated);
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await adminAuthMiddleware(request);
  if (auth instanceof NextResponse) return auth;

  const { id } = await params;
  const sourceId = parseInt(id, 10);

  if (isNaN(sourceId)) {
    return NextResponse.json({ error: 'Invalid source ID' }, { status: 400 });
  }

  const source = await JobSourceModel.findById(sourceId);
  if (!source) {
    return NextResponse.json({ error: 'Source not found' }, { status: 404 });
  }

  await JobSourceModel.delete(sourceId);

  await AuditLogModel.create({
    adminId: auth.admin.adminId,
    action: 'delete',
    targetType: 'job_source',
    targetId: sourceId,
    details: `Deleted job source: ${source.name}`,
  });

  return NextResponse.json({ deleted: true });
}