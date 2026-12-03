import { NextRequest, NextResponse } from 'next/server';
import { JobModel } from '@/lib/models/job';
import { adminAuthMiddleware } from '@/api/admin/_middleware';
import { AuditLogModel } from '@/lib/models/audit-log';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await adminAuthMiddleware(request);
  if (auth instanceof NextResponse) return auth;

  const { id } = await params;
  const jobId = parseInt(id, 10);

  if (isNaN(jobId)) {
    return NextResponse.json({ error: 'Invalid job ID' }, { status: 400 });
  }

  const job = await JobModel.findById(jobId);
  if (!job) {
    return NextResponse.json({ error: 'Job not found' }, { status: 404 });
  }

  await JobModel.setRejected(jobId);

  await AuditLogModel.create({
    adminId: auth.admin.adminId,
    action: 'reject',
    targetType: 'job',
    targetId: jobId,
    details: `Rejected job ${jobId}: ${job.title}`,
  });

  return NextResponse.json({ id: jobId, verification_status: 'rejected' });
}