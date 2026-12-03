'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getToken, removeToken, fetchRejectedCount } from '@/services/admin-service';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [authChecked, setAuthChecked] = useState(false);
  const [rejectedCount, setRejectedCount] = useState(0);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.push('/login');
    } else {
      setAuthChecked(true);
      fetchRejectedCount().then(setRejectedCount).catch(() => setRejectedCount(0));
    }
  }, [router]);

  if (!authChecked) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-white font-bold text-sm">
                RJ
              </div>
              <span className="font-bold text-gray-900 text-lg">Remote Jobs Admin</span>
            </div>
            <div className="flex items-center gap-4">
              <Link
                href="/admin/sources"
                className="text-sm font-medium text-gray-600 hover:text-blue-600"
              >
                Sources
              </Link>
              <Link
                href="/admin/fetch"
                className="text-sm font-medium text-gray-600 hover:text-blue-600"
              >
                Fetch Jobs
              </Link>
              <Link
                href="/admin/review"
                className="text-sm font-medium text-gray-600 hover:text-blue-600"
              >
                Review Jobs
              </Link>
              <Link
                href="/admin/published"
                className="text-sm font-medium text-gray-600 hover:text-green-600"
              >
                Published Jobs
              </Link>
              <Link
                href="/admin/rejected"
                className="text-sm font-medium text-gray-600 hover:text-red-600 flex items-center gap-1"
              >
                Rejected Jobs
                <span className="inline-flex items-center justify-center px-2 py-0.5 text-xs font-bold leading-none text-red-600 bg-red-50 rounded-full">
                  {rejectedCount}
                </span>
              </Link>
              <Link
                href="/admin/posts"
                className="text-sm font-medium text-gray-600 hover:text-purple-600"
              >
                Blog Posts
              </Link>
              <Link
                href="/admin/audit"
                className="text-sm font-medium text-gray-600 hover:text-blue-600"
              >
                Audit Log
              </Link>
              <button
                onClick={() => {
                  removeToken();
                  router.push('/login');
                }}
                className="text-sm font-medium text-red-600 hover:text-red-800"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 py-6 flex-1">{children}</main>
    </div>
  );
}