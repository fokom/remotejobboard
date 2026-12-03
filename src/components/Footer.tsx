export default function Footer() {
  return (
    <footer className="site-footer bg-gray-950 text-gray-300 border-t border-gray-800 mt-auto" role="contentinfo">
      <div className="footer-inner max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16">
        <div className="footer-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 lg:gap-12">
          {/* Brand section */}
          <div className="footer-brand min-w-0">
            <a href="/" className="flex items-center gap-3 mb-4" aria-label="Remote Job Board Home">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center flex-shrink-0" aria-hidden="true">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <span className="text-xl sm:text-2xl font-bold text-white">Remote Job Board</span>
            </a>
            <p className="footer-description text-base leading-relaxed max-w-xs sm:max-w-sm lg:max-w-xs text-gray-300">
              Discover remote job opportunities from verified companies worldwide. 
              All listings are hand-reviewed for quality and legitimacy.
            </p>
          </div>

          {/* Resources navigation */}
          <nav className="footer-nav" aria-label="Resources">
            <h4 className="footer-heading text-xs sm:text-sm font-semibold uppercase tracking-wider mb-4 text-white">Resources</h4>
            <ul className="space-y-2.5" role="list">
              <li><a href="/about" className="footer-link text-sm text-gray-300 hover:text-white transition-colors duration-150">About Us</a></li>
              <li><a href="/companies" className="footer-link text-sm text-gray-300 hover:text-white transition-colors duration-150">Browse Companies</a></li>
              <li><a href="/blog" className="footer-link text-sm text-gray-300 hover:text-white transition-colors duration-150">Remote Work Blog</a></li>
              <li><a href="/faq" className="footer-link text-sm text-gray-300 hover:text-white transition-colors duration-150">FAQ</a></li>
            </ul>
          </nav>

          {/* Legal navigation */}
          <nav className="footer-nav" aria-label="Legal">
            <h4 className="footer-heading text-xs sm:text-sm font-semibold uppercase tracking-wider mb-4 text-white">Legal</h4>
            <ul className="space-y-2.5" role="list">
              <li><a href="/terms" className="footer-link text-sm text-gray-300 hover:text-white transition-colors duration-150">Terms of Service</a></li>
              <li><a href="/privacy" className="footer-link text-sm text-gray-300 hover:text-white transition-colors duration-150">Privacy Policy</a></li>
              <li><a href="/cookies" className="footer-link text-sm text-gray-300 hover:text-white transition-colors duration-150">Cookie Policy</a></li>
            </ul>
          </nav>

          {/* Contact / Social */}
          <address className="footer-contact" style={{ fontStyle: 'normal' }}>
            <h4 className="footer-heading text-xs sm:text-sm font-semibold uppercase tracking-wider mb-4 text-white">Connect</h4>
            <p className="footer-contact-text text-sm text-gray-400 mb-4">
              Stay updated with the latest remote opportunities
            </p>
            <div className="footer-social flex items-center gap-4" role="list" aria-label="Social media links">
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="footer-social-link w-10 h-10 rounded-lg bg-white/5 text-gray-400 hover:bg-blue-500/20 hover:text-blue-400 transition-all duration-150" aria-label="Follow us on Twitter">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z"/></svg>
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="footer-social-link w-10 h-10 rounded-lg bg-white/5 text-gray-400 hover:bg-blue-500/20 hover:text-blue-400 transition-all duration-150" aria-label="Follow us on LinkedIn">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM2 9h4v12H2zM4 6a2 2 0 100-4 2 2 0 000 4z"/></svg>
              </a>
              <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="footer-social-link w-10 h-10 rounded-lg bg-white/5 text-gray-400 hover:bg-blue-500/20 hover:text-blue-400 transition-all duration-150" aria-label="Follow us on GitHub">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/></svg>
              </a>
              <a href="/rss" className="footer-social-link w-10 h-10 rounded-lg bg-white/5 text-gray-400 hover:bg-blue-500/20 hover:text-blue-400 transition-all duration-150" aria-label="RSS Feed">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 18c0 2.21-1.79 4-4 4S2 20.21 2 18 3.79 14 6 14s4 1.79 4 4zm-6 0c0 1.1.9 2 2 2s2-.9 2-2-.9-2-2-2-2 .9-2 2zm10 0c0 3.31-2.69 6-6 6s-6-2.69-6-6H2c0 4.42 3.58 8 8 8s8-3.58 8-8h-2zm10 0c0 1.1.9 2 2 2s2-.9 2-2-.9-2-2-2-2 .9-2 2z"/></svg>
              </a>
            </div>
          </address>
        </div>

        {/* Bottom bar - Copyright & attribution */}
        <div className="footer-bottom flex flex-col sm:flex-row justify-between items-center gap-4 sm:gap-6 pt-8 mt-8 border-t border-gray-800">
          <p className="footer-copyright text-sm sm:text-base text-gray-500 text-center sm:text-left">
            © {new Date().getFullYear()} Remote Job Board. All rights reserved.
          </p>
          <p className="footer-attribution text-xs sm:text-sm text-gray-600 text-center sm:text-right">
            Built with Next.js · Jobs sourced from verified remote job boards
          </p>
        </div>
      </div>
    </footer>
  );
}