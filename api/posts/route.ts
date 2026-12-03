import { NextRequest, NextResponse } from 'next/server';
import { PostModel, PostFilters } from '@/lib/models/post';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;

  const filters: PostFilters = {
    limit: Math.min(parseInt(searchParams.get('limit') || '10', 10), 50),
    offset: parseInt(searchParams.get('offset') || '0', 10),
    search: searchParams.get('search') || searchParams.get('q') || undefined,
    status: 'published',
  };

  const result = await PostModel.findAll(filters);

  return NextResponse.json({
    posts: result.posts,
    total: result.total,
    limit: result.limit,
    offset: result.offset,
  });
}