import { headers } from 'next/headers';
import type { Job, JobsResponse, CompaniesResponse, Post, PostsResponse } from './types';
export type { Job, JobsResponse, CompaniesResponse, Post, PostsResponse } from './types';

function getApiBaseUrl(): string {
  const envUrl = process.env.NEXT_PUBLIC_API_URL;
  if (envUrl && envUrl.startsWith('http')) {
    return envUrl;
  }
  // In Server Components, construct absolute URL from request headers
  try {
    const headersList = headers();
    const host = headersList.get('host');
    const protocol = host?.includes('localhost') ? 'http' : 'https';
    if (host) {
      return `${protocol}://${host}${envUrl || '/api'}`;
    }
  } catch {
    // headers() not available (e.g., during build or in non-server context)
  }
  // Fallback for client-side or build time
  return envUrl || '/api';
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: `HTTP ${response.status}: ${response.statusText}` }));
    throw new Error(error.error || error.message || `Request failed: ${response.status} ${response.statusText}`);
  }
  return response.json();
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

  const response = await fetch(`${getApiBaseUrl()}/jobs?${params}`, {
    cache: 'no-store',
  });

  return handleResponse<JobsResponse>(response);
}

export async function fetchJobById(id: number): Promise<Job> {
  const response = await fetch(`${getApiBaseUrl()}/jobs/${id}`, {
    cache: 'no-store',
  });

  return handleResponse<Job>(response);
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

  const response = await fetch(`${getApiBaseUrl()}/companies?${params}`, {
    cache: 'no-store',
  });

  return handleResponse<CompaniesResponse>(response);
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

  const response = await fetch(`${getApiBaseUrl()}/posts?${params}`, {
    cache: 'no-store',
  });

  return handleResponse<PostsResponse>(response);
}

export async function fetchPostBySlug(slug: string): Promise<Post> {
  const response = await fetch(`${getApiBaseUrl()}/posts/${slug}`, {
    cache: 'no-store',
  });

  return handleResponse<Post>(response);
}