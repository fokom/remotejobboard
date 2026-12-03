import { NextRequest, NextResponse } from 'next/server';
import { AuditLogModel } from '@/lib/models/audit-log';
import { adminAuthMiddleware } from '@/api/admin/_middleware';

export async function GET(request: NextRequest) {
  const auth = await adminAuthMiddleware(request);
  if (auth instanceof NextResponse) return auth;

  const searchParams = request.nextUrl.searchParams;
  const limit = Math.min(parseInt(searchParams.get('limit') || '50', 10), 100);
  const offset = parseInt(searchParams.get('offset') || '0', 10);

  const result = await AuditLogModel.findAll({ limit, offset });

  return NextResponse.json({
    entries: result.logs,
    total: result.total,
    limit: result.limit,
    offset: result.offset,
  });
}