const API_BASE = process.env.NEXT_PUBLIC_API_URL || '/api';

export interface Job {
  id: number;
  title: string;
  company: string;
  location: string;
  description: string;
  application_url: string;
  source: string;
  source_url: string;
  publish_date: string;
}

export interface JobsResponse {
  jobs: Job[];
  total: number;
  limit: number;
  offset: number;
}

export async function fetchJobs({
  q,
  category,
  limit = 50,
  offset = 0,
}: {
  q?: string;
  category?: string;
  limit?: number;
  offset?: number;
}): Promise<JobsResponse> {
  const params = new URLSearchParams();
  if (q) params.set('q', q);
  if (category) params.set('category', category);
  params.set('limit', String(limit));
  params.set('offset', String(offset));

  const response = await fetch(`${API_BASE}/jobs?${params}`, {
    cache: 'no-store',
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: `HTTP ${response.status}: ${response.statusText}` }));
    throw new Error(error.error || error.message || `Failed to fetch jobs: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

export async function fetchJobById(id: number): Promise<Job> {
  const response = await fetch(`${API_BASE}/jobs/${id}`, {
    cache: 'no-store',
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: `HTTP ${response.status}: ${response.statusText}` }));
    throw new Error(error.error || error.message || `Job not found: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

export interface Company {
  id: number;
  name: string;
  description: string;
  created_at: string;
  updated_at: string;
}

export interface CompaniesResponse {
  companies: Company[];
  total: number;
  limit: number;
  offset: number;
}

export async function fetchCompanies({
  search,
  limit = 50,
  offset = 0,
}: {
  search?: string;
  limit?: number;
  offset?: number;
}): Promise<CompaniesResponse> {
  const params = new URLSearchParams();
  if (search) params.set('search', search);
  params.set('limit', String(limit));
  params.set('offset', String(offset));

  const response = await fetch(`${API_BASE}/companies?${params}`, {
    cache: 'no-store',
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: `HTTP ${response.status}: ${response.statusText}` }));
    throw new Error(error.error || error.message || `Failed to fetch companies: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

export interface Post {
  id: number;
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  featured_image: string;
  author_id: number;
  author_email: string;
  status: 'draft' | 'published';
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface PostsResponse {
  posts: Post[];
  total: number;
  limit: number;
  offset: number;
}

export async function fetchPosts({
  search,
  limit = 10,
  offset = 0,
}: {
  search?: string;
  limit?: number;
  offset?: number;
}): Promise<PostsResponse> {
  const params = new URLSearchParams();
  if (search) params.set('search', search);
  params.set('limit', String(limit));
  params.set('offset', String(offset));

  const response = await fetch(`${API_BASE}/posts?${params}`, {
    cache: 'no-store',
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: `HTTP ${response.status}: ${response.statusText}` }));
    throw new Error(error.error || error.message || `Failed to fetch posts: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

export async function fetchPostBySlug(slug: string): Promise<Post> {
  const response = await fetch(`${API_BASE}/posts/${slug}`, {
    cache: 'no-store',
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: `HTTP ${response.status}: ${response.statusText}` }));
    throw new Error(error.error || error.message || `Post not found: ${response.status} ${response.statusText}`);
  }

  return response.json();
}