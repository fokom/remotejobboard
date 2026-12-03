import { NextRequest, NextResponse } from 'next/server';
import { JobModel } from '@/lib/models/job';
import { adminAuthMiddleware } from '@/api/admin/_middleware';
import { AuditLogModel } from '@/lib/models/audit-log';

export async function POST(request: NextRequest) {
  const auth = await adminAuthMiddleware(request);
  if (auth instanceof NextResponse) return auth;

  const body = await request.json();
  const { ids } = body;

  if (!Array.isArray(ids) || !ids.length) {
    return NextResponse.json({ error: 'No job IDs provided' }, { status: 400 });
  }

  const jobsToDelete = await Promise.all(ids.map(id => JobModel.findById(id)));

  const result = await JobModel.bulkDelete(ids);

  await AuditLogModel.create({
    adminId: auth.admin.adminId,
    action: 'bulk_delete',
    targetType: 'job',
    targetId: 0,
    details: `Bulk deleted ${result.deleted} jobs`,
  });

  return NextResponse.json({ deleted: result.deleted });
}