import { NextRequest, NextResponse } from 'next/server';
import { adminAuthMiddleware } from '@/api/admin/_middleware';
import { AuditLogModel } from '@/lib/models/audit-log';

export async function POST(request: NextRequest) {
  const auth = await adminAuthMiddleware(request);
  if (auth instanceof NextResponse) return auth;

  try {
    const ghToken = process.env.GITHUB_TOKEN;
    const ghRepo = process.env.GITHUB_REPOSITORY;

    if (!ghToken || !ghRepo) {
      return NextResponse.json(
        { error: 'GitHub integration not configured' },
        { status: 500 }
      );
    }

    const response = await fetch(
      `https://api.github.com/repos/${ghRepo}/dispatches`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${ghToken}`,
          Accept: 'application/vnd.github.v3+json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          event_type: 'fetch-jobs',
          client_payload: {
            triggered_by: auth.admin.email,
            timestamp: new Date().toISOString(),
          },
        }),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      console.error('GitHub dispatch failed:', error);
      return NextResponse.json(
        { error: 'Failed to trigger fetch' },
        { status: 500 }
      );
    }

    await AuditLogModel.create({
      adminId: auth.admin.adminId,
      action: 'trigger_fetch',
      targetType: 'job_source',
      targetId: 0,
      details: `Triggered manual job fetch`,
    });

    return NextResponse.json({ triggered: true });
  } catch (error) {
    console.error('Fetch trigger error:', error);
    return NextResponse.json({ error: 'Failed to trigger fetch' }, { status: 500 });
  }
}