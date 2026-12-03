import { NextRequest, NextResponse } from 'next/server';
import { JobModel } from '@/lib/models/job';
import { CompanyModel } from '@/lib/models/company';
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

  const jobsToPublish = await Promise.all(ids.map(id => JobModel.findById(id)));
  const validJobs = jobsToPublish.filter((job): job is NonNullable<typeof job> => job !== null);

  const result = await JobModel.bulkPublish(ids);

  for (const job of validJobs) {
    await CompanyModel.createOrUpdate(job.company, '');
  }

  await AuditLogModel.create({
    adminId: auth.admin.adminId,
    action: 'bulk_publish',
    targetType: 'job',
    targetId: 0,
    details: `Bulk published ${result.updated} jobs`,
  });

  return NextResponse.json({ published: result.updated });
}