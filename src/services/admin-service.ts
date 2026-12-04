const API_BASE = process.env.NEXT_PUBLIC_API_URL || '/api';
const TOKEN_KEY = 'rb_admin_token';

export interface Admin {
  id: number;
  email: string;
  created_at: string;
  last_login_at: string | null;
}

export interface AuthResponse {
  token: string;
  admin: Admin;
}

export interface JobSource {
  id: number;
  name: string;
  url: string;
  source_type: string;
  scraping_permitted: boolean;
  fetch_method: string;
  fetch_config: string | null;
  fetch_config_parsed?: Record<string, unknown> | null;
  last_fetched_at: string | null;
  fetch_interval_hours: number;
  created_at: string;
}

export interface UnverifiedJob {
  id: number;
  title: string;
  company: string;
  location: string;
  description: string;
  source: string;
  source_url: string;
  created_at: string;
  publish_date: string | null;
}

export interface PaginatedJobsResponse {
  jobs: UnverifiedJob[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface BulkActionResponse {
  published?: number;
  deleted?: number;
  rejected?: number;
  unpublished?: number;
}

export interface AuditEntry {
  id: number;
  admin_id: number;
  admin_email: string;
  action: string;
  target_type: string;
  target_id: number;
  details: string | null;
  created_at: string;
}

export interface FetchResult {
  fetched: number;
  new_jobs: number;
  duplicates: number;
  sources: Array<{
    name: string;
    jobs_found: number;
    errors: string | null;
  }>;
  triggered?: boolean;
  message?: string;
}

export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(TOKEN_KEY, token);
}

export function removeToken(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(TOKEN_KEY);
}

function authHeaders(): HeadersInit {
  const token = getToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function handleResponse(response: Response) {
  if (response.status === 401) {
    // Token expired or invalid - clear token and redirect to login
    if (typeof window !== 'undefined') {
      removeToken();
      window.location.href = '/login';
    }
    throw new Error('Session expired. Please log in again.');
  }
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || 'Request failed');
  }
  return response.json();
}

export async function login(email: string, password: string): Promise<AuthResponse> {
  const response = await fetch(`${API_BASE}/admin/auth`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Login failed' }));
    throw new Error(error.error || 'Login failed');
  }

  const data: AuthResponse = await response.json();
  setToken(data.token);
  return data;
}

export async function logout(): Promise<void> {
  const token = getToken();
  if (token) {
    await fetch(`${API_BASE}/admin/auth`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ action: 'logout' }),
    });
  }
  removeToken();
}

export async function fetchSources(): Promise<JobSource[]> {
  const response = await fetch(`${API_BASE}/admin/sources`, {
    headers: authHeaders(),
  });

  const data = await handleResponse(response);
  return data.sources.map((source: JobSource) => {
    let fetch_config_parsed: Record<string, unknown> | null = null;
    if (source.fetch_config) {
      try {
        fetch_config_parsed = JSON.parse(source.fetch_config) as Record<string, unknown>;
      } catch {
        fetch_config_parsed = null;
      }
    }
    return { ...source, fetch_config_parsed };
  });
}

export async function addSource(source: {
  name: string;
  url: string;
  source_type: string;
  scraping_permitted?: boolean;
  fetch_method?: string;
  fetch_config?: Record<string, unknown>;
}): Promise<JobSource> {
  const response = await fetch(`${API_BASE}/admin/sources`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(source),
  });

  return handleResponse(response);
}

export async function triggerFetch(): Promise<FetchResult> {
  // Use direct fetch locally (no timeout), GitHub Actions on Vercel
  const isVercel = process.env.NEXT_PUBLIC_VERCEL === '1' || process.env.VERCEL === '1';
  const action = isVercel ? 'fetch' : 'fetch-run';

  const response = await fetch(`${API_BASE}/admin/sources`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ action }),
  });

  const data = await handleResponse(response);

  if (action === 'fetch') {
    // GitHub Actions async trigger
    return {
      fetched: 0,
      new_jobs: 0,
      duplicates: 0,
      sources: [],
      triggered: data.triggered,
      message: 'Fetch triggered via GitHub Actions. Check /admin/audit or review page for results.'
    };
  }

  // Direct fetch-run returns actual results
  return {
    fetched: data.total_jobs_found ?? data.fetched ?? 0,
    new_jobs: data.total_jobs_saved ?? data.new_jobs ?? 0,
    duplicates: (data.total_jobs_found ?? 0) - (data.total_jobs_saved ?? 0),
    sources: data.results ?? [],
  };
}

export async function deleteSource(id: number): Promise<void> {
  const response = await fetch(`${API_BASE}/admin/sources/${id}`, {
    method: 'DELETE',
    headers: authHeaders(),
  });

  await handleResponse(response);
}

