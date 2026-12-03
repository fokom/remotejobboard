'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  fetchUnverifiedJobsPaginated,
  fetchUnverifiedSources,
  bulkPublishJobs,
  bulkDeleteJobs,
  bulkRejectJobs,
  UnverifiedJob,
  PaginatedJobsResponse,
} from '@/services/admin-service';
import Link from 'next/link';

const REGIONS = [
  { value: '', label: 'All Regions' },
  { value: 'Worldwide', label: 'Worldwide / Anywhere' },
  { value: 'Remote', label: 'Remote (Generic)' },
  { value: 'APAC', label: 'APAC (Asia-Pacific)' },
  { value: 'EMEA', label: 'EMEA (Europe, Middle East, Africa)' },
  { value: 'Africa', label: 'Africa' },
  { value: 'North America', label: 'North America' },
  { value: 'South America', label: 'South America' },
  { value: 'Europe', label: 'Europe' },
  { value: 'Asia', label: 'Asia' },
  { value: 'US', label: 'United States' },
  { value: 'UK', label: 'United Kingdom' },
  { value: 'Canada', label: 'Canada' },
  { value: 'Australia', label: 'Australia' },
  { value: 'Germany', label: 'Germany' },
  { value: 'Singapore', label: 'Singapore' },
];

const PAGE_SIZE = 50;

