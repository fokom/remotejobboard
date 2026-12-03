'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import {
  fetchJobById,
  updateJob,
  publishJob,
  rejectJob,
  JobDetail,
} from '@/services/admin-service';

export default function EditJobPage() {
  const router = useRouter();
  const params = useParams();
  const id = parseInt(params.id as string, 10);

  const [job, setJob] = useState<JobDetail | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    company: '',
    location: '',
    description: '',
    application_url: '',
    source: '',
    source_url: '',
    company_description: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [findingUrl, setFindingUrl] = useState(false);

  const loadJob = useCallback(async () => {
    try {
      const data = await fetchJobById(id);
      setJob(data);
      setFormData({
        title: data.title,
        company: data.company,
        location: data.location,
        description: data.description,
        application_url: data.application_url,
        source: data.source,
        source_url: data.source_url,
        company_description: data.company_description || '',
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load job');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadJob();
  }, [loadJob]);

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleFindApplicationUrl = async () => {
    if (!formData.title || !formData.company) {
      setError('Please enter job title and company first');
      return;
    }

    setFindingUrl(true);
    setError('');

    try {
      // Construct search query for the company's careers page with the job title
      const query = encodeURIComponent(`${formData.company} careers ${formData.title} apply`);
      const searchUrl = `https://www.google.com/search?q=${query}`;

      // Open in new tab - user can then find and copy the direct apply link
      window.open(searchUrl, '_blank');

      setSuccess('Opened search for direct application link. Copy the URL and paste it in the Application URL field.');
    } catch {
      setError('Failed to open search. Please try manually.');
    } finally {
      setFindingUrl(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await updateJob(id, formData);
      setSuccess('Job updated successfully');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save job');
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    if (!window.confirm('Publish this job to the public board?')) return;
    setSaving(true);
    try {
      await publishJob(id);
      setSuccess('Job published successfully!');
      setTimeout(() => router.push('/admin/review'), 1000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to publish job');
    } finally {
      setSaving(false);
    }
  };

  const handleReject = async () => {
    if (!window.confirm('Reject this job?')) return;
    setSaving(true);
    try {
      await rejectJob(id);
      setSuccess('Job rejected.');
      setTimeout(() => router.push('/admin/review'), 1000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reject job');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-500">Loading job...</p>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="bg-red-50 border border-red-200 p-4 rounded text-red-700 text-sm">
          {error || 'Job not found'}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Review & Edit Job</h1>
        <p className="text-gray-600">
          Edit the job details before publishing to the public board.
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
        <form onSubmit={handleSave} className="space-y-4">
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
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Company
            </label>
            <input
              type="text"
              required
              value={formData.company}
              onChange={(e) => handleChange('company', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Company Description
            </label>
            <div className="space-y-2">
              <textarea
                rows={4}
                value={formData.company_description}
                onChange={(e) => handleChange('company_description', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none font-mono text-sm"
                placeholder="Optional: Brief description of the company (shown on Companies page)"
              />
              <p className="text-xs text-gray-500">
                This description will be displayed on the public Companies page when this job is published.
              </p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Location
            </label>
            <input
              type="text"
              required
              value={formData.location}
              onChange={(e) => handleChange('location', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <div className="space-y-2">
              <textarea
                required
                rows={6}
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none font-mono text-sm"
              />
              <div className="border border-gray-200 rounded-md p-3 bg-gray-50 max-h-60 overflow-y-auto prose prose-sm max-w-none">
                <div dangerouslySetInnerHTML={{ __html: formData.description }} />
              </div>
              <p className="text-xs text-gray-500">Preview (HTML rendered above, edit in textarea)</p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Application URL
            </label>
            <div className="flex gap-2">
              <input
                type="url"
                required
                value={formData.application_url}
                onChange={(e) => handleChange('application_url', e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
                placeholder="https://company.com/careers/job-id"
              />
              <button
                type="button"
                onClick={handleFindApplicationUrl}
                disabled={findingUrl || saving || !formData.title || !formData.company}
                className="px-4 py-2 bg-amber-600 text-white font-medium rounded-md hover:bg-amber-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
                title="Search for direct application link on company careers page"
              >
                {findingUrl ? 'Searching...' : 'Find Apply Link'}
              </button>
            </div>
            <p className="mt-1 text-xs text-gray-500">
              Uses Google search to find the company&apos;s careers page for this role. Copy the direct apply URL from results.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Source
              </label>
              <input
                type="text"
                required
                value={formData.source}
                onChange={(e) => handleChange('source', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Source URL
              </label>
              <input
                type="url"
                required
                value={formData.source_url}
                onChange={(e) => handleChange('source_url', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-6 flex items-center gap-4">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
            <button
              onClick={handlePublish}
              disabled={saving}
              className="px-6 py-2 bg-green-600 text-white font-medium rounded-md hover:bg-green-700 disabled:opacity-50 transition-colors"
            >
              {saving ? 'Publishing...' : 'Publish to Public Board'}
            </button>
            <button
              onClick={handleReject}
              disabled={saving}
              type="button"
              className="px-6 py-2 bg-red-600 text-white font-medium rounded-md hover:bg-red-700 disabled:opacity-50 transition-colors"
            >
              {saving ? 'Rejecting...' : 'Reject Job'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
