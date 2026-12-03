import { NextRequest, NextResponse } from 'next/server';
import { JobSourceModel } from '@/lib/models/job-source';
import { adminAuthMiddleware } from '@/api/admin/_middleware';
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
  const source = await JobSourceModel.update(sourceId, body);
  if (!source) {
    return NextResponse.json({ error: 'Source not found' }, { status: 404 });
  }

  await AuditLogModel.create({
    adminId: auth.admin.adminId,
    action: 'edit',
    targetType: 'job_source',
    targetId: sourceId,
    details: `Updated job source: ${source.name}`,
  });

  return NextResponse.json(source);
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