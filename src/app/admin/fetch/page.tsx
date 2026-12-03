'use client';

import { useState } from 'react';
import { triggerFetch, FetchResult } from '@/services/admin-service';

export default function FetchPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<FetchResult | null>(null);
  const [error, setError] = useState('');

  const handleFetch = async () => {
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const data = await triggerFetch();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Fetch failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Fetch Jobs</h1>
        <p className="text-gray-600">
          Trigger a fetch from all approved job sources. New jobs will be placed
          in an unverified state for review before publishing.
        </p>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded text-sm">
          {error}
        </div>
      )}

      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <button
          onClick={handleFetch}
          disabled={loading}
          className="px-6 py-2 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {loading ? 'Fetching...' : 'Fetch Jobs from All Sources'}
        </button>
      </div>

      {result && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Fetch Results
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="text-xs font-semibold text-gray-500 uppercase">Total Fetched</div>
              <div className="text-2xl font-bold text-gray-900">{result.fetched}</div>
            </div>
            <div className="p-4 bg-green-50 rounded-lg">
              <div className="text-xs font-semibold text-green-700 uppercase">New Jobs</div>
              <div className="text-2xl font-bold text-green-700">{result.new_jobs}</div>
            </div>
            <div className="p-4 bg-yellow-50 rounded-lg">
              <div className="text-xs font-semibold text-yellow-700 uppercase">Duplicates</div>
              <div className="text-2xl font-bold text-yellow-700">{result.duplicates}</div>
            </div>
          </div>

          <h3 className="mt-6 text-sm font-semibold text-gray-700">Per Source</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="py-2 text-xs font-semibold text-gray-600">Source</th>
                  <th className="py-2 text-xs font-semibold text-gray-600">Jobs Found</th>
                  <th className="py-2 text-xs font-semibold text-gray-600">Errors</th>
                </tr>
              </thead>
              <tbody>
                {result.sources.map((s, i) => (
                  <tr key={i} className="border-b border-gray-100">
                    <td className="py-3 text-gray-900 font-medium">{s.name}</td>
                    <td className="py-3 text-gray-600">{s.jobs_found}</td>
                    <td className="py-3 text-gray-600">
                      {s.errors || 'None'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
