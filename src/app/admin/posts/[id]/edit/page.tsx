'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import {
  fetchAdminPostById,
  createPost,
  updatePost,
  publishPost,
  AdminPost,
} from '@/services/admin-service';

export default function EditPostPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id ? parseInt(params.id as string, 10) : null;
  const isNew = !id;

  const [post, setPost] = useState<AdminPost | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    excerpt: '',
    featured_image: '',
    status: 'draft' as 'draft' | 'published',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadPost = useCallback(async () => {
    if (!id) {
      setLoading(false);
      return;
    }
    try {
      const data = await fetchAdminPostById(id);
      setPost(data);
      setFormData({
        title: data.title,
        content: data.content,
        excerpt: data.excerpt || '',
        featured_image: data.featured_image || '',
        status: data.status,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load post');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadPost();
  }, [loadPost]);

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.content.trim()) {
      setError('Title and content are required');
      return;
    }
    setSaving(true);
    setError('');
    try {
      if (isNew) {
        await createPost(formData);
        setSuccess('Post created successfully');
      } else {
        await updatePost(id, formData);
        setSuccess('Post updated successfully');
      }
      setTimeout(() => router.push('/admin/posts'), 1000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save post');
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    if (!id) return;
    if (!formData.title.trim() || !formData.content.trim()) {
      setError('Title and content are required before publishing');
      return;
    }
    if (!window.confirm('Publish this post?')) return;
    setSaving(true);
    try {
      // First save if there are unsaved changes
      if (post && (post.title !== formData.title || post.content !== formData.content)) {
        await updatePost(id, formData);
      }
      await publishPost(id);
      setSuccess('Post published successfully!');
      setTimeout(() => router.push('/admin/posts'), 1000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to publish post');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  if (!isNew && !post) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="bg-red-50 border border-red-200 p-4 rounded text-red-700 text-sm">
          {error || 'Post not found'}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{isNew ? 'New Post' : 'Edit Post'}</h1>
        <p className="text-gray-600">
          {isNew ? 'Create a new blog post.' : 'Edit the post details.'}
        </p>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded text-sm">
          {error}
        </div>
      )}

      {success && (
        <div className="p-3 bg-green-50 border border-green-200 text-green-700 rounded text-sm">
          {success}
        </div>
      )}

      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <form onSubmit={handleSave} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Title
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => handleChange('title', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
              placeholder="Enter post title"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Excerpt (optional)
            </label>
            <textarea
              rows={3}
              value={formData.excerpt}
              onChange={(e) => handleChange('excerpt', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
              placeholder="Short summary for listings (auto-generated from content if empty)"
            />
            <p className="mt-1 text-xs text-gray-500">Shown on blog listing page. Max 300 characters recommended.</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Featured Image URL (optional)
            </label>
            <input
              type="url"
              value={formData.featured_image}
              onChange={(e) => handleChange('featured_image', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
              placeholder="https://example.com/image.jpg"
            />
            <p className="mt-1 text-xs text-gray-500">Displayed at the top of the post.</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Content (HTML)
            </label>
            <div className="space-y-2">
              <textarea
                required
                rows={20}
                value={formData.content}
                onChange={(e) => handleChange('content', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none font-mono text-sm"
                placeholder="Write your post content using HTML..."
              />
              <div className="border border-gray-200 rounded-md p-3 bg-gray-50 max-h-96 overflow-y-auto prose prose-sm max-w-none">
                <div dangerouslySetInnerHTML={{ __html: formData.content }} />
              </div>
              <p className="text-xs text-gray-500">Preview (HTML rendered above, edit in textarea)</p>
            </div>
          </div>

          <div className="pt-4 border-t border-gray-200">
            <div className="flex items-center gap-4">
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                {saving ? 'Saving...' : isNew ? 'Create Post' : 'Save Changes'}
              </button>
              {isNew ? (
                <button
                  type="button"
                  onClick={handlePublish}
                  disabled={saving || !formData.title.trim() || !formData.content.trim()}
                  className="px-6 py-2 bg-green-600 text-white font-medium rounded-md hover:bg-green-700 disabled:opacity-50 transition-colors"
                >
                  {saving ? 'Publishing...' : 'Create & Publish'}
                </button>
              ) : post?.status === 'draft' ? (
                <button
                  type="button"
                  onClick={handlePublish}
                  disabled={saving || !formData.title.trim() || !formData.content.trim()}
                  className="px-6 py-2 bg-green-600 text-white font-medium rounded-md hover:bg-green-700 disabled:opacity-50 transition-colors"
                >
                  {saving ? 'Publishing...' : 'Publish Post'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => router.push('/admin/posts')}
                  className="px-6 py-2 bg-gray-600 text-white font-medium rounded-md hover:bg-gray-700 transition-colors"
                >
                  Back to Posts
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}