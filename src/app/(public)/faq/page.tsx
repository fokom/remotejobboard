/* eslint-disable react/no-unescaped-entities */
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'FAQ - Remote Job Board',
  description: 'Frequently asked questions about Remote Job Board - how it works, job sources, applications, and more.',
};

export default function FAQPage() {
  const faqs = [
    {
      category: 'General',
      questions: [
        {
          q: 'What is Remote Job Board?',
          a: 'Remote Job Board is a curated aggregation platform that collects remote job listings from verified company career pages and trusted remote job boards. We hand-review listings for quality and legitimacy so you don\'t have to wade through spam, scams, or outdated postings.'
        },
        {
          q: 'Is Remote Job Board free to use?',
          a: 'Yes, completely free. No account required, no paywalls, no premium tiers. Browse, search, filter, and apply to as many jobs as you want at no cost.'
        },
        {
          q: 'Do I need to create an account?',
          a: 'No. You can browse and search all jobs without an account. Accounts are only needed if you want to subscribe to email alerts or manage private RSS feeds (coming soon).'
        },
        {
          q: 'How often are jobs updated?',
          a: 'We fetch new listings from our sources multiple times per day. Most new jobs appear within a few hours of being posted on the original source.'
        }
      ]
    },
    {
      category: 'Job Listings',
      questions: [
        {
          q: 'Where do the job listings come from?',
          a: 'We source jobs directly from company career pages (employer websites) and from approved remote job boards like We Work Remotely, Remote OK, Wellfound, and Y Combinator\'s job board. Every listing shows its original source with a direct link.'
        },
        {
          q: 'Are all jobs truly remote?',
          a: 'We only include jobs that are explicitly labeled as remote by the employer. However, "remote" can mean different things: worldwide, specific timezones, specific countries, or hybrid. We display the remote type (e.g., "Worldwide", "US Only", "EMEA") on each listing so you can filter accordingly.'
        },
        {
          q: 'Why do some jobs redirect to another site?',
          a: 'We link directly to the original job posting on the employer\'s career page or the job board where it was posted. We don\'t host applications—this ensures you\'re applying through the official channel and see the most up-to-date information.'
        },
        {
          q: 'A job listing looks outdated or wrong. What should I do?',
          a: 'Click the "Source" link on the listing to verify on the original site. If the job is filled, expired, or mislabeled, use the "Report" button (coming soon) or contact us. We regularly audit listings but appreciate community help.'
        },
        {
          q: 'Can I filter by timezone or country?',
          a: 'Yes! Use the "Remote Type" filter to select options like "Worldwide", "US", "UK", "Europe", "APAC", "EMEA", or specific countries. This filters jobs based on the employer\'s stated geographic requirements.'
        }
      ]
    },
    {
      category: 'Applying to Jobs',
      questions: [
        {
          q: 'How do I apply for a job?',
          a: 'Click the "Apply" button on any listing. You\'ll be taken directly to the employer\'s application page. We don\'t collect your resume or application materials.'
        },
        {
          q: 'Does Remote Job Board share my application with employers?',
          a: 'No. We never see, store, or forward your application. You apply directly on the employer\'s website. Your application is between you and them.'
        },
        {
          q: 'Can I track my applications?',
          a: 'Not currently. Since applications happen on employer sites, we don\'t have visibility into your application status. We recommend tracking applications in a spreadsheet or using a dedicated job tracker tool.'
        },
        {
          q: 'I never heard back from an employer. Can you help?',
          a: 'Unfortunately, we have no influence over employer hiring processes. We\'re a listing platform, not a recruiter. For application status, contact the employer directly.'
        }
      ]
    },
    {
      category: 'Search & Alerts',
      questions: [
        {
          q: 'How do I save a search?',
          a: 'Apply your desired filters (category, remote type, job type, keywords), then copy the URL from your browser\'s address bar. That URL contains all your filters and will show the same results when revisited.'
        },
        {
          q: 'Do you have email job alerts?',
          a: 'Email alerts are in development. Currently, you can use RSS feeds for any filtered search. Click the RSS icon on the jobs page after applying your filters to subscribe in your feed reader.'
        },
        {
          q: 'How do RSS feeds work?',
          a: 'After filtering jobs, click the RSS button to get a feed URL. Add it to any feed reader (Feedly, Inoreader, etc.) to get new matching jobs automatically. Feeds update within minutes of new listings being added.'
        },
        {
          q: 'Can I search for specific companies?',
          a: 'Use the keyword search box and type the company name. You can also browse companies directly via the "Companies" page (coming soon) which lists all employers with current openings.'
        }
      ]
    },
    {
      category: 'For Employers',
      questions: [
        {
          q: 'How do I get my company\'s jobs listed?',
          a: 'If your company has a public career page with remote jobs, we may already be indexing it. To verify inclusion or request addition, contact us at partners@remotejobboard.example. There\'s no cost.'
        },
        {
          q: 'What are the requirements for inclusion?',
          a: 'We require: (1) Genuinely remote-first or remote-friendly culture, (2) Public career page with structured job listings, (3) No agency/recruiter postings, (4) Accurate remote location info on each job.'
        },
        {
          q: 'Can I pay to feature my jobs?',
          a: 'No. We don\'t offer paid placement, featured listings, or sponsored jobs. All listings are treated equally based on relevance to the searcher\'s filters.'
        },
        {
          q: 'How do I update or remove a listing?',
          a: 'Update the job on your career page—we\'ll pick up changes automatically within hours. To remove immediately, contact us with the listing URL.'
        }
      ]
    },
    {
      category: 'Technical & Privacy',
      questions: [
        {
          q: 'Do you track me across the web?',
          a: 'No. We use only essential and optional functional/analytics cookies. No advertising cookies, no cross-site tracking, no third-party marketing pixels. See our Cookie Policy and Privacy Policy for details.'
        },
        {
          q: 'Is there an API?',
          a: 'A public API is planned. Currently, RSS feeds serve as a machine-readable interface for job data. Contact us if you have API needs.'
        },
        {
          q: 'Can I self-host Remote Job Board?',
          a: 'Yes! The source code is open source (MIT license) on GitHub. You can deploy your own instance.'
        },
        {
          q: 'What tech stack do you use?',
          a: 'Next.js 14 (App Router), TypeScript, Tailwind CSS, PostgreSQL (Prisma), deployed on Vercel. Background fetchers in Python.'
        }
      ]
    }
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
      <header className="mb-12 text-center">
        <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">Frequently Asked Questions</h1>
        <p className="text-xl text-gray-600">Everything you need to know about Remote Job Board</p>
      </header>

      <nav className="mb-10 bg-white rounded-lg border border-gray-200 p-4 sticky top-24 z-10" aria-label="FAQ categories">
        <ul className="flex flex-wrap gap-2 justify-center" role="list">
          {faqs.map((cat) => (
            <li key={cat.category}>
              <a
                href={`#${cat.category.toLowerCase()}`}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-50 border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors"
              >
                {cat.category}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="space-y-10">
        {faqs.map((cat) => (
          <section key={cat.category} id={cat.category.toLowerCase()} className="bg-white rounded-lg border border-gray-200 p-6 sm:p-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6 pb-3 border-b border-gray-200">{cat.category}</h2>
            <dl className="space-y-6">
              {cat.questions.map((faq, i) => (
                <div key={i} className="border-b border-gray-100 last:border-0 pb-6 last:pb-0">
                  <dt className="text-lg font-medium text-gray-900 mb-2">{faq.q}</dt>
                  <dd className="text-gray-700 leading-relaxed">{faq.a}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>

      <section className="mt-16 text-center">
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">Still have questions?</h2>
        <p className="text-gray-600 mb-6 max-w-xl mx-auto">
          Can't find what you're looking for? We're happy to help.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a href="mailto:support@remotejobboard.example" className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            Email Support
          </a>
          <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-gray-900 text-white font-medium rounded-lg hover:bg-gray-800 transition-colors">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/>
            </svg>
            GitHub Issues
          </a>
        </div>
      </section>

      <footer className="mt-16 border-t border-gray-200 pt-8">
        <p className="text-gray-600 text-center">
          <a href="/" className="text-blue-600 hover:underline">← Back to Remote Job Board</a>
        </p>
      </footer>
    </div>
  );
}