import { fetchJobById, Job } from '@/services/job-service.server';
import Link from 'next/link';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: { id: string };
}

export default async function JobDetailPage({ params }: PageProps) {
  const id = parseInt(params.id, 10);

  let job: Job | null = null;
  try {
    job = await fetchJobById(id);
  } catch (error) {
    console.error('Failed to load job:', error);
  }

  if (!job) {
    notFound();
  }

  return (
    <main className="max-w-3xl mx-auto px-4 py-8">
      <Link
        href="/"
        className="inline-flex items-center text-blue-600 hover:text-blue-800 mb-6"
      >
        ← Back to jobs
      </Link>

      <article className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <span className="text-xs font-semibold text-blue-600 uppercase tracking-wider">
              {job.source}
            </span>
            <time className="text-xs text-gray-500 ml-2">
              {new Date(job.publish_date).toLocaleDateString()}
            </time>
          </div>
        </div>

        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          {job.title}
        </h1>

        <div className="flex items-center gap-4 text-gray-600 mb-6">
          <span className="font-medium">{job.company}</span>
          <span>•</span>
          <span>📍 {job.location}</span>
        </div>

        <div className="prose prose-lg max-w-none mb-6" dangerouslySetInnerHTML={{ __html: job.description }} />

        <a
          href={job.application_url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block px-6 py-3 bg-blue-600 text-white font-semibold rounded hover:bg-blue-700 transition-colors"
        >
          Apply on {job.source}
        </a>

        <div className="mt-6 pt-6 border-t border-gray-100 text-[12px] text-gray-500">
          <p>Source: <a href={job.source_url} className="text-blue-600 hover:underline">{job.source_url}</a></p>
        </div>
      </article>
    </main>
  );
}
