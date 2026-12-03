import { NextRequest, NextResponse } from 'next/server';
import { JobModel } from '@/lib/models/job';
import { CompanyModel } from '@/lib/models/company';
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

  if (job.verification_status === 'verified') {
    return NextResponse.json({ error: 'Job is already published' }, { status: 400 });
  }

  await JobModel.setPublishDate(jobId);

  await CompanyModel.createOrUpdate(job.company, '');

  await AuditLogModel.create({
    adminId: auth.admin.adminId,
    action: 'publish',
    targetType: 'job',
    targetId: jobId,
    details: `Published job ${jobId}: ${job.title}`,
  });

  const published = await JobModel.findById(jobId);
  const company = await CompanyModel.findByName(published!.company);
  return NextResponse.json({ ...published, company_description: company?.description || '' });
}