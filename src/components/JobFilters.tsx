'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { JobsResponse, Job } from '@/services/job-service';
import JobCard from '@/components/JobCard';

const CATEGORIES = [
  { value: '', label: 'All Categories' },
  { value: 'software', label: 'Software Engineering' },
  { value: 'design', label: 'Design & Creative' },
  { value: 'marketing', label: 'Marketing' },
  { value: 'sales', label: 'Sales' },
  { value: 'support', label: 'Customer Support' },
  { value: 'devops', label: 'DevOps & Infrastructure' },
  { value: 'data', label: 'Data Science & Analytics' },
  { value: 'product', label: 'Product Management' },
  { value: 'hr', label: 'HR & Recruiting' },
  { value: 'finance', label: 'Finance & Legal' },
  { value: 'writing', label: 'Writing & Content' },
  { value: 'other', label: 'Other' },
];

const REMOTE_TYPES = [
  { value: '', label: 'All Remote Types' },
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

const JOB_TYPES = [
  { value: '', label: 'All Job Types' },
  { value: 'full_time', label: 'Full Time' },
  { value: 'part_time', label: 'Part Time' },
  { value: 'contract', label: 'Contract' },
  { value: 'freelance', label: 'Freelance' },
  { value: 'internship', label: 'Internship' },
];

interface JobFiltersProps {
  initialJobs: Job[];
  initialTotal: number;
}

export default function JobFilters({ initialJobs, initialTotal }: JobFiltersProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const [jobs, setJobs] = useState<Job[]>(initialJobs);
  const [total, setTotal] = useState<number>(initialTotal);
  const [loading, setLoading] = useState(false);

  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [remoteType, setRemoteType] = useState(searchParams.get('remote') || '');
  const [jobType, setJobType] = useState(searchParams.get('job_type') || '');
  const [page, setPage] = useState(1);

  const PAGE_SIZE = 20;

  const fetchJobsData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('q', search);
      if (category) params.set('category', category);
      if (remoteType) params.set('remote', remoteType);
      if (jobType) params.set('job_type', jobType);
      params.set('limit', String(PAGE_SIZE));
      params.set('offset', String((page - 1) * PAGE_SIZE));

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/jobs?${params}`, {
        cache: 'no-store',
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch jobs: ${response.status}`);
      }

      const data: JobsResponse = await response.json();
      setJobs(data.jobs);
      setTotal(data.total);
    } catch {
    } finally {
      setLoading(false);
    }
  }, [search, category, remoteType, jobType, page]);

  // Update URL when filters change
  useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.set('q', search);
    if (category) params.set('category', category);
    if (remoteType) params.set('remote', remoteType);
    if (jobType) params.set('job_type', jobType);
    if (page > 1) params.set('page', String(page));
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  }, [search, category, remoteType, jobType, page, router, pathname]);

  // Fetch jobs when filters change (debounced for search)
  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      fetchJobsData();
    }, search ? 300 : 0);
    return () => clearTimeout(timer);
  }, [search, category, remoteType, jobType, fetchJobsData]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
  };

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setCategory(e.target.value);
    setPage(1);
  };

  const handleRemoteTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setRemoteType(e.target.value);
    setPage(1);
  };

  const handleJobTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setJobType(e.target.value);
    setPage(1);
  };

  const clearFilters = () => {
    setSearch('');
    setCategory('');
    setRemoteType('');
    setJobType('');
    setPage(1);
  };

  const hasActiveFilters = search || category || remoteType || jobType;

  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <div className="space-y-6">
      {/* Search & Filters Bar */}
      <div className="bg-white border border-gray-200 rounded-lg p-4 sm:p-6">
        {/* Search Input */}
        <div className="mb-6">
          <label htmlFor="job-search" className="sr-only">Search jobs</label>
          <div className="relative max-w-md sm:max-w-xl lg:max-w-2xl">
            <input
              id="job-search"
              type="search"
              value={search}
              onChange={handleSearchChange}
              placeholder="Search by title, company, keyword..."
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-base"
              autoComplete="off"
            />
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>

        {/* Filter Dropdowns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 items-end">
          <div>
            <label htmlFor="category-filter" className="block text-xs font-medium text-gray-600 mb-1">Category</label>
            <select
              id="category-filter"
              value={category}
              onChange={handleCategoryChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white text-sm"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>{cat.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="remote-filter" className="block text-xs font-medium text-gray-600 mb-1">Remote Type</label>
            <select
              id="remote-filter"
              value={remoteType}
              onChange={handleRemoteTypeChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white text-sm"
            >
              {REMOTE_TYPES.map((rt) => (
                <option key={rt.value} value={rt.value}>{rt.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="jobtype-filter" className="block text-xs font-medium text-gray-600 mb-1">Job Type</label>
            <select
              id="jobtype-filter"
              value={jobType}
              onChange={handleJobTypeChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white text-sm"
            >
              {JOB_TYPES.map((jt) => (
                <option key={jt.value} value={jt.value}>{jt.label}</option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={clearFilters}
              disabled={!hasActiveFilters}
              className="w-full sm:w-auto px-4 py-2 text-sm font-medium text-gray-600 bg-gray-50 border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Clear Filters
            </button>
          </div>
        </div>

        {/* Active Filters Tags */}
        {hasActiveFilters && (
          <div className="mt-4 flex flex-wrap gap-2">
            {search && (
              <span className="inline-flex items-center px-3 py-1 text-sm bg-blue-100 text-blue-800 rounded-full">
                Search: <span className="font-medium ml-1">{search}</span>
                <button onClick={() => setSearch('')} className="ml-2 hover:text-blue-900">×</button>
              </span>
            )}
            {category && (
              <span className="inline-flex items-center px-3 py-1 text-sm bg-green-100 text-green-800 rounded-full">
                Category: <span className="font-medium ml-1">{CATEGORIES.find(c => c.value === category)?.label}</span>
                <button onClick={() => setCategory('')} className="ml-2 hover:text-green-900">×</button>
              </span>
            )}
            {remoteType && (
              <span className="inline-flex items-center px-3 py-1 text-sm bg-purple-100 text-purple-800 rounded-full">
                Remote: <span className="font-medium ml-1">{REMOTE_TYPES.find(r => r.value === remoteType)?.label}</span>
                <button onClick={() => setRemoteType('')} className="ml-2 hover:text-purple-900">×</button>
              </span>
            )}
            {jobType && (
              <span className="inline-flex items-center px-3 py-1 text-sm bg-amber-100 text-amber-800 rounded-full">
                Type: <span className="font-medium ml-1">{JOB_TYPES.find(j => j.value === jobType)?.label}</span>
                <button onClick={() => setJobType('')} className="ml-2 hover:text-amber-900">×</button>
              </span>
            )}
          </div>
        )}
      </div>

      {/* Results Count */}
      <div className="text-sm text-gray-600">
        {total === 0 ? (
          'No jobs found'
        ) : totalPages === 1 ? (
          <span>Showing {total} job{total !== 1 ? 's' : ''}</span>
        ) : (
          <span>Showing {((page - 1) * PAGE_SIZE) + 1}–{Math.min(page * PAGE_SIZE, total)} of {total} jobs</span>
        )}
      </div>

      {/* Jobs Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="border border-gray-200 rounded-lg p-5 animate-pulse space-y-3">
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              <div className="h-6 bg-gray-200 rounded w-full"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              <div className="h-8 bg-gray-200 rounded w-1/3 mt-4"></div>
            </div>
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <div className="text-center py-16 bg-white border border-gray-200 rounded-lg">
          <svg className="mx-auto h-12 w-12 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
          </svg>
          <h3 className="mt-4 text-lg font-medium text-gray-900">No jobs found</h3>
          <p className="mt-2 text-gray-500">
            {hasActiveFilters
              ? 'Try adjusting your filters or search terms.'
              : 'No jobs available at the moment.'}
          </p>
          {hasActiveFilters && (
            <button onClick={clearFilters} className="mt-4 text-blue-600 hover:text-blue-800 font-medium">
              Clear all filters
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <nav className="flex items-center justify-center gap-2" aria-label="Pagination">
              <button
                onClick={() => setPage(page - 1)}
                disabled={page === 1}
                className="px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                aria-label="Previous page"
              >
                Previous
              </button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum;
                if (totalPages <= 5) {
                  pageNum = i + 1;
                } else if (page <= 3) {
                  pageNum = i + 1;
                } else if (page >= totalPages - 2) {
                  pageNum = totalPages - 4 + i;
                } else {
                  pageNum = page - 2 + i;
                }
                return (
                  <button
                    key={pageNum}
                    onClick={() => setPage(pageNum)}
                    className={`px-4 py-2 text-sm font-medium rounded-lg ${
                      pageNum === page
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-600 bg-white border border-gray-300 hover:bg-gray-50'
                    }`}
                    aria-label={`Page ${pageNum}`}
                    aria-current={pageNum === page ? 'page' : undefined}
                  >
                    {pageNum}
                  </button>
                );
              })}
              <button
                onClick={() => setPage(page + 1)}
                disabled={page === totalPages}
                className="px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                aria-label="Next page"
              >
                Next
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}