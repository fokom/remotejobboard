import { NextRequest, NextResponse } from 'next/server';
import { JobModel, JobFilters } from '@/lib/models/job';
import { CompanyModel } from '@/lib/models/company';
import { adminAuthMiddleware } from '@/api/admin/_middleware';
import { AuditLogModel } from '@/lib/models/audit-log';

export async function GET(request: NextRequest) {
  const auth = await adminAuthMiddleware(request);
  if (auth instanceof NextResponse) return auth;

  const searchParams = request.nextUrl.searchParams;
  const page = parseInt(searchParams.get('page') || '1', 10);
  const limit = Math.min(parseInt(searchParams.get('limit') || '50', 10), 100);
  const offset = (page - 1) * limit;

  const filters: JobFilters = {
    limit,
    offset,
    search: searchParams.get('search') || undefined,
    source: searchParams.get('source') || undefined,
    region: searchParams.get('region') || undefined,
  };

  const result = await JobModel.findUnverifiedPaginated(filters);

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