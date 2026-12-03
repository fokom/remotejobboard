/* eslint-disable react/no-unescaped-entities */
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About Us - Remote Job Board',
  description: 'Learn about Remote Job Board - your trusted source for verified remote job opportunities from approved companies worldwide.',
};

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
      <article className="prose prose-gray max-w-none">
          <header className="mb-12 text-center">
            <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">About Remote Job Board</h1>
            <p className="text-xl text-gray-600">Connecting talent with verified remote opportunities worldwide</p>
          </header>

          <section className="mb-12">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">Our Mission</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              Remote Job Board was founded with a simple mission: to make finding legitimate remote work easier, safer, and more transparent.
            </p>
            <p className="text-gray-700 leading-relaxed mb-4">
              We&apos;ve all experienced the frustration of scrolling through endless job boards filled with outdated listings, scams, and companies that claim to be &quot;remote-first&quot; but require relocation. We built this platform to solve that problem.
            </p>
            <p className="text-gray-700 leading-relaxed">
              Every job on our platform is sourced from verified companies and hand-reviewed for quality. No fake postings, no bait-and-switch, no wasted time.
            </p>
          </section>

          <section className="mb-12">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">How We&apos;re Different</h2>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-lg border border-gray-200">
                <h3 className="text-lg font-medium text-gray-900 mb-2">Verified Sources Only</h3>
                <p className="text-gray-600">We aggregate jobs exclusively from approved company career pages and trusted remote job boards—never from unverified third parties.</p>
              </div>
              <div className="bg-white p-6 rounded-lg border border-gray-200">
                <h3 className="text-lg font-medium text-gray-900 mb-2">Hand-Reviewed Listings</h3>
                <p className="text-gray-600">Our team reviews each posting for legitimacy, accurate remote policies, and complete information before it goes live.</p>
              </div>
              <div className="bg-white p-6 rounded-lg border border-gray-200">
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Noise, No Spam</h3>
                <p className="text-gray-600">No duplicate posts, no recruiting agency spam, no &quot;work from home&quot; schemes. Just real jobs from real companies.</p>
              </div>
            </div>
          </section>

          <section className="mb-12">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">Our Sources</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              We partner with and monitor career pages from companies that are genuinely committed to remote work, including:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 mb-4">
              <li>Company career pages (direct from employer)</li>
              <li>We Work Remotely</li>
              <li>Remote OK</li>
              <li>Wellfound (AngelList)</li>
              <li>Y Combinator job board</li>
              <li>And other curated remote-first job boards</li>
            </ul>
            <p className="text-gray-700 leading-relaxed">
              All sources are regularly audited to ensure they maintain high standards for remote job quality.
            </p>
          </section>

          <section className="mb-12">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">For Job Seekers</h2>
            <div className="space-y-4 text-gray-700">
              <p className="leading-relaxed"><strong>Free forever.</strong> No accounts required to browse. No paywalls. No upsells.</p>
              <p className="leading-relaxed"><strong>Advanced filtering.</strong> Search by category, remote type (worldwide, timezone-specific, country-specific), job type, and keywords.</p>
              <p className="leading-relaxed"><strong>RSS feeds.</strong> Subscribe to filtered feeds to get new matching jobs in your feed reader.</p>
              <p className="leading-relaxed"><strong>Direct applications.</strong> Every listing links directly to the company&apos;s application page&mdash;no middlemen.</p>
            </div>
          </section>

          <section className="mb-12">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">For Employers</h2>
            <div className="space-y-4 text-gray-700">
              <p className="leading-relaxed"><strong>Free listings.</strong> If you&apos;re a verified remote-first company, your jobs appear here automatically when posted on your career page.</p>
              <p className="leading-relaxed"><strong>Quality candidates.</strong> Our audience is specifically looking for remote opportunities—no relocation negotiations needed.</p>
              <p className="leading-relaxed"><strong>Brand visibility.</strong> Company profiles showcase your remote culture, benefits, and team.</p>
              <p className="leading-relaxed"><strong>Want to be included?</strong> <a href="/contact" className="text-blue-600 hover:underline">Contact us</a> to verify your company and career page.</p>
            </div>
          </section>

          <section className="mb-12">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">Our Commitment to Transparency</h2>
            <div className="space-y-4 text-gray-700 leading-relaxed">
              <p>We believe job seekers deserve to know exactly where listings come from. Every job shows:</p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>The original source (company career page, job board, etc.)</li>
                <li>The date it was published</li>
                <li>A direct link to the source listing</li>
              </ul>
              <p>We don&apos;t scrape, resell, or repurpose candidate data. Your job search is private.</p>
            </div>
          </section>

          <section className="mb-12">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">Built in Public</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              Remote Job Board is an open-source project. You can view the source code, contribute, or self-host on <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">GitHub</a>.
            </p>
            <p className="text-gray-700 leading-relaxed">
              Built with Next.js, TypeScript, Tailwind CSS, and PostgreSQL. Deployed on Vercel.
            </p>
          </section>
        </article>
      </div>
    );
  }