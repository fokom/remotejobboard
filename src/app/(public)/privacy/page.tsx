/* eslint-disable react/no-unescaped-entities */
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy - Remote Job Board',
  description: 'Privacy Policy for Remote Job Board - how we collect, use, and protect your information.',
};

export default function PrivacyPage() {
  const lastUpdated = 'December 2, 2026';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
      <article className="prose prose-gray max-w-none">
        <header className="mb-12 text-center">
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">Privacy Policy</h1>
          <p className="text-xl text-gray-600">Last updated: {lastUpdated}</p>
        </header>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">1. Introduction</h2>
          <p className="text-gray-700 leading-relaxed">
            Remote Job Board ("we," "our," "us") respects your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our job aggregation platform ("the Service").
          </p>
          <p className="text-gray-700 leading-relaxed mt-4">
            By using the Service, you agree to the collection and use of information in accordance with this policy.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">2. Information We Collect</h2>
          <h3 className="text-lg font-medium text-gray-900 mb-2">2.1 Information You Provide</h3>
          <p className="text-gray-700 leading-relaxed mb-4">
            We collect minimal information directly from you:
          </p>
          <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4 mb-4">
            <li><strong>Email address</strong> (only if you subscribe to RSS feeds or job alerts)</li>
            <li><strong>Search preferences</strong> (stored locally in your browser, not on our servers)</li>
            <li><strong>Feedback or support messages</strong> you voluntarily send us</li>
          </ul>

          <h3 className="text-lg font-medium text-gray-900 mb-2">2.2 Automatically Collected Information</h3>
          <p className="text-gray-700 leading-relaxed mb-4">
            When you use the Service, we automatically collect:
          </p>
          <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4 mb-4">
            <li><strong>Usage data:</strong> Pages visited, search queries, filters applied, time spent</li>
            <li><strong>Technical data:</strong> IP address, browser type, operating system, referrer</li>
            <li><strong>Analytics:</strong> Aggregated statistics via privacy-friendly analytics (no personal identifiers)</li>
          </ul>

          <h3 className="text-lg font-medium text-gray-900 mb-2">2.3 Information We Do NOT Collect</h3>
          <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4 mb-4">
            <li>No account creation required — no passwords, names, or profiles</li>
            <li>No resume or CV uploads</li>
            <li>No application tracking or history</li>
            <li>No location tracking beyond approximate region from IP</li>
            <li>No third-party advertising cookies or trackers</li>
          </ul>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">3. How We Use Your Information</h2>
          <p className="text-gray-700 leading-relaxed mb-4">We use collected information to:</p>
          <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4 mb-4">
            <li>Provide and improve the job search experience</li>
            <li>Deliver RSS feed updates you've subscribed to</li>
            <li>Analyze usage patterns to improve relevance and performance</li>
            <li>Detect and prevent abuse (scraping, spam, bots)</li>
            <li>Respond to your inquiries and support requests</li>
            <li>Comply with legal obligations</li>
          </ul>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">4. Data Sharing & Disclosure</h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            We do not sell, trade, or rent your personal information. We may share information only in these circumstances:
          </p>
          <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4 mb-4">
            <li><strong>Service providers:</strong> Trusted third parties who operate our infrastructure (hosting, analytics, email delivery) under strict confidentiality agreements</li>
            <li><strong>Legal requirements:</strong> When required by law, court order, or government request</li>
            <li><strong>Business transfer:</strong> In connection with a merger, acquisition, or sale of assets (with notice)</li>
            <li><strong>Safety:</strong> To protect rights, property, or safety of users or the public</li>
          </ul>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">5. Cookies & Tracking Technologies</h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            We use minimal cookies and similar technologies:
          </p>
          <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4 mb-4">
            <li><strong>Essential cookies:</strong> Session management, CSRF protection (no personal data)</li>
            <li><strong>Preference cookies:</strong> Remember your filter settings, theme preference (stored locally)</li>
            <li><strong>Analytics cookies:</strong> Privacy-friendly, aggregated usage statistics</li>
          </ul>
          <p className="text-gray-700 leading-relaxed mb-4">
            We do NOT use advertising cookies, cross-site tracking, or third-party marketing pixels.
          </p>
          <p className="text-gray-700 leading-relaxed">
            See our <a href="/cookies" className="text-blue-600 hover:underline">Cookie Policy</a> for details and opt-out instructions.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">6. RSS Feeds & Email Subscriptions</h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            If you subscribe to an RSS feed or job alert:
          </p>
          <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4 mb-4">
            <li>We store your email address solely to deliver the feed/alerts</li>
            <li>You can unsubscribe at any time via the link in each email</li>
            <li>We never share your email with employers or third parties</li>
            <li>Email data is deleted within 30 days of unsubscribing</li>
          </ul>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">7. Data Retention</h2>
          <p className="text-gray-700 leading-relaxed mb-4">We retain data only as long as necessary:</p>
          <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4 mb-4">
            <li>Usage/analytics data: Aggregated and anonymized after 12 months</li>
            <li>Email subscriptions: Until you unsubscribe + 30 days</li>
            <li>Support messages: 2 years after resolution</li>
            <li>Server logs: 30 days for security/debugging</li>
          </ul>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">8. Your Rights</h2>
          <p className="text-gray-700 leading-relaxed mb-4">Depending on your jurisdiction, you may have the right to:</p>
          <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4 mb-4">
            <li><strong>Access</strong> your personal data</li>
            <li><strong>Rectify</strong> inaccurate data</li>
            <li><strong>Erase</strong> your data ("right to be forgotten")</li>
            <li><strong>Restrict</strong> or <strong>object</strong> to processing</li>
            <li><strong>Data portability</strong> (receive your data in a structured format)</li>
            <li><strong>Withdraw consent</strong> at any time (where processing is based on consent)</li>
          </ul>
          <p className="text-gray-700 leading-relaxed">
            To exercise these rights, contact us at <a href="mailto:privacy@remotejobboard.example" className="text-blue-600 hover:underline">privacy@remotejobboard.example</a>.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">9. Security</h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            We implement appropriate technical and organizational measures to protect your information:
          </p>
          <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4 mb-4">
            <li>HTTPS encryption for all traffic</li>
            <li>Secure, encrypted databases with access controls</li>
            <li>Regular security assessments and updates</li>
            <li>Minimal data collection reduces breach impact</li>
          </ul>
          <p className="text-gray-700 leading-relaxed">
            However, no internet transmission or storage is 100% secure. We cannot guarantee absolute security.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">10. Third-Party Links</h2>
          <p className="text-gray-700 leading-relaxed">
            The Service contains links to employer websites and job boards. We are not responsible for their privacy practices. Review their policies before providing information.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">11. Children's Privacy</h2>
          <p className="text-gray-700 leading-relaxed">
            The Service is not directed to children under 16. We do not knowingly collect personal information from children. If you believe a child has provided us information, contact us to delete it.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">12. International Transfers</h2>
          <p className="text-gray-700 leading-relaxed">
            Our servers are located in the United States. By using the Service, you consent to transfer of your information to the US. We ensure adequate safeguards for international transfers.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">13. Changes to This Policy</h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            We may update this Privacy Policy. Changes will be posted with an updated "Last updated" date.
          </p>
          <p className="text-gray-700 leading-relaxed">
            Material changes will be announced on the Service or via email (if subscribed).
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">14. Contact</h2>
          <p className="text-gray-700 leading-relaxed">
            Questions about this Privacy Policy? Contact our Data Protection Officer at <a href="mailto:privacy@remotejobboard.example" className="text-blue-600 hover:underline">privacy@remotejobboard.example</a>.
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