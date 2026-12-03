/* eslint-disable react/no-unescaped-entities */
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Cookie Policy - Remote Job Board',
  description: 'Cookie Policy for Remote Job Board - details on cookies and tracking technologies used.',
};

export default function CookiesPage() {
  const lastUpdated = 'December 2, 2026';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
      <article className="prose prose-gray max-w-none">
        <header className="mb-12 text-center">
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">Cookie Policy</h1>
          <p className="text-xl text-gray-600">Last updated: {lastUpdated}</p>
        </header>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">1. What Are Cookies</h2>
          <p className="text-gray-700 leading-relaxed">
            Cookies are small text files stored on your device (computer, phone, tablet) when you visit a website. They help websites function, remember preferences, and understand usage.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">2. Our Cookie Philosophy</h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            We believe in minimal, privacy-respecting tracking. We use only essential and functional cookies. No advertising cookies, no third-party marketing trackers, no cross-site profiling.
          </p>
          <p className="text-gray-700 leading-relaxed">
            You can use Remote Job Board fully without accepting non-essential cookies.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">3. Cookies We Use</h2>

          <h3 className="text-lg font-medium text-gray-900 mb-3">3.1 Essential Cookies (Always Active)</h3>
          <p className="text-gray-700 leading-relaxed mb-4">Required for the Service to function. Cannot be disabled.</p>
          <table className="w-full text-left text-sm mb-8">
            <thead>
              <tr className="border-b border-gray-300">
                <th className="pb-2 font-medium text-gray-900">Name</th>
                <th className="pb-2 font-medium text-gray-900">Purpose</th>
                <th className="pb-2 font-medium text-gray-900">Duration</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              <tr>
                <td className="py-2 font-mono text-gray-800">session_id</td>
                <td className="py-2 text-gray-700">Maintains your session across pages</td>
                <td className="py-2 text-gray-700">Session (deleted on browser close)</td>
              </tr>
              <tr>
                <td className="py-2 font-mono text-gray-800">csrf_token</td>
                <td className="py-2 text-gray-700">Protects against cross-site request forgery</td>
                <td className="py-2 text-gray-700">Session</td>
              </tr>
              <tr>
                <td className="py-2 font-mono text-gray-800">__Host-auth</td>
                <td className="py-2 text-gray-700">Secure authentication for admin areas</td>
                <td className="py-2 text-gray-700">30 days (admin only)</td>
              </tr>
            </tbody>
          </table>

          <h3 className="text-lg font-medium text-gray-900 mb-3">3.2 Functional Cookies (Optional)</h3>
          <p className="text-gray-700 leading-relaxed mb-4">Improve your experience. You can disable these.</p>
          <table className="w-full text-left text-sm mb-8">
            <thead>
              <tr className="border-b border-gray-300">
                <th className="pb-2 font-medium text-gray-900">Name</th>
                <th className="pb-2 font-medium text-gray-900">Purpose</th>
                <th className="pb-2 font-medium text-gray-900">Duration</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              <tr>
                <td className="py-2 font-mono text-gray-800">preferences</td>
                <td className="py-2 text-gray-700">Stores filter settings, theme (light/dark), layout</td>
                <td className="py-2 text-gray-700">1 year</td>
              </tr>
              <tr>
                <td className="py-2 font-mono text-gray-800">rss_token</td>
                <td className="py-2 text-gray-700">Authenticates your private RSS feed access</td>
                <td className="py-2 text-gray-700">Until revoked</td>
              </tr>
            </tbody>
          </table>

          <h3 className="text-lg font-medium text-gray-900 mb-3">3.3 Analytics Cookies (Optional, Anonymized)</h3>
          <p className="text-gray-700 leading-relaxed mb-4">Help us understand usage to improve the Service. No personal identifiers.</p>
          <table className="w-full text-left text-sm mb-8">
            <thead>
              <tr className="border-b border-gray-300">
                <th className="pb-2 font-medium text-gray-900">Name</th>
                <th className="pb-2 font-medium text-gray-900">Purpose</th>
                <th className="pb-2 font-medium text-gray-900">Duration</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              <tr>
                <td className="py-2 font-mono text-gray-800">_ga</td>
                <td className="py-2 text-gray-700">Google Analytics (anonymized IP, no ads personalization)</td>
                <td className="py-2 text-gray-700">2 years</td>
              </tr>
              <tr>
                <td className="py-2 font-mono text-gray-800">_gid</td>
                <td className="py-2 text-gray-700">Google Analytics session tracking</td>
                <td className="py-2 text-gray-700">24 hours</td>
              </tr>
            </tbody>
          </table>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">4. Local Storage (Not Cookies)</h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            We also use browser localStorage for client-only preferences (never sent to our servers):
          </p>
          <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4 mb-4">
            <li><code className="bg-gray-100 px-1 rounded font-mono text-sm">job-filters</code> — Your saved search filters</li>
            <li><code className="bg-gray-100 px-1 rounded font-mono text-sm">theme</code> — Light/dark mode preference</li>
            <li><code className="bg-gray-100 px-1 rounded font-mono text-sm">dismissed-banners</code> — Announcements you've closed</li>
          </ul>
          <p className="text-gray-700 leading-relaxed">
            Clear these anytime in your browser settings.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">5. Third-Party Cookies</h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            We do NOT allow third-party advertising, social media, or tracking cookies on our domain.
          </p>
          <p className="text-gray-700 leading-relaxed">
            The only third-party cookies are from Google Analytics (listed above), configured with:
          </p>
          <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4 mb-4">
            <li>IP anonymization enabled</li>
            <li>Ad personalization disabled</li>
            <li>Data sharing with Google disabled</li>
            <li>No User-ID tracking</li>
          </ul>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">6. Managing Your Cookie Preferences</h2>

          <h3 className="text-lg font-medium text-gray-900 mb-2">6.1 Browser Controls</h3>
          <p className="text-gray-700 leading-relaxed mb-4">
            Most browsers let you:
          </p>
          <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4 mb-4">
            <li>Block all cookies</li>
            <li>Block third-party cookies only</li>
            <li>Clear cookies on exit</li>
            <li>View and delete specific cookies</li>
          </ul>
          <p className="text-gray-700 leading-relaxed mb-4">
            <strong>Note:</strong> Blocking essential cookies will break login and session features.
          </p>

          <h3 className="text-lg font-medium text-gray-900 mb-2">6.2 Our Cookie Banner</h3>
          <p className="text-gray-700 leading-relaxed mb-4">
            On your first visit, you'll see a cookie banner allowing you to:
          </p>
          <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4 mb-4">
            <li>Accept all (recommended for best experience)</li>
            <li>Reject non-essential (only essential cookies set)</li>
            <li>Customize (choose functional/analytics individually)</li>
          </ul>
          <p className="text-gray-700 leading-relaxed">
            Your choice is saved for 1 year. Change it anytime via the "Cookie Settings" link in the footer.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">7. Opt-Out Links</h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            Direct opt-out for analytics:
          </p>
          <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4 mb-4">
            <li><a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Google Analytics Opt-out Browser Add-on</a></li>
          </ul>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">8. Do Not Track</h2>
          <p className="text-gray-700 leading-relaxed">
            We respect the <code className="bg-gray-100 px-1 rounded font-mono text-sm">DNT: 1</code> header. If enabled, we automatically disable analytics cookies.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">9. Changes to This Policy</h2>
          <p className="text-gray-700 leading-relaxed">
            We may update this Cookie Policy. Changes will be posted with an updated date. Material changes will be announced via the cookie banner.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">10. Contact</h2>
          <p className="text-gray-700 leading-relaxed">
            Questions about cookies? Contact us at <a href="mailto:privacy@remotejobboard.example" className="text-blue-600 hover:underline">privacy@remotejobboard.example</a>.
          </p>
        </section>

        <footer className="border-t border-gray-200 pt-8">
          <p className="text-gray-600 text-center">
            <a href="/" className="text-blue-600 hover:underline">← Back to Remote Job Board</a>
          </p>
        </footer>
      </article>
    </div>
  );
}