import { NextRequest, NextResponse } from 'next/server';
import { verifyToken, AdminJWTPayload } from '@/lib/auth';

export async function adminAuthMiddleware(
  request: NextRequest
): Promise<{ admin: AdminJWTPayload } | NextResponse> {
  const token = request.cookies.get('admin_token')?.value;

  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const admin = await verifyToken(token);
  if (!admin) {
    return NextResponse.json({ error: 'Invalid or expired token' }, { status: 401 });
  }

  return { admin };
}

export function createErrorResponse(message: string, status: number = 400) {
  return NextResponse.json({ error: message }, { status });
}