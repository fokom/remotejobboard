import { NextRequest, NextResponse } from 'next/server';
import { JobModel } from '@/lib/models/job';
import { CompanyModel } from '@/lib/models/company';
import { adminAuthMiddleware } from '@/api/admin/_middleware';
import { AuditLogModel } from '@/lib/models/audit-log';

export async function GET(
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

  const company = await CompanyModel.findByName(job.company);
  return NextResponse.json({ ...job, company_description: company?.description || '' });
}

export async function PUT(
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

  const body = await request.json();
  const { company_description, ...jobUpdates } = body;

  const updated = await JobModel.update(jobId, jobUpdates);
  if (!updated) {
    return NextResponse.json({ error: 'Failed to update job' }, { status: 500 });
  }

  if (company_description !== undefined) {
    await CompanyModel.createOrUpdate(updated.company, company_description);
  }

  await AuditLogModel.create({
    adminId: auth.admin.adminId,
    action: 'edit',
    targetType: 'job',
    targetId: jobId,
    details: `Edited job ${jobId}`,
  });

  const company = await CompanyModel.findByName(updated.company);
  return NextResponse.json({ ...updated, company_description: company?.description || '' });
}