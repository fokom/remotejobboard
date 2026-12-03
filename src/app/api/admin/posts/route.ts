import { NextRequest, NextResponse } from 'next/server';
import { PostModel, PostFilters } from '@/lib/models/post';
import { adminAuthMiddleware } from '@/app/api/admin/_middleware';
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
  const { action, ids, title, content, excerpt, featured_image, status } = body;

  // Bulk actions
  if (action && Array.isArray(ids) && ids.length) {
    let result;
    let auditAction: string;
    let auditDetails: string;

    switch (action) {
      case 'bulk-publish':
        result = { published: 0 };
        for (const id of ids) {
          const post = await PostModel.findById(id);
          if (post && post.status === 'draft') {
            await PostModel.publish(id);
            result.published++;
          }
        }
        auditAction = 'bulk_publish';
        auditDetails = `Bulk published ${result.published} posts`;
        break;
      case 'bulk-unpublish':
        result = { unpublished: 0 };
        for (const id of ids) {
          const post = await PostModel.findById(id);
          if (post && post.status === 'published') {
            await PostModel.unpublish(id);
            result.unpublished++;
          }
        }
        auditAction = 'bulk_unpublish';
        auditDetails = `Bulk unpublished ${result.unpublished} posts`;
        break;
      case 'bulk-delete':
        result = { deleted: 0 };
        for (const id of ids) {
          const post = await PostModel.findById(id);
          if (post) {
            await PostModel.delete(id);
            result.deleted++;
          }
        }
        auditAction = 'bulk_delete';
        auditDetails = `Bulk deleted ${result.deleted} posts`;
        break;
      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    await AuditLogModel.create({
      adminId: auth.admin.adminId,
      action: auditAction,
      targetType: 'post',
      targetId: 0,
      details: auditDetails,
    });

    return NextResponse.json(result);
  }

  // Create new post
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