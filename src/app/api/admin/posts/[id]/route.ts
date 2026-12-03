import { NextRequest, NextResponse } from 'next/server';
import { PostModel } from '@/lib/models/post';
import { adminAuthMiddleware } from '@/app/api/admin/_middleware';
import { AuditLogModel } from '@/lib/models/audit-log';

export async function GET(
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

  return NextResponse.json(post);
}

export async function PUT(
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

  const body = await request.json();
  const { title, content, excerpt, featured_image, status } = body;

  const updated = await PostModel.update(postId, {
    title,
    content,
    excerpt,
    featured_image,
    status,
  });

  if (!updated) {
    return NextResponse.json({ error: 'Post not found' }, { status: 404 });
  }

  await AuditLogModel.create({
    adminId: auth.admin.adminId,
    action: 'edit',
    targetType: 'post',
    targetId: postId,
    details: `Updated post: ${updated.title}`,
  });

  return NextResponse.json(updated);
}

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

  const body = await request.json();
  const { action } = body;

  const post = await PostModel.findById(postId);
  if (!post) {
    return NextResponse.json({ error: 'Post not found' }, { status: 404 });
  }

  let result;
  let auditAction: string;
  let auditDetails: string;

  switch (action) {
    case 'publish':
      if (post.status === 'published') {
        return NextResponse.json({ error: 'Post is already published' }, { status: 400 });
      }
      result = await PostModel.publish(postId);
      auditAction = 'publish';
      auditDetails = `Published post: ${post.title}`;
      break;
    case 'unpublish':
      if (post.status !== 'published') {
        return NextResponse.json({ error: 'Post is not published' }, { status: 400 });
      }
      result = await PostModel.unpublish(postId);
      auditAction = 'unpublish';
      auditDetails = `Unpublished post: ${post.title}`;
      break;
    default:
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  }

  await AuditLogModel.create({
    adminId: auth.admin.adminId,
    action: auditAction,
    targetType: 'post',
    targetId: postId,
    details: auditDetails,
  });

  return NextResponse.json(result);
}

export async function DELETE(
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

  await PostModel.delete(postId);

  await AuditLogModel.create({
    adminId: auth.admin.adminId,
    action: 'delete',
    targetType: 'post',
    targetId: postId,
    details: `Deleted post: ${post.title}`,
  });

  return NextResponse.json({ deleted: true });
}