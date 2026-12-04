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