export default function ReviewPage() {
  const [jobs, setJobs] = useState<UnverifiedJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Pagination & filters
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [search, setSearch] = useState('');
  const [sourceFilter, setSourceFilter] = useState('');
  const [regionFilter, setRegionFilter] = useState('');
  const [sources, setSources] = useState<string[]>([]);

  // Selection
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [selectAll, setSelectAll] = useState(false);

  // Bulk actions
  const [bulkLoading, setBulkLoading] = useState(false);

  // Debounced search
  const [debouncedSearch, setDebouncedSearch] = useState('');

  // Description preview modal
  const [previewJob, setPreviewJob] = useState<UnverifiedJob | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const loadJobs = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data: PaginatedJobsResponse = await fetchUnverifiedJobsPaginated({
        page,
        limit: PAGE_SIZE,
        search: debouncedSearch,
        source: sourceFilter,
        region: regionFilter,
      });
      setJobs(data.jobs);
      setTotalPages(data.pagination.totalPages);
      setTotalCount(data.pagination.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load jobs');
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, sourceFilter, regionFilter]);

  const loadSources = useCallback(async () => {
    try {
      const data = await fetchUnverifiedSources();
      setSources(data);
    } catch (err) {
      console.error('Failed to load sources:', err);
    }
  }, []);

  useEffect(() => {
    loadJobs();
    loadSources();
  }, [loadJobs, loadSources]);

  // Selection handlers
  const toggleSelectAll = () => {
    if (selectAll) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(jobs.map(j => j.id)));
    }
    setSelectAll(!selectAll);
  };

  const toggleSelectJob = (id: number) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
    setSelectAll(newSelected.size === jobs.length && jobs.length > 0);
  };

  const clearSelection = () => {
    setSelectedIds(new Set());
    setSelectAll(false);
  };

  // Bulk actions
  const handleBulkPublish = async () => {
    if (!selectedIds.size) return;
    if (!window.confirm(`Publish ${selectedIds.size} selected job(s) to the public board?`)) return;

    setBulkLoading(true);
    setError('');
    setSuccess('');
    try {
      const result = await bulkPublishJobs(Array.from(selectedIds));
      setSuccess(`Successfully published ${result.published} job(s).`);
      clearSelection();
      loadJobs();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to publish jobs');
    } finally {
      setBulkLoading(false);
    }
  };

  const handleBulkReject = async () => {
    if (!selectedIds.size) return;
    if (!window.confirm(`Reject ${selectedIds.size} selected job(s)? They will be moved to the Rejected Jobs tab.`)) return;

    setBulkLoading(true);
    setError('');
    setSuccess('');
    try {
      const result = await bulkRejectJobs(Array.from(selectedIds));
      setSuccess(`Successfully rejected ${result.rejected} job(s).`);
      clearSelection();
      loadJobs();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reject jobs');
    } finally {
      setBulkLoading(false);
    }
  };

  const handleBulkDelete = async () => {
    if (!selectedIds.size) return;
    if (!window.confirm(`Delete ${selectedIds.size} selected job(s) permanently? This cannot be undone.`)) return;

    setBulkLoading(true);
    setError('');
    setSuccess('');
    try {
      const result = await bulkDeleteJobs(Array.from(selectedIds));
      setSuccess(`Successfully deleted ${result.deleted} job(s).`);
      clearSelection();
      loadJobs();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete jobs');
    } finally {
      setBulkLoading(false);
    }
  };

  // Pagination helpers
  const goToPage = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
      clearSelection();
    }
  };

  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;
    let start = Math.max(1, page - Math.floor(maxVisible / 2));
    let end = start + maxVisible - 1;

    if (end > totalPages) {
      end = totalPages;
      start = Math.max(1, end - maxVisible + 1);
    }

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  };

  const startIndex = (page - 1) * PAGE_SIZE + 1;
  const endIndex = Math.min(page * PAGE_SIZE, totalCount);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Review Unverified Jobs</h1>
        <p className="text-gray-600">
          Review, filter, and bulk-manage fetched jobs before publishing to the public board.
        </p>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded text-sm flex items-center justify-between">
          <span>{error}</span>
          <button onClick={() => setError('')} className="text-red-500 hover:text-red-700 font-bold text-lg leading-none">&times;</button>
        </div>
      )}

      {success && (
        <div className="p-3 bg-green-50 border border-green-200 text-green-700 rounded text-sm flex items-center justify-between">
          <span>{success}</span>
          <button onClick={() => setSuccess('')} className="text-green-500 hover:text-green-700 font-bold text-lg leading-none">&times;</button>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          {/* Search */}
          <div className="lg:col-span-2 sm:col-span-2">
            <label htmlFor="search" className="block text-xs font-medium text-gray-600 mb-1">Search</label>
            <div className="relative">
              <input
                id="search"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by title, company, or location..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>

          {/* Source Filter */}
          <div>
            <label htmlFor="source-filter" className="block text-xs font-medium text-gray-600 mb-1">Source</label>
            <select
              id="source-filter"
              value={sourceFilter}
              onChange={(e) => { setSourceFilter(e.target.value); setPage(1); }}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
            >
              <option value="">All Sources</option>
              {sources.map((source) => (
                <option key={source} value={source}>{source}</option>
              ))}
            </select>
          </div>

          {/* Region Filter */}
          <div>
            <label htmlFor="region-filter" className="block text-xs font-medium text-gray-600 mb-1">Region / Remote Type</label>
            <select
              id="region-filter"
              value={regionFilter}
              onChange={(e) => { setRegionFilter(e.target.value); setPage(1); }}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
            >
              {REGIONS.map((region) => (
                <option key={region.value} value={region.value}>{region.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Active filters indicator */}
        {(debouncedSearch || sourceFilter || regionFilter) && (
          <div className="mt-3 flex flex-wrap gap-2">
            {debouncedSearch && (
              <span className="inline-flex items-center px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded">
                Search: <span className="font-medium ml-1">{debouncedSearch}</span>
                <button onClick={() => { setSearch(''); setDebouncedSearch(''); setPage(1); }} className="ml-1 hover:text-blue-900">&times;</button>
              </span>
            )}
            {sourceFilter && (
              <span className="inline-flex items-center px-2 py-1 text-xs bg-green-100 text-green-700 rounded">
                Source: <span className="font-medium ml-1">{sourceFilter}</span>
                <button onClick={() => { setSourceFilter(''); setPage(1); }} className="ml-1 hover:text-green-900">&times;</button>
              </span>
            )}
            {regionFilter && (
              <span className="inline-flex items-center px-2 py-1 text-xs bg-purple-100 text-purple-700 rounded">
                Region: <span className="font-medium ml-1">{REGIONS.find(r => r.value === regionFilter)?.label || regionFilter}</span>
                <button onClick={() => { setRegionFilter(''); setPage(1); }} className="ml-1 hover:text-purple-900">&times;</button>
              </span>
            )}
            <button
              onClick={() => { setSearch(''); setDebouncedSearch(''); setSourceFilter(''); setRegionFilter(''); setPage(1); }}
              className="text-xs text-gray-500 hover:text-gray-700"
            >
              Clear all
            </button>
          </div>
        )}
      </div>

      {/* Bulk Action Bar */}
      {selectedIds.size > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="text-sm text-blue-800">
            <span className="font-medium">{selectedIds.size}</span> job(s) selected
            <button onClick={clearSelection} className="ml-3 text-blue-600 hover:text-blue-800 underline">Clear selection</button>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleBulkPublish}
              disabled={bulkLoading}
              className="px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-md hover:bg-green-700 disabled:opacity-50 transition-colors whitespace-nowrap"
            >
              {bulkLoading ? 'Publishing...' : `Publish Selected (${selectedIds.size})`}
            </button>
            <button
              onClick={handleBulkReject}
              disabled={bulkLoading}
              className="px-4 py-2 bg-amber-600 text-white text-sm font-medium rounded-md hover:bg-amber-700 disabled:opacity-50 transition-colors whitespace-nowrap"
            >
              {bulkLoading ? 'Rejecting...' : `Reject Selected (${selectedIds.size})`}
            </button>
            <button
              onClick={handleBulkDelete}
              disabled={bulkLoading}
              className="px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-md hover:bg-red-700 disabled:opacity-50 transition-colors whitespace-nowrap"
            >
              {bulkLoading ? 'Deleting...' : `Delete Selected (${selectedIds.size})`}
            </button>
          </div>
        </div>
      )}

      {/* Jobs Table */}
      {loading ? (
        <div className="bg-white border border-gray-200 rounded-lg p-8 text-center">
          <p className="text-gray-500">Loading jobs...</p>
        </div>
      ) : jobs.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-lg p-8 text-center">
          <p className="text-gray-500">No unverified jobs found matching your criteria.</p>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden lg:block bg-white border border-gray-200 rounded-lg overflow-x-auto">
            <table className="w-full text-left min-w-[900px]">
              <thead className="bg-gray-50">
                <tr>
                  <th className="w-12 py-3 px-4 text-center whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={selectAll}
                      onChange={toggleSelectAll}
                      className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                      aria-label="Select all jobs on this page"
                    />
                  </th>
                  <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase whitespace-nowrap">Title</th>
                  <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase whitespace-nowrap">Company</th>
                  <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase whitespace-nowrap">Location</th>
                  <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase whitespace-nowrap">Source</th>
                  <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase whitespace-nowrap">Posted</th>
                  <th className="w-40 py-3 px-4 text-xs font-semibold text-gray-600 uppercase text-center whitespace-nowrap">Action</th>
                </tr>
              </thead>
              <tbody>
                {jobs.map((job) => (
                  <tr key={job.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 text-center whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={selectedIds.has(job.id)}
                        onChange={() => toggleSelectJob(job.id)}
                        className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                        aria-label={`Select job ${job.id}`}
                      />
                    </td>
                    <td className="py-3 px-4 text-gray-900 font-medium max-w-[200px] truncate" title={job.title}>{job.title}</td>
                    <td className="py-3 px-4 text-gray-600 max-w-[150px] truncate" title={job.company}>{job.company}</td>
                    <td className="py-3 px-4 text-gray-600 max-w-[150px] truncate" title={job.location}>{job.location}</td>
                    <td className="py-3 px-4 text-gray-600 text-sm max-w-[120px] truncate" title={job.source}>{job.source}</td>
                    <td className="py-3 px-4 text-gray-500 text-sm whitespace-nowrap">
                      {new Date(job.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="py-3 px-4 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-2 whitespace-nowrap">
                        <button
                          onClick={() => setPreviewJob(job)}
                          className="text-gray-600 hover:text-gray-800 font-medium text-sm"
                          title="View description"
                        >
                          View
                        </button>
                        <Link
                          href={`/admin/edit/${job.id}`}
                          className="text-blue-600 hover:text-blue-800 font-medium text-sm"
                        >
                          Review
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card View */}
          <div className="lg:hidden space-y-3">
            {jobs.map((job) => (
              <div key={job.id} className="bg-white border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={selectedIds.has(job.id)}
                    onChange={() => toggleSelectJob(job.id)}
                    className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500 mt-0.5 flex-shrink-0"
                    aria-label={`Select job ${job.id}`}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-medium text-gray-900 truncate pr-2">{job.title}</h4>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <button
                          onClick={() => setPreviewJob(job)}
                          className="text-gray-600 hover:text-gray-800 font-medium text-sm px-2 py-1"
                          title="View description"
                        >
                          View
                        </button>
                        <Link
                          href={`/admin/edit/${job.id}`}
                          className="text-blue-600 hover:text-blue-800 font-medium text-sm px-2 py-1"
                        >
                          Review
                        </Link>
                      </div>
                    </div>
                    <div className="mt-2 space-y-1 text-sm text-gray-600">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-gray-900">{job.company}</span>
                        <span className="text-gray-400">•</span>
                        <span>{job.location}</span>
                        <span className="text-gray-400">•</span>
                        <span className="text-xs bg-gray-100 px-2 py-0.5 rounded">{job.source}</span>
                      </div>
                      <div className="text-gray-500">
                        Posted: {new Date(job.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mt-4 p-4 bg-white border border-gray-200 rounded-lg">
              <div className="text-sm text-gray-600">
                Showing <span className="font-medium">{startIndex}</span>–<span className="font-medium">{endIndex}</span> of <span className="font-medium">{totalCount}</span> jobs
              </div>
              <nav className="flex items-center gap-1" aria-label="Pagination">
                <button
                  onClick={() => goToPage(page - 1)}
                  disabled={page === 1}
                  className="px-3 py-1.5 text-sm font-medium text-gray-600 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  aria-label="Previous page"
                >
                  Previous
                </button>
                {getPageNumbers().map((p) => (
                  <button
                    key={p}
                    onClick={() => goToPage(p)}
                    className={`px-3 py-1.5 text-sm font-medium rounded-md ${
                      p === page
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-600 bg-white border border-gray-300 hover:bg-gray-50'
                    }`}
                    aria-label={`Page ${p}`}
                    aria-current={p === page ? 'page' : undefined}
                  >
                    {p}
                  </button>
                ))}
                <button
                  onClick={() => goToPage(page + 1)}
                  disabled={page === totalPages}
                  className="px-3 py-1.5 text-sm font-medium text-gray-600 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  aria-label="Next page"
                >
                  Next
                </button>
              </nav>
            </div>
          )}
        </>
      )}

      {/* Description Preview Modal */}
      {previewJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => setPreviewJob(null)}>
          <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[80vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 truncate pr-4">{previewJob.title}</h3>
              <button
                onClick={() => setPreviewJob(null)}
                className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
                aria-label="Close preview"
              >
                &times;
              </button>
            </div>
            <div className="p-4 max-h-[60vh] overflow-y-auto prose prose-sm max-w-none">
              <div className="mb-4 text-sm text-gray-600">
                <span className="font-medium">Company:</span> {previewJob.company} &nbsp;|&nbsp;
                <span className="font-medium">Location:</span> {previewJob.location} &nbsp;|&nbsp;
                <span className="font-medium">Source:</span> {previewJob.source}
              </div>
              <div dangerouslySetInnerHTML={{ __html: previewJob.description }} />
            </div>
            <div className="p-4 border-t border-gray-200 bg-gray-50 flex justify-end">
              <button
                onClick={() => setPreviewJob(null)}
                className="px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}