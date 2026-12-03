import { NextRequest, NextResponse } from 'next/server';
import { JobModel, JobFilters } from '@/lib/models/job';
import { CompanyModel } from '@/lib/models/company';
import { adminAuthMiddleware } from '@/app/api/admin/_middleware';
import { AuditLogModel } from '@/lib/models/audit-log';

export async function GET(request: NextRequest) {
  const auth = await adminAuthMiddleware(request);
  if (auth instanceof NextResponse) return auth;

  const searchParams = request.nextUrl.searchParams;
  const page = parseInt(searchParams.get('page') || '1', 10);
  const limit = Math.min(parseInt(searchParams.get('limit') || '50', 10), 100);
  const offset = (page - 1) * limit;
  const status = searchParams.get('status') || 'unverified';

  const filters: JobFilters = {
    limit,
    offset,
    search: searchParams.get('search') || undefined,
    source: searchParams.get('source') || undefined,
    region: searchParams.get('region') || undefined,
  };

  let result;
  if (status === 'unverified') {
    result = await JobModel.findUnverifiedPaginated(filters);
  } else if (status === 'rejected') {
    result = await JobModel.findRejectedPaginated(filters);
  } else if (status === 'published') {
    result = await JobModel.findPublishedPaginated(filters);
  } else {
    result = await JobModel.findUnverifiedPaginated(filters);
  }

  return NextResponse.json({
    jobs: result.jobs,
    pagination: {
      page,
      limit,
      total: result.total,
      totalPages: Math.ceil(result.total / limit),
    },
  });
}

export async function POST(request: NextRequest) {
  const auth = await adminAuthMiddleware(request);
  if (auth instanceof NextResponse) return auth;

  const body = await request.json();
  const { action, ids } = body;

  if (!Array.isArray(ids) || !ids.length) {
    return NextResponse.json({ error: 'No job IDs provided' }, { status: 400 });
  }

  const jobsToPublish = await Promise.all(ids.map(id => JobModel.findById(id)));
  const validJobs = jobsToPublish.filter((job): job is NonNullable<typeof job> => job !== null);

  let result;
  let auditAction: string;
  let auditDetails: string;

  switch (action) {
    case 'bulk-publish':
      result = await JobModel.bulkPublish(ids);
      for (const job of validJobs) {
        await CompanyModel.createOrUpdate(job.company, '');
      }
      auditAction = 'bulk_publish';
      auditDetails = `Bulk published ${result.updated} jobs`;
      break;
    case 'bulk-reject':
      result = await JobModel.bulkReject(ids);
      auditAction = 'bulk_reject';
      auditDetails = `Bulk rejected ${result.rejected} jobs`;
      break;
    case 'bulk-delete':
      result = await JobModel.bulkDelete(ids);
      auditAction = 'bulk_delete';
      auditDetails = `Bulk deleted ${result.deleted} jobs`;
      break;
    case 'bulk-unpublish':
      result = await JobModel.bulkUnpublish(ids);
      auditAction = 'bulk_unpublish';
      auditDetails = `Bulk unpublished ${result.unpublished} jobs`;
      break;
    default:
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  }

  await AuditLogModel.create({
    adminId: auth.admin.adminId,
    action: auditAction,
    targetType: 'job',
    targetId: 0,
    details: auditDetails,
  });

  return NextResponse.json(result);
}