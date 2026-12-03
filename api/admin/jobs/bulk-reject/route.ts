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

  const result = await JobModel.bulkReject(ids);

  await AuditLogModel.create({
    adminId: auth.admin.adminId,
    action: 'bulk_reject',
    targetType: 'job',
    targetId: 0,
    details: `Bulk rejected ${result.rejected} jobs`,
  });

  return NextResponse.json({ rejected: result.rejected });
}