export async function fetchUnverifiedJobs(): Promise<UnverifiedJob[]> {
  const searchParams = new URLSearchParams({ status: 'unverified' });
  const response = await fetch(`${API_BASE}/admin/jobs?${searchParams.toString()}`, {
    headers: authHeaders(),
  });

  const data = await handleResponse(response);
  return data.jobs;
}

export async function fetchUnverifiedJobsPaginated(params: {
  page?: number;
  limit?: number;
  search?: string;
  source?: string;
  region?: string;
} = {}): Promise<PaginatedJobsResponse> {
  const searchParams = new URLSearchParams({ status: 'unverified' });
  if (params.page) searchParams.set('page', params.page.toString());
  if (params.limit) searchParams.set('limit', params.limit.toString());
  if (params.search) searchParams.set('search', params.search);
  if (params.source) searchParams.set('source', params.source);
  if (params.region) searchParams.set('region', params.region);

  const response = await fetch(`${API_BASE}/admin/jobs?${searchParams.toString()}`, {
    headers: authHeaders(),
  });

  return handleResponse(response);
}

export async function fetchUnverifiedSources(): Promise<string[]> {
  const response = await fetch(`${API_BASE}/admin/jobs?status=unverified&limit=1000`, {
    headers: authHeaders(),
  });

  const data = await handleResponse(response) as { jobs: UnverifiedJob[] };
  const sources = [...new Set(data.jobs.map((j) => j.source))];
  return sources;
}

export async function fetchRejectedJobsPaginated(params: {
  page?: number;
  limit?: number;
  search?: string;
  source?: string;
  region?: string;
} = {}): Promise<PaginatedJobsResponse> {
  const searchParams = new URLSearchParams({ status: 'rejected' });
  if (params.page) searchParams.set('page', params.page.toString());
  if (params.limit) searchParams.set('limit', params.limit.toString());
  if (params.search) searchParams.set('search', params.search);
  if (params.source) searchParams.set('source', params.source);
  if (params.region) searchParams.set('region', params.region);

  const response = await fetch(`${API_BASE}/admin/jobs?${searchParams.toString()}`, {
    headers: authHeaders(),
  });

  return handleResponse(response);
}

export async function fetchRejectedSources(): Promise<string[]> {
  const searchParams = new URLSearchParams({ status: 'rejected' });
  const response = await fetch(`${API_BASE}/admin/jobs?${searchParams.toString()}`, {
    headers: authHeaders(),
  });

  const data = await handleResponse(response) as { jobs: UnverifiedJob[] };
  const sources = [...new Set(data.jobs.map((j) => j.source))];
  return sources;
}

export async function fetchRejectedCount(): Promise<number> {
  const searchParams = new URLSearchParams({ status: 'rejected', limit: '1' });
  const response = await fetch(`${API_BASE}/admin/jobs?${searchParams.toString()}`, {
    headers: authHeaders(),
  });

  const data = await handleResponse(response);
  return data.pagination?.total || 0;
}

export async function bulkPublishJobs(ids: number[]): Promise<BulkActionResponse> {
  const response = await fetch(`${API_BASE}/admin/jobs`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ action: 'bulk-publish', ids }),
  });

  return handleResponse(response);
}

export async function bulkDeleteJobs(ids: number[]): Promise<BulkActionResponse> {
  const response = await fetch(`${API_BASE}/admin/jobs`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ action: 'bulk-delete', ids }),
  });

  return handleResponse(response);
}

export async function bulkRejectJobs(ids: number[]): Promise<BulkActionResponse> {
  const response = await fetch(`${API_BASE}/admin/jobs`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ action: 'bulk-reject', ids }),
  });

  return handleResponse(response);
}

export async function fetchPublishedJobsPaginated(params: {
  page?: number;
  limit?: number;
  search?: string;
  source?: string;
  region?: string;
} = {}): Promise<PaginatedJobsResponse> {
  const searchParams = new URLSearchParams({ status: 'published' });
  if (params.page) searchParams.set('page', params.page.toString());
  if (params.limit) searchParams.set('limit', params.limit.toString());
  if (params.search) searchParams.set('search', params.search);
  if (params.source) searchParams.set('source', params.source);
  if (params.region) searchParams.set('region', params.region);

  const response = await fetch(`${API_BASE}/admin/jobs?${searchParams.toString()}`, {
    headers: authHeaders(),
  });

  return handleResponse(response);
}

export async function fetchPublishedSources(): Promise<string[]> {
  const searchParams = new URLSearchParams({ status: 'published' });
  const response = await fetch(`${API_BASE}/admin/jobs?${searchParams.toString()}`, {
    headers: authHeaders(),
  });

  const data = await handleResponse(response) as { jobs: UnverifiedJob[] };
  const sources = [...new Set(data.jobs.map((j) => j.source))];
  return sources;
}

