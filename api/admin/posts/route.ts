import { NextRequest, NextResponse } from 'next/server';
import { PostModel, PostFilters } from '@/lib/models/post';
import { adminAuthMiddleware } from '@/api/admin/_middleware';
import { AuditLogModel } from '@/lib/models/audit-log';

export async function GET(request: NextRequest) {
  const auth = await adminAuthMiddleware(request);
  if (auth instanceof NextResponse) return auth;

  const searchParams = request.nextUrl.searchParams;
  const page = parseInt(searchParams.get('page') || '1', 10);
  const limit = Math.min(parseInt(searchParams.get('limit') || '20', 10), 100);
  const offset = (page - 1) * limit;

  const filters: PostFilters = {
    limit,
    offset,
    search: searchParams.get('search') || undefined,
    status: (searchParams.get('status') as 'draft' | 'published') || undefined,
  };

  const result = await PostModel.findAll(filters);

  return NextResponse.json({
    posts: result.posts,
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
  const { title, content, excerpt, featured_image, status } = body;

  if (!title || !content) {
    return NextResponse.json({ error: 'Title and content are required' }, { status: 400 });
  }

  const post = await PostModel.create({
    title,
    content,
    excerpt,
    featured_image,
    author_id: auth.admin.adminId,
    status: status || 'draft',
  });

  await AuditLogModel.create({
    adminId: auth.admin.adminId,
    action: 'create',
    targetType: 'post',
    targetId: post.id,
    details: `Created post: ${post.title}`,
  });

  return NextResponse.json(post, { status: 201 });
}