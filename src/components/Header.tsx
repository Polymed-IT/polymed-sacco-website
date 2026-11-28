import React, { useState, useEffect } from 'react';
import { PolymedLogo } from './PolymedLogo';
import { Menu, X } from 'lucide-react';
import { NavItem } from '../types';

interface HeaderProps {
  currentPath?: string;
  onNavigate?: (path: string) => void;
}

const navItems: NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'About Us', href: '/about' },
  { label: 'Forms', href: '/applications' },
  { label: 'Loan Calculator', href: '/loan-calculator' },
  { label: 'Careers', href: '/careers' },
  { label: 'News', href: '/news' },
  { label: 'Contact Us', href: '/contact' },
];

export const Header: React.FC<HeaderProps> = ({
  currentPath = '/',
  onNavigate = (_path: string) => {},
}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const clickCountRef = React.useRef(0);
  const clickTimerRef = React.useRef<NodeJS.Timeout | null>(null);
  const singleClickTimerRef = React.useRef<NodeJS.Timeout | null>(null);

  const handleLogoClick = (e: React.MouseEvent) => {
    e.preventDefault();

    clickCountRef.current += 1;

    // Cancel single-click navigation timer if additional clicks arrive rapidly
    if (singleClickTimerRef.current) {
      clearTimeout(singleClickTimerRef.current);
      singleClickTimerRef.current = null;
    }

    // Reset 2-second timeout window
    if (clickTimerRef.current) {
      clearTimeout(clickTimerRef.current);
    }

    if (clickCountRef.current >= 5) {
      clickCountRef.current = 0;
      clickTimerRef.current = null;
      setIsMobileMenuOpen(false);
      onNavigate('/staff/login');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Buffer single-click navigation by 250ms to allow multi-click detection
    if (clickCountRef.current === 1) {
      singleClickTimerRef.current = setTimeout(() => {
        onNavigate('/');
        setIsMobileMenuOpen(false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 250);
    }

    // Reset counter if 2 seconds elapse before reaching 5 clicks
    clickTimerRef.current = setTimeout(() => {
      clickCountRef.current = 0;
      clickTimerRef.current = null;
    }, 2000);
  };

  const handleLinkClick = (href: string, e: React.MouseEvent) => {
    e.preventDefault();
    if (href === '/loan-calculator') {
      return;
    }
    onNavigate(href);
    setIsMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-white transition-all duration-300">
      {/* Main Navigation Bar */}
      <div
        className={`w-full bg-white border-b border-slate-100 transition-all duration-300 ${
          isScrolled ? 'py-2.5 shadow-md bg-white/95 backdrop-blur-md' : 'py-3.5 shadow-xs'
        }`}
      >
        <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-10 flex items-center justify-between gap-4">
          {/* Official Polymed Logo */}
          <a
            href="/"
            onClick={handleLogoClick}
            className="focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-lg p-0.5 transition-transform hover:opacity-95 flex-shrink-0 cursor-pointer select-none flex items-center"
            aria-label="Polymed SACCO Home"
          >
            <PolymedLogo size={isScrolled ? 'sm' : 'md'} className="shrink-0" />

            {/* Thin vertical light-blue divider line */}
            <div className="h-7 sm:h-9 w-[1.5px] bg-[#00AEEF]/50 mx-3 sm:mx-3.5 shrink-0 rounded-full" />

            <div className="flex flex-col justify-center">
              <span className="font-extrabold text-[#00AEEF] tracking-tight text-lg sm:text-2xl font-heading leading-none">
                POLYMED SACCO
              </span>
              <span className="text-[8px] sm:text-[10px] font-bold text-slate-800 tracking-[0.25em] sm:tracking-[0.28em] uppercase leading-none mt-1 sm:mt-1.5">
                SERVING OUR SAVINGS
              </span>
            </div>
          </a>

          {/* Desktop Navigation Links (17px, increased spacing, shifted closer to logo) */}
          <nav className="hidden xl:flex items-center gap-8 2xl:gap-10 xl:ml-10 2xl:ml-12">
            {navItems.map((item) => {
              const safePath = currentPath || '/';
              const isLoanCalculator = item.href === '/loan-calculator';
              const isActive =
                !isLoanCalculator &&
                (safePath === item.href ||
                  (item.href !== '/' && safePath.startsWith(item.href)) ||
                  (item.href === '/applications' &&
                    (safePath.startsWith('/downloads') ||
                      safePath.startsWith('/membership-application') ||
                      safePath.startsWith('/kyc') ||
                      safePath.startsWith('/loan-application') ||
                      safePath === '/loan' ||
                      safePath.startsWith('/apply-loan') ||
                      safePath.startsWith('/apply-for-a-loan') ||
                      safePath.startsWith('/mobile-banking') ||
                      safePath.startsWith('/savings-withdrawal') ||
                      safePath.startsWith('/member-savings-withdrawal'))));

              return (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={(e) => handleLinkClick(item.href, e)}
                  className={`text-[17px] font-bold whitespace-nowrap transition-all duration-200 relative py-2 ${
                    isActive
                      ? 'text-[#00AEEF]'
                      : 'text-slate-700 hover:text-[#00AEEF]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 w-full h-[2.5px] bg-[#00AEEF] rounded-full transition-all duration-300" />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Member Portal Button (Far Right on Desktop) */}
          <div className="hidden xl:flex items-center ml-auto pl-6">
            <button
              type="button"
              onClick={() => onNavigate('/login')}
              className="px-4 py-2 bg-[#00AEEF] hover:bg-[#009cd7] text-white rounded-lg text-sm font-bold whitespace-nowrap flex items-center justify-center shadow-sm transition-all duration-200 cursor-pointer flex-shrink-0"
            >
              <span>Member Portal</span>
            </button>
          </div>

          {/* Mobile & Tablet Hamburger Toggle Button (< 1280px) */}
          <div className="flex xl:hidden justify-end">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-lg text-slate-700 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600 transition-colors"
              aria-label="Toggle Navigation Menu"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet Menu Drawer (< 1280px) */}
      {isMobileMenuOpen && (
        <div className="xl:hidden fixed inset-x-0 top-[60px] bg-white border-b border-slate-200 shadow-2xl z-50 animate-in slide-in-from-top-2 duration-200 max-h-[calc(100vh-60px)] overflow-y-auto">
          <div className="max-w-7xl mx-auto px-5 py-4 flex flex-col space-y-1.5">
            {navItems.map((item) => {
              const safePath = currentPath || '/';
              const isLoanCalculator = item.href === '/loan-calculator';
              const isActive =
                !isLoanCalculator &&
                (safePath === item.href ||
                  (item.href !== '/' && safePath.startsWith(item.href)) ||
                  (item.href === '/applications' &&
                    (safePath.startsWith('/downloads') ||
                      safePath.startsWith('/membership-application') ||
                      safePath.startsWith('/kyc') ||
                      safePath.startsWith('/loan-application') ||
                      safePath === '/loan' ||
                      safePath.startsWith('/apply-loan') ||
                      safePath.startsWith('/apply-for-a-loan') ||
                      safePath.startsWith('/mobile-banking') ||
                      safePath.startsWith('/savings-withdrawal') ||
                      safePath.startsWith('/member-savings-withdrawal'))));

              return (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={(e) => handleLinkClick(item.href, e)}
                  className={`text-sm font-bold py-2.5 px-3.5 rounded-lg transition-all flex items-center justify-between ${
                    isActive
                      ? 'bg-[#E8F7FF] text-[#00AEEF]'
                      : 'text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && <span className="w-2 h-2 rounded-full bg-[#00AEEF]" />}
                </a>
              );
            })}

            <div className="pt-2">
              <button
                type="button"
                onClick={(e) => {
                  handleLinkClick('/login', e);
                }}
                className="w-full py-2.5 px-4 bg-[#00AEEF] hover:bg-[#009cd7] text-white rounded-xl text-sm font-bold flex items-center justify-center shadow-sm cursor-pointer"
              >
                <span>Member Portal</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};


