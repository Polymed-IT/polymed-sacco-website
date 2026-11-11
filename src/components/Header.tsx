import React, { useState, useEffect } from 'react';
import { PolymedLogo } from './PolymedLogo';
import { Menu, X, Phone, Mail, Clock, ShieldCheck } from 'lucide-react';
import { NavItem } from '../types';

interface HeaderProps {
  currentPath?: string;
  onNavigate?: (path: string) => void;
}

const navItems: NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'About Us', href: '/about' },
  { label: 'Downloads', href: '/downloads' },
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
    onNavigate(href);
    setIsMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-white transition-all duration-300">
      {/* Top Contact Bar */}
      <div className={`hidden md:block bg-[#0f172a] text-slate-300 text-xs py-2 transition-all duration-300 ${isScrolled ? 'h-0 py-0 opacity-0 overflow-hidden' : 'opacity-100'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          {/* Left Contact Info */}
          <div className="flex items-center space-x-6">
            <a href="tel:+2651820100" className="flex items-center gap-1.5 hover:text-white transition-colors">
              <Phone className="w-3.5 h-3.5 text-blue-400" />
              <span>+265 (0) 1 820 100</span>
            </a>
            <a href="mailto:info@polymedsacco.mw" className="flex items-center gap-1.5 hover:text-white transition-colors">
              <Mail className="w-3.5 h-3.5 text-blue-400" />
              <span>info@polymedsacco.mw</span>
            </a>
            <div className="flex items-center gap-1.5 text-slate-400">
              <Clock className="w-3.5 h-3.5 text-blue-400" />
              <span>Mon - Fri: 7:30 AM - 4:30 PM</span>
            </div>
          </div>

          {/* Right Member Assurance Tag */}
          <div className="flex items-center space-x-4">
            <span className="inline-flex items-center gap-1.5 text-blue-300 font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Regulated SACCO Cooperative</span>
            </span>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div
        className={`w-full bg-white border-b border-slate-100 transition-all duration-300 ${
          isScrolled ? 'py-2.5 shadow-md bg-white/95 backdrop-blur-md' : 'py-3.5 shadow-xs'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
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

          {/* Navigation Links & Member Portal Button (Desktop) */}
          <div className="hidden lg:flex items-center space-x-8 lg:space-x-10 lg:ml-auto lg:pl-16">
            <nav className="flex items-center space-x-8 lg:space-x-10">
              {navItems.map((item) => {
                const safePath = currentPath || '/';
                const isActive =
                  safePath === item.href ||
                  (item.href !== '/' && safePath.startsWith(item.href));

                return (
                  <a
                    key={item.label}
                    href={item.href}
                    onClick={(e) => handleLinkClick(item.href, e)}
                    className={`text-[16px] lg:text-[17px] font-bold transition-all duration-200 relative py-2 ${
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

            {/* Member Portal Button */}
            <button
              type="button"
              onClick={() => onNavigate('/login')}
              className="px-4 py-2 bg-[#00AEEF] hover:bg-[#009cd7] text-white rounded-lg text-sm font-bold flex items-center justify-center shadow-sm transition-all duration-200 cursor-pointer flex-shrink-0 ml-1"
            >
              <span>Member Portal</span>
            </button>
          </div>

          {/* Mobile Hamburger Toggle Button */}
          <div className="flex lg:hidden justify-end">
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

      {/* Mobile Menu Drawer */}
      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-x-0 top-[60px] bg-white border-b border-slate-200 shadow-2xl z-50 animate-in slide-in-from-top-2 duration-200 max-h-[calc(100vh-60px)] overflow-y-auto">
          <div className="max-w-7xl mx-auto px-5 py-4 flex flex-col space-y-1.5">
            {navItems.map((item) => {
              const safePath = currentPath || '/';
              const isActive =
                safePath === item.href ||
                (item.href !== '/' && safePath.startsWith(item.href));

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


