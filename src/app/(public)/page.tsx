'use client';

import { useState, useEffect } from 'react';
import { fetchJobs, JobsResponse, Job } from '@/services/job-service';
import JobFilters from '@/components/JobFilters';

export default function HomePage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  // Load initial jobs
  useEffect(() => {
    async function loadJobs() {
      try {
        const data: JobsResponse = await fetchJobs({ limit: 20 });
        setJobs(data.jobs);
        setTotal(data.total);
      } catch (error) {
        console.error('Failed to load jobs:', error);
      } finally {
        setLoading(false);
      }
    }
    loadJobs();
  }, []);

  return (
    <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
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
      ) : (
        <JobFilters initialJobs={jobs} initialTotal={total} />
      )}
    </main>
  );
}