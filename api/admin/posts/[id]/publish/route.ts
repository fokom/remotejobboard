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

  if (post.status === 'published') {
    return NextResponse.json({ error: 'Post is already published' }, { status: 400 });
  }

  const published = await PostModel.publish(postId);

  await AuditLogModel.create({
    adminId: auth.admin.adminId,
    action: 'publish',
    targetType: 'post',
    targetId: postId,
    details: `Published post: ${published?.title}`,
  });

  return NextResponse.json(published);
}