export async function bulkUnpublishJobs(ids: number[]): Promise<BulkActionResponse> {
  const response = await fetch(`${API_BASE}/admin/jobs`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ action: 'bulk-unpublish', ids }),
  });

  return handleResponse(response);
}

export interface JobDetail {
  id: number;
  title: string;
  company: string;
  location: string;
  description: string;
  application_url: string;
  source: string;
  source_url: string;
  verification_status: string;
  publish_date: string | null;
  company_description?: string;
}

export async function fetchJobById(id: number): Promise<JobDetail> {
  const response = await fetch(`${API_BASE}/admin/jobs/${id}`, {
    headers: authHeaders(),
  });

  if (!response.ok) {
    throw new Error('Job not found');
  }

  return response.json();
}

export async function updateJob(id: number, updates: Record<string, string>): Promise<JobDetail> {
  const response = await fetch(`${API_BASE}/admin/jobs/${id}`, {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify(updates),
  });

  if (!response.ok) {
    throw new Error('Failed to update job');
  }

  return response.json();
}

export async function publishJob(id: number): Promise<JobDetail> {
  const response = await fetch(`${API_BASE}/admin/jobs/${id}`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ action: 'publish' }),
  });

  if (!response.ok) {
    throw new Error('Failed to publish job');
  }

  return response.json();
}

export async function rejectJob(id: number): Promise<{ id: number; verification_status: string }> {
  const response = await fetch(`${API_BASE}/admin/jobs/${id}`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ action: 'reject' }),
  });

  if (!response.ok) {
    throw new Error('Failed to reject job');
  }

  return response.json();
}

export async function unpublishJob(id: number): Promise<UnverifiedJob> {
  const response = await fetch(`${API_BASE}/admin/jobs/${id}`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ action: 'unpublish' }),
  });

  if (!response.ok) {
    throw new Error('Failed to unpublish job');
  }

  return response.json();
}

export async function deleteJob(id: number): Promise<void> {
  const response = await fetch(`${API_BASE}/admin/jobs/${id}`, {
    method: 'DELETE',
    headers: authHeaders(),
  });

  await handleResponse(response);
}

export async function fetchAuditLog(): Promise<AuditEntry[]> {
  const response = await fetch(`${API_BASE}/admin/sources?action=audit`, {
    headers: authHeaders(),
  });

  if (!response.ok) {
    throw new Error('Failed to fetch audit log');
  }

  const data = await response.json();
  return data.entries;
}

// ============ Blog Posts (Admin) ============

export interface AdminPost {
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

export interface AdminPostsResponse {
  posts: AdminPost[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export async function fetchAdminPosts(params: {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
} = {}): Promise<AdminPostsResponse> {
  const searchParams = new URLSearchParams();
  if (params.page) searchParams.set('page', params.page.toString());
  if (params.limit) searchParams.set('limit', params.limit.toString());
  if (params.status) searchParams.set('status', params.status);
  if (params.search) searchParams.set('search', params.search);

  const response = await fetch(`${API_BASE}/admin/posts?${searchParams.toString()}`, {
    headers: authHeaders(),
  });

  return handleResponse(response);
}

export async function fetchAdminPostById(id: number): Promise<AdminPost> {
  const response = await fetch(`${API_BASE}/admin/posts/${id}`, {
    headers: authHeaders(),
  });

  if (!response.ok) {
    throw new Error('Post not found');
  }

  return response.json();
}

export async function createPost(post: {
  title: string;
  content: string;
  excerpt?: string;
  featured_image?: string;
  status?: 'draft' | 'published';
}): Promise<AdminPost> {
  const response = await fetch(`${API_BASE}/admin/posts`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(post),
  });

  return handleResponse(response);
}

export async function updatePost(id: number, updates: {
  title?: string;
  content?: string;
  excerpt?: string;
  featured_image?: string;
  status?: 'draft' | 'published';
}): Promise<AdminPost> {
  const response = await fetch(`${API_BASE}/admin/posts/${id}`, {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify(updates),
  });

  return handleResponse(response);
}

export async function publishPost(id: number): Promise<AdminPost> {
  const response = await fetch(`${API_BASE}/admin/posts/${id}`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ action: 'publish' }),
  });

  return handleResponse(response);
}

export async function unpublishPost(id: number): Promise<AdminPost> {
  const response = await fetch(`${API_BASE}/admin/posts/${id}`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ action: 'unpublish' }),
  });

  return handleResponse(response);
}

export async function deletePost(id: number): Promise<void> {
  const response = await fetch(`${API_BASE}/admin/posts/${id}`, {
    method: 'DELETE',
    headers: authHeaders(),
  });

  await handleResponse(response);
}
