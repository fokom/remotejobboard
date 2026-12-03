'use client';

import { useState, useEffect } from 'react';
import { fetchAuditLog, AuditEntry } from '@/services/admin-service';

export default function AuditPage() {
  const [entries, setEntries] = useState<AuditEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadAudit();
  }, []);

  const loadAudit = async () => {
    try {
      const data = await fetchAuditLog();
      setEntries(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load audit log');
    } finally {
      setLoading(false);
    }
  };

  const actionColors: Record<string, string> = {
    fetch: 'bg-blue-100 text-blue-700',
    review: 'bg-yellow-100 text-yellow-700',
    edit: 'bg-indigo-100 text-indigo-700',
    publish: 'bg-green-100 text-green-700',
    reject: 'bg-red-100 text-red-700',
    add_source: 'bg-purple-100 text-purple-700',
    remove_source: 'bg-purple-100 text-purple-700',
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Audit Log</h1>
        <p className="text-gray-600">
          All admin actions are logged for compliance and audit purposes.
        </p>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded text-sm">
          {error}
        </div>
      )}

      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr>
              <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase">Time</th>
              <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase">Admin</th>
              <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase">Action</th>
              <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase">Target</th>
              <th className="py-3 px-4 text-xs font-semibold text-gray-600 uppercase">Details</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-gray-500">
                  Loading audit log...
                </td>
              </tr>
            ) : entries.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-gray-500">
                  No audit entries yet.
                </td>
              </tr>
            ) : (
              entries.map((entry) => (
                <tr key={entry.id} className="border-b border-gray-100">
                  <td className="py-3 px-4 text-gray-600 text-sm">
                    {new Date(entry.created_at).toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-gray-900 text-sm font-medium">
                    {entry.admin_email}
                  </td>
                  <td className="py-3 px-4 text-sm">
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${
                        actionColors[entry.action] || 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {entry.action.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-gray-600 text-sm">
                    {entry.target_type} #{entry.target_id}
                  </td>
                  <td className="py-3 px-4 text-gray-600 text-sm">
                    {entry.details || '-'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
