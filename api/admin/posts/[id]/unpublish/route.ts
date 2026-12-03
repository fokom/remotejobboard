import { NextRequest, NextResponse } from 'next/server';
import { PostModel } from '@/lib/models/post';
import { adminAuthMiddleware } from '@/api/admin/_middleware';
import { AuditLogModel } from '@/lib/models/audit-log';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await adminAuthMiddleware(request);
  if (auth instanceof NextResponse) return auth;

  const { id } = await params;
  const postId = parseInt(id, 10);

  if (isNaN(postId)) {
    return NextResponse.json({ error: 'Invalid post ID' }, { status: 400 });
  }

  const post = await PostModel.findById(postId);
  if (!post) {
    return NextResponse.json({ error: 'Post not found' }, { status: 404 });
  }

  if (post.status !== 'published') {
    return NextResponse.json({ error: 'Post is not published' }, { status: 400 });
  }

  const unpublished = await PostModel.unpublish(postId);

  await AuditLogModel.create({
    adminId: auth.admin.adminId,
    action: 'unpublish',
    targetType: 'post',
    targetId: postId,
    details: `Unpublished post: ${unpublished?.title}`,
  });

  return NextResponse.json(unpublished);
}