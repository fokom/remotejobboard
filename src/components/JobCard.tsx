import Link from 'next/link';
import { Job } from '@/services/job-service';

interface JobCardProps {
  job: Job;
}

export default function JobCard({ job }: JobCardProps) {
  return (
    <article className="border border-gray-200 rounded-lg p-5 hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-2">
        <span className="text-xs font-semibold text-blue-600 uppercase tracking-wider">
          {job.source}
        </span>
        <time className="text-xs text-gray-500">
          {new Date(job.publish_date).toLocaleDateString()}
        </time>
      </div>
      <Link href={`/jobs/${job.id}`} className="block mb-2">
        <h2 className="text-xl font-bold text-gray-900 hover:text-blue-600 transition-colors">
          {job.title}
        </h2>
      </Link>
      <p className="text-gray-600 mb-1">
        <strong className="text-gray-900">{job.company}</strong>
      </p>
      <p className="text-sm text-gray-500 mb-3">
        📍 {job.location}
      </p>
      <a
        href={job.application_url}
        target="_blank"
        rel="noopener noreferrer"
        className="text-sm text-blue-600 hover:underline font-medium"
      >
        Apply →
      </a>
      <div className="mt-2 text-[10px] text-gray-400">
        Source: {job.source_url}
      </div>
    </article>
  );
}
