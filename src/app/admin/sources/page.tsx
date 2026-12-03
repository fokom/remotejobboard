'use client';

import { useState, useEffect } from 'react';
import {
  fetchSources,
  addSource,
  deleteSource,
  JobSource,
} from '@/services/admin-service';

export default function SourcesPage() {
  const [sources, setSources] = useState<JobSource[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [sourceType, setSourceType] = useState<'job_board' | 'careers_page'>(
    'job_board'
  );
  const [scrapingPermitted, setScrapingPermitted] = useState(true);
  const [fetchMethod, setFetchMethod] = useState<'scraper' | 'rss' | 'json_api'>(
    'scraper'
  );
  const [fetchConfig, setFetchConfig] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadSources();
  }, []);

  const loadSources = async () => {
    try {
      const data = await fetchSources();
      setSources(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load sources');
    } finally {
      setLoading(false);
    }
  };

  const handleAddSource = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const config =
        fetchMethod === 'rss' || fetchMethod === 'json_api'
          ? JSON.parse(fetchConfig || '{}')
          : undefined;
      await addSource({
        name,
        url,
        source_type: sourceType,
        scraping_permitted: scrapingPermitted,
        fetch_method: fetchMethod,
        fetch_config: config,
      });
      setSuccess('Source added successfully');
      setName('');
      setUrl('');
      setScrapingPermitted(true);
      setFetchMethod('scraper');
      setFetchConfig('');
      await loadSources();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to add source'
      );
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Job Sources</h1>
        <p className="text-gray-600">
          Manage approved job sources for fetching remote job listings.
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
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Add Job Source</h2>
        <form onSubmit={handleAddSource} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Source Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
                placeholder="We Work Remotely"
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Source URL
              </label>
              <input
                type="url"
                required
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
                placeholder="https://weworkremotely.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Source Type
              </label>
              <select
                value={sourceType}
                onChange={(e) =>
                  setSourceType(e.target.value as 'job_board' | 'careers_page')
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
              >
                <option value="job_board">Job Board</option>
                <option value="careers_page">Careers Page</option>
              </select>
            </div>
            <div className="flex items-center">
              <input
                type="checkbox"
                checked={scrapingPermitted}
                onChange={(e) => setScrapingPermitted(e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
              />
              <label className="ml-2 text-sm text-gray-700">
                Scraping Permitted
              </label>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Fetch Method
              </label>
              <select
                value={fetchMethod}
                onChange={(e) =>
                  setFetchMethod(e.target.value as 'scraper' | 'rss' | 'json_api')
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
              >
                <option value="scraper">Scraper (only if scraping is permitted)</option>
                <option value="rss">RSS Feed</option>
                <option value="json_api">JSON API</option>
              </select>
            </div>
          </div>

          {/* Fetch Config - Full width when visible, aligned with form fields */}
          {fetchMethod !== 'scraper' && (
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 items-end">
              <div className="lg:col-span-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Fetch Config (JSON)
                </label>
                <textarea
                  value={fetchConfig}
                  onChange={(e) => setFetchConfig(e.target.value)}
                  rows={3}
                  placeholder={fetchMethod === 'rss' ? '{"rss_url": "https://example.com/feed"}' : '{"api_url": "https://api.example.com/jobs", "results_key": "results"}'}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none text-xs font-mono"
                />
                <p className="text-[10px] text-gray-500 mt-1">
                  {fetchMethod === 'rss' 
                    ? 'Example: <code>{"rss_url": "https://example.com/feed"}</code>'
                    : 'Example: <code>{"api_url": "https://api.example.com/jobs", "results_key": "results"}</code>'
                  }
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
            <div className="lg:col-span-4 sm:col-span-2">
              <button
                type="submit"
                className="w-full py-2 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 transition-colors"
              >
                Add Source
              </button>
            </div>
          </div>
        </form>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Approved Sources ({sources.length})
        </h2>
        {loading ? (
          <p className="text-gray-500">Loading sources...</p>
        ) : sources.length === 0 ? (
          <p className="text-gray-500">No sources configured yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="py-2 text-sm font-semibold text-gray-600">Name</th>
                  <th className="py-2 text-sm font-semibold text-gray-600">URL</th>
                  <th className="py-2 text-sm font-semibold text-gray-600">Type</th>
                  <th className="py-2 text-sm font-semibold text-gray-600">Scraping</th>
                  <th className="py-2 text-sm font-semibold text-gray-600">Last Fetched</th>
                  <th className="py-2 text-sm font-semibold text-gray-600">Fetch Config</th>
                  <th className="py-2 text-sm font-semibold text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody>
                {sources.map((source) => (
                  <tr key={source.id} className="border-b border-gray-100">
                    <td className="py-3 text-gray-900 font-medium">{source.name}</td>
                    <td className="py-3 text-gray-600 text-sm truncate max-w-xs">
                      {source.url}
                    </td>
                    <td className="py-3">
                      <span
                        className={`px-2 py-1 rounded text-xs font-medium ${
                          source.source_type === 'job_board'
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-green-100 text-green-700'
                        }`}
                      >
                        {source.source_type.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3">
                      {source.scraping_permitted ? (
                        <span className="text-green-600 text-sm font-medium">✓ Yes</span>
                      ) : (
                        <span className="text-gray-400 text-sm">No</span>
                      )}
                    </td>
                    <td className="py-3 text-gray-600 text-sm">
                      {source.last_fetched_at || 'Never'}
                    </td>
                    <td className="py-3 text-gray-600 text-sm font-mono text-[10px] max-w-xs truncate">
                      {source.fetch_method !== 'scraper' && source.fetch_config
                        ? (() => {
                            try {
                              const config =
                                typeof source.fetch_config === 'string'
                                  ? JSON.parse(source.fetch_config)
                                  : source.fetch_config;
                              return JSON.stringify(config, null, 2);
                            } catch {
                              return '—';
                            }
                          })()
                        : '—'}
                    </td>
                    <td className="py-3">
                      <button
                        onClick={async () => {
                          if (confirm(`Delete "${source.name}"?`)) {
                            try {
                              await deleteSource(source.id);
                              setSources(sources.filter((s) => s.id !== source.id));
                            } catch (err) {
                              setError(err instanceof Error ? err.message : 'Failed to delete source');
                            }
                          }
                        }}
                        className="text-red-600 hover:text-red-800 text-sm font-medium"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
