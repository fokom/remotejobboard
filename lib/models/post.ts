import { prepare, execute } from '../db';

export interface Post {
  id: number;
  title: string;
  slug: string;
  content: string;
  excerpt: string | null;
  featured_image: string | null;
  author_id: number;
  author_email?: string;
  status: 'draft' | 'published';
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface PaginatedPostsResult {
  posts: Post[];
  total: number;
  limit: number;
  offset: number;
}

export interface PostFilters {
  limit?: number;
  offset?: number;
  search?: string;
  status?: 'draft' | 'published';
}

function rowToPost(row: Record<string, unknown>): Post {
  return {
    id: row.id as number,
    title: row.title as string,
    slug: row.slug as string,
    content: row.content as string,
    excerpt: row.excerpt as string | null,
    featured_image: row.featured_image as string | null,
    author_id: row.author_id as number,
    author_email: row.author_email as string | undefined,
    status: row.status as 'draft' | 'published',
    published_at: row.published_at as string | null,
    created_at: row.created_at as string,
    updated_at: row.updated_at as string,
  };
}

function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function ensureUniqueSlug(baseSlug: string, excludeId?: number): Promise<string> {
  return new Promise(async (resolve) => {
    let slug = baseSlug;
    let counter = 1;

    while (true) {
      const stmt = prepare('SELECT id FROM posts WHERE slug = ?' + (excludeId ? ' AND id != ?' : ''));
      const existing = excludeId
        ? await stmt.get(slug, excludeId)
        : await stmt.get(slug);

      if (!existing) {
        resolve(slug);
        return;
      }

      slug = `${baseSlug}-${counter}`;
      counter++;
    }
  });
}

export const PostModel = {
  createTable: async () => {
    await execute(`
      CREATE TABLE IF NOT EXISTS posts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        slug TEXT NOT NULL UNIQUE,
        content TEXT NOT NULL,
        excerpt TEXT,
        featured_image TEXT,
        author_id INTEGER NOT NULL,
        status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
        published_at DATETIME,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (author_id) REFERENCES admins(id)
      )
    `);
    await execute(`CREATE INDEX IF NOT EXISTS idx_posts_slug ON posts(slug)`);
    await execute(`CREATE INDEX IF NOT EXISTS idx_posts_status ON posts(status)`);
    await execute(`CREATE INDEX IF NOT EXISTS idx_posts_published_at ON posts(published_at)`);
  },

  findAll: async (filters: PostFilters = {}): Promise<PaginatedPostsResult> => {
    const { limit = 10, offset = 0, search = '', status = 'published' } = filters;

    const conditions: string[] = [];
    const params: unknown[] = [];

    if (status) {
      conditions.push('status = ?');
      params.push(status);
    }

    if (search) {
      conditions.push('(title LIKE ? OR content LIKE ? OR excerpt LIKE ?)');
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const orderBy = status === 'published' ? 'published_at' : 'created_at';
    params.push(limit, offset);

    const postsStmt = prepare(`
      SELECT p.*, a.email as author_email
      FROM posts p
      LEFT JOIN admins a ON p.author_id = a.id
      ${whereClause}
      ORDER BY ${orderBy} DESC
      LIMIT ? OFFSET ?
    `);

    const countStmt = prepare(`
      SELECT COUNT(*) as count FROM posts
      ${whereClause}
    `);

    const [posts, countResult] = await Promise.all([
      postsStmt.all(...params),
      countStmt.get(...params.slice(0, -2)),
    ]);

    return {
      posts: (posts as Record<string, unknown>[]).map(rowToPost),
      total: (countResult?.count as number) || 0,
      limit,
      offset,
    };
  },

  findBySlug: async (slug: string): Promise<Post | null> => {
    const stmt = prepare(`
      SELECT p.*, a.email as author_email
      FROM posts p
      LEFT JOIN admins a ON p.author_id = a.id
      WHERE p.slug = ? AND p.status = 'published'
    `);
    const row = await stmt.get(slug) as Record<string, unknown> | null;
    return row ? rowToPost(row) : null;
  },

  findById: async (id: number): Promise<Post | null> => {
    const stmt = prepare(`
      SELECT p.*, a.email as author_email
      FROM posts p
      LEFT JOIN admins a ON p.author_id = a.id
      WHERE p.id = ?
    `);
    const row = await stmt.get(id) as Record<string, unknown> | null;
    return row ? rowToPost(row) : null;
  },

  countByStatus: async (status: 'draft' | 'published'): Promise<number> => {
    const stmt = prepare('SELECT COUNT(*) as count FROM posts WHERE status = ?');
    const result = await stmt.get(status);
    return (result?.count as number) || 0;
  },

  create: async (post: {
    title: string;
    content: string;
    excerpt?: string;
    featured_image?: string;
    author_id: number;
    status?: 'draft' | 'published';
  }): Promise<Post> => {
    const baseSlug = generateSlug(post.title);
    const slug = await ensureUniqueSlug(baseSlug);

    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
    const publishedAt = post.status === 'published' ? now : null;

    const stmt = prepare(`
      INSERT INTO posts (title, slug, content, excerpt, featured_image, author_id, status, published_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const result = await stmt.run(
      post.title,
      slug,
      post.content,
      post.excerpt || '',
      post.featured_image || '',
      post.author_id,
      post.status || 'draft',
      publishedAt
    );

    return PostModel.findById(result.lastInsertRowid) as Promise<Post>;
  },

  update: async (id: number, updates: {
    title?: string;
    content?: string;
    excerpt?: string;
    featured_image?: string;
    status?: 'draft' | 'published';
  }): Promise<Post | null> => {
    const current = await PostModel.findById(id);
    if (!current) return null;

    const fields: string[] = [];
    const values: unknown[] = [];
    const allowed = ['title', 'content', 'excerpt', 'featured_image', 'status'];

    for (const [key, value] of Object.entries(updates)) {
      if (allowed.includes(key) && value !== undefined) {
        fields.push(`${key} = ?`);
        values.push(value);
      }
    }

    if (updates.title) {
      const baseSlug = generateSlug(updates.title);
      const slug = await ensureUniqueSlug(baseSlug, id);
      fields.push('slug = ?');
      values.push(slug);
    }

    if (updates.status === 'published' && current.status !== 'published') {
      const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
      fields.push('published_at = ?');
      values.push(now);
    } else if (updates.status === 'draft' && current.status === 'published') {
      fields.push('published_at = NULL');
    }

    if (fields.length === 0) return current;

    fields.push('updated_at = CURRENT_TIMESTAMP');
    values.push(id);

    const stmt = prepare(`UPDATE posts SET ${fields.join(', ')} WHERE id = ?`);
    await stmt.run(...values);

    return PostModel.findById(id);
  },

  publish: async (id: number): Promise<Post | null> => {
    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
    const stmt = prepare(`
      UPDATE posts
      SET status = 'published', published_at = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND status = 'draft'
    `);
    await stmt.run(now, id);
    return PostModel.findById(id);
  },

  unpublish: async (id: number): Promise<Post | null> => {
    const stmt = prepare(`
      UPDATE posts
      SET status = 'draft', published_at = NULL, updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND status = 'published'
    `);
    await stmt.run(id);
    return PostModel.findById(id);
  },

  delete: async (id: number): Promise<{ changes: number }> => {
    const stmt = prepare('DELETE FROM posts WHERE id = ?');
    return stmt.run(id);
  },
};

export default PostModel;