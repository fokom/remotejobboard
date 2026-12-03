'use client';

import { useState, useEffect, useRef } from 'react';

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLUListElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Toggle menu (mobile/tablet)
  const toggleMenu = () => {
    setIsMenuOpen(prev => !prev);
  };

  // Handle menu close on navigation (mobile/tablet)
  const handleNavClick = () => {
    if (window.innerWidth < 1024) {
      setIsMenuOpen(false);
    }
  };

  // Close menu on outside click (mobile/tablet)
  useEffect(() => {
    if (!isMenuOpen) return;
    
    function handleOutsideClick(event: MouseEvent) {
      setTimeout(() => {
        if (menuButtonRef.current?.contains(event.target as Node)) return;
        if (navRef.current?.contains(event.target as Node)) return;
        setIsMenuOpen(false);
      }, 0);
    }
    
    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, [isMenuOpen]);

  // Close menu on Escape key
  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape' && isMenuOpen) {
        setIsMenuOpen(false);
      }
    }
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isMenuOpen]);

  return (
    <header 
      ref={headerRef} 
      className="site-header bg-white border-b border-gray-200 sticky top-0 z-40"
    >
      <div className="header-inner max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-4">
          <div className="flex items-center gap-3 flex-shrink-0 min-w-0">
            <a href="/" className="flex items-center gap-3" aria-label="Remote Job Board Home">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center flex-shrink-0">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <div className="min-w-0">
                <h1 className="text-xl font-bold text-gray-900 truncate">Remote Job Board</h1>
                <p className="text-xs text-gray-500 truncate sm:block hidden">Find your next remote opportunity</p>
              </div>
            </a>
          </div>

          <nav className="site-nav flex-shrink-0" aria-label="Primary navigation">
            {/* Mobile/Tablet menu button */}
            <button
              ref={menuButtonRef}
              type="button"
              className="menu-button lg:hidden flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 bg-gray-50 border border-gray-300 rounded-lg hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              onClick={toggleMenu}
              aria-controls="site-menu"
              aria-label="Toggle navigation menu"
              aria-expanded={isMenuOpen}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
              <span>Menu</span>
            </button>

            {/* Navigation links - popover on mobile, inline on desktop */}
            {mounted && (
              <ul
                ref={navRef}
                id="site-menu"
                className={`site-menu ${isMenuOpen ? 'is-open' : ''}`}
                role="list"
              >
                <li>
                  <a 
                    href="/" 
                    className="nav-link px-3 py-2 text-sm font-medium text-blue-600 bg-blue-50 rounded-lg"
                    aria-current="page"
                    onClick={handleNavClick}
                  >
                    Browse Jobs
                  </a>
                </li>
                <li>
                  <a 
                    href="/blog" 
                    className="nav-link px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                    onClick={handleNavClick}
                  >
                    Blog
                  </a>
                </li>
                <li>
                  <a 
                    href="/about" 
                    className="nav-link px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                    onClick={handleNavClick}
                  >
                    About
                  </a>
                </li>
                <li>
                  <a 
                    href="/companies" 
                    className="nav-link px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                    onClick={handleNavClick}
                  >
                    Companies
                  </a>
                </li>
              </ul>
            )}
          </nav>
        </div>
      </div>

      {/* Modern CSS for responsive navbar */}
      <style jsx>{`
        /* ========================================
           MEASUREMENT STATE - disable transitions
        ======================================== */
        .site-header.is-measuring * {
          transition: none !important;
        }

        /* Nav link styles (shared) */
        .nav-link {
          display: block;
          border-radius: 0.5rem;
          transition: background-color 0.15s ease;
        }

        .nav-link:focus-visible {
          outline: 2px solid #2563eb;
          outline-offset: 2px;
        }

        /* ========================================
           HEADER - Desktop: Inline navigation (lg+)
           Default styles for desktop
        ======================================== */
        .site-header .menu-button {
          display: none;
        }

        .site-header .site-menu {
          position: static;
          display: flex;
          align-items: center;
          gap: 0.25rem;
          width: auto;
          max-width: none;
          height: auto;
          max-height: none;
          overflow: visible;
          margin: 0;
          padding: 0;
          border: 0;
          background: transparent;
          box-shadow: none;
        }

        .site-header .site-menu::backdrop {
          display: none;
        }

        /* ========================================
           HEADER - Mobile & Tablet: Popover menu (< lg)
           Override with media query
        ======================================== */
        @media (max-width: 1023px) {
          .site-header .menu-button {
            display: flex;
          }

          .site-header .site-menu {
            position: fixed;
            inset: auto;
            top: anchor(--menu-button bottom);
            right: 1rem;
            width: min(80dvw, 24rem);
            max-width: calc(100dvw - 2rem);
            height: fit-content;
            max-height: calc(100dvh - 6rem);
            margin-top: 0.5rem;
            overflow: auto;
            border: 1px solid #e5e7eb;
            border-radius: 0.5rem;
            box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1);
            background: white;
            padding: 0.5rem;
            gap: 0.25rem;
            z-index: 50;
            display: none;
          }

          /* Anchor positioning fallback */
          .site-header .site-menu {
            top: 4.75rem; /* Fallback for browsers without anchor() */
            top: anchor(--menu-button bottom);
          }

          .menu-button {
            anchor-name: --menu-button;
          }

          /* Transitions (respects prefers-reduced-motion) */
          @media (prefers-reduced-motion: no-preference) {
            .site-header .site-menu.is-open {
              animation: fadeIn 0.15s ease-out;
            }
            
            @starting-style {
              .site-header .site-menu.is-open {
                opacity: 0;
                transform: translateY(-4px);
              }
            }
          }

          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(-4px); }
            to { opacity: 1; transform: translateY(0); }
          }

          /* Ensure menu is hidden when not open */
          .site-header .site-menu {
            display: none;
          }

          /* Show menu when open */
          .site-header .site-menu.is-open {
            display: grid;
          }
        }
      `}</style>
    </header>
  );
}