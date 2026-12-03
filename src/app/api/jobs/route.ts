import { NextRequest, NextResponse } from 'next/server';
import { JobModel, JobFilters } from '@/lib/models/job';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;

  const filters: JobFilters = {
    limit: Math.min(parseInt(searchParams.get('limit') || '50', 10), 100),
    offset: parseInt(searchParams.get('offset') || '0', 10),
    q: searchParams.get('q') || undefined,
    category: searchParams.get('category') || undefined,
    remote: searchParams.get('remote') || undefined,
    job_type: searchParams.get('job_type') || undefined,
  };

  const result = await JobModel.findPublishedFiltered(filters);

  return NextResponse.json({
    jobs: result.jobs,
    total: result.total,
    limit: result.limit,
    offset: result.offset,
  });
}