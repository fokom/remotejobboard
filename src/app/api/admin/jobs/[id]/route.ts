import { NextRequest, NextResponse } from 'next/server';
import { JobModel } from '@/lib/models/job';
import { CompanyModel } from '@/lib/models/company';
import { adminAuthMiddleware } from '@/app/api/admin/_middleware';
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

  const body = await request.json();
  const { action } = body;

  const job = await JobModel.findById(jobId);
  if (!job) {
    return NextResponse.json({ error: 'Job not found' }, { status: 404 });
  }

  let result: Awaited<ReturnType<typeof JobModel.findById>>;
  let auditAction: string;
  let auditDetails: string;

  switch (action) {
    case 'publish':
      if (job.verification_status === 'verified') {
        return NextResponse.json({ error: 'Job is already published' }, { status: 400 });
      }
      await JobModel.setPublishDate(jobId);
      await CompanyModel.createOrUpdate(job.company, '');
      result = await JobModel.findById(jobId);
      auditAction = 'publish';
      auditDetails = `Published job ${jobId}: ${job.title}`;
      break;
    case 'reject':
      await JobModel.setRejected(jobId);
      result = await JobModel.findById(jobId);
      auditAction = 'reject';
      auditDetails = `Rejected job ${jobId}: ${job.title}`;
      break;
    case 'unpublish':
      if (job.verification_status !== 'verified') {
        return NextResponse.json({ error: 'Job is not published' }, { status: 400 });
      }
      await JobModel.unpublish(jobId);
      result = await JobModel.findById(jobId);
      auditAction = 'unpublish';
      auditDetails = `Unpublished job ${jobId}: ${job.title}`;
      break;
    default:
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  }

  await AuditLogModel.create({
    adminId: auth.admin.adminId,
    action: auditAction,
    targetType: 'job',
    targetId: jobId,
    details: auditDetails,
  });

  const company = await CompanyModel.findByName(result!.company);
  return NextResponse.json({ ...result!, company_description: company?.description || '' });
}

export async function DELETE(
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

  await JobModel.delete(jobId);

  await AuditLogModel.create({
    adminId: auth.admin.adminId,
    action: 'delete',
    targetType: 'job',
    targetId: jobId,
    details: `Deleted job ${jobId}: ${job.title}`,
  });

  return NextResponse.json({ deleted: true });
}