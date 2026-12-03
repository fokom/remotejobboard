/* eslint-disable react/no-unescaped-entities */
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms of Service - Remote Job Board',
  description: 'Terms of Service for Remote Job Board - governing your use of our remote job listing platform.',
};

export default function TermsPage() {
  const lastUpdated = 'December 2, 2026';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
      <article className="prose prose-gray max-w-none">
        <header className="mb-12 text-center">
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">Terms of Service</h1>
          <p className="text-xl text-gray-600">Last updated: {lastUpdated}</p>
        </header>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">1. Acceptance of Terms</h2>
          <p className="text-gray-700 leading-relaxed">
            By accessing and using Remote Job Board ("the Service"), you agree to be bound by these Terms of Service ("Terms"). If you disagree with any part of these Terms, you may not use the Service.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">2. Description of Service</h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            Remote Job Board is a job aggregation platform that collects and displays remote job listings from verified sources. We are not an employer, recruiter, or employment agency.
          </p>
          <p className="text-gray-700 leading-relaxed">
            The Service provides:
          </p>
          <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4 mb-4">
            <li>Searchable database of remote job listings</li>
            <li>Filtering by category, remote type, job type, and keywords</li>
            <li>Direct links to original job postings on employer sites</li>
            <li>RSS feeds for job alerts</li>
          </ul>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">3. Use of the Service</h2>
          <h3 className="text-lg font-medium text-gray-900 mb-2">3.1 Permitted Use</h3>
          <p className="text-gray-700 leading-relaxed mb-4">
            You may use the Service solely for personal, non-commercial purposes to search for and apply to job opportunities.
          </p>
          <h3 className="text-lg font-medium text-gray-900 mb-2">3.2 Prohibited Use</h3>
          <p className="text-gray-700 leading-relaxed mb-2">You agree not to:</p>
          <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4 mb-4">
            <li>Scrape, crawl, or extract data from the Service systematically</li>
            <li>Use automated tools to access the Service (except RSS feeds for personal use)</li>
            <li>Republish, redistribute, or resell job listings from the Service</li>
            <li>Interfere with the Service's operation or security</li>
            <li>Submit false, misleading, or fraudulent information</li>
            <li>Use the Service for any illegal or unauthorized purpose</li>
          </ul>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">4. Job Listings & Accuracy</h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            Job listings on Remote Job Board are aggregated from third-party sources. While we strive for accuracy:
          </p>
          <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4 mb-4">
            <li>We do not guarantee the accuracy, completeness, or timeliness of any listing</li>
            <li>Listings may be outdated, filled, or modified by the employer</li>
            <li>We are not responsible for the content of external job postings</li>
            <li>Remote policies and requirements are set by employers, not by us</li>
          </ul>
          <p className="text-gray-700 leading-relaxed">
            Always verify details directly with the employer before applying.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">5. No Employment Relationship</h2>
          <p className="text-gray-700 leading-relaxed">
            Remote Job Board is not a party to any employment relationship. We do not hire, employ, or contract with job seekers or employers. Any employment relationship is solely between you and the employer.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">6. Intellectual Property</h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            The Service's design, code, branding, and original content are owned by Remote Job Board and protected by intellectual property laws.
          </p>
          <p className="text-gray-700 leading-relaxed mb-4">
            Job listings and company information belong to their respective owners. We display them under fair use for aggregation purposes with attribution to the original source.
          </p>
          <p className="text-gray-700 leading-relaxed">
            You may not copy, reproduce, or distribute any part of the Service without permission, except for personal, non-commercial use.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">7. Privacy</h2>
          <p className="text-gray-700 leading-relaxed">
            Your use of the Service is also governed by our <a href="/privacy" className="text-blue-600 hover:underline">Privacy Policy</a>. Please review it to understand how we collect and use information.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">8. Disclaimers</h2>
          <h3 className="text-lg font-medium text-gray-900 mb-2">8.1 No Warranties</h3>
          <p className="text-gray-700 leading-relaxed mb-4">
            THE SERVICE IS PROVIDED "AS IS" AND "AS AVAILABLE" WITHOUT WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT.
          </p>
          <h3 className="text-lg font-medium text-gray-900 mb-2">8.2 No Guarantee of Results</h3>
          <p className="text-gray-700 leading-relaxed">
            We do not guarantee that you will find a job, that listings will match your criteria, or that the Service will be uninterrupted or error-free.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">9. Limitation of Liability</h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            TO THE MAXIMUM EXTENT PERMITTED BY LAW, REMOTE JOB BOARD SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, INCLUDING LOSS OF PROFITS, DATA, OR OPPORTUNITIES, ARISING FROM YOUR USE OF THE SERVICE.
          </p>
          <p className="text-gray-700 leading-relaxed">
            Our total liability for any claim arising from these Terms shall not exceed $100 USD.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">10. Indemnification</h2>
          <p className="text-gray-700 leading-relaxed">
            You agree to indemnify and hold harmless Remote Job Board from any claims, damages, or expenses arising from your violation of these Terms or misuse of the Service.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">11. Modifications</h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            We may modify these Terms at any time. Changes will be posted on this page with an updated "Last updated" date. Continued use of the Service after changes constitutes acceptance.
          </p>
          <p className="text-gray-700 leading-relaxed">
            Material changes will be announced via the Service or email (if you've provided one).
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">12. Termination</h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            We may suspend or terminate your access to the Service at any time, without notice, for violation of these Terms or any other reason.
          </p>
          <p className="text-gray-700 leading-relaxed">
            Upon termination, your right to use the Service ceases immediately.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">13. Governing Law</h2>
          <p className="text-gray-700 leading-relaxed">
            These Terms shall be governed by the laws of the State of Delaware, USA, without regard to conflict of law principles. Any disputes shall be resolved in the federal or state courts of Delaware.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">14. Contact</h2>
          <p className="text-gray-700 leading-relaxed">
            Questions about these Terms? Contact us at <a href="mailto:legal@remotejobboard.example" className="text-blue-600 hover:underline">legal@remotejobboard.example</a>.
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