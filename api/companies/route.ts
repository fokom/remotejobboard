import { NextRequest, NextResponse } from 'next/server';
import { CompanyModel } from '@/lib/models/company';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;

  const limit = Math.min(parseInt(searchParams.get('limit') || '50', 10), 100);
  const offset = parseInt(searchParams.get('offset') || '0', 10);
  const search = searchParams.get('search') || searchParams.get('q') || undefined;

  const result = await CompanyModel.findAll({ limit, offset, search });

  return NextResponse.json({
    companies: result.companies,
    total: result.total,
    limit: result.limit,
    offset: result.offset,
  });
}