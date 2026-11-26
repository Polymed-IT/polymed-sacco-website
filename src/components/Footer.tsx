import React from 'react';
import { PolymedLogo } from './PolymedLogo';
import { MapPin, Phone, Mail, Globe, Clock, ChevronRight } from 'lucide-react';

interface FooterProps {
  onNavigate?: (path: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate = (_path: string) => {} }) => {
  const handleLinkClick = (path: string, e: React.MouseEvent) => {
    e.preventDefault();
    if (onNavigate) {
      onNavigate(path);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#03152d] text-slate-300 pt-16 pb-8 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main 4 Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 pb-12 border-b border-slate-800">
          {/* Column 1: Brand Info (lg:col-span-4) */}
          <div className="lg:col-span-4 space-y-5">
            <PolymedLogo variant="dark" size="md" />
            <p className="text-sm text-slate-400 leading-relaxed font-normal pt-2 pr-4">
              We are a member-owned Savings and Credit Cooperative committed to improving the financial well-being of our members and communities across Malawi.
            </p>
          </div>

          {/* Column 2: Quick Links (lg:col-span-2) */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-white text-base font-bold font-heading uppercase tracking-wider">
              Quick Links
            </h4>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: 'Home', href: '/' },
                { label: 'About Us', href: '/about' },
                { label: 'Applications', href: '/applications' },
                { label: 'Careers', href: '/careers' },
                { label: 'News', href: '/news' },
                { label: 'Contact Us', href: '/contact' },
              ].map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    onClick={(e) => handleLinkClick(link.href, e)}
                    className="hover:text-[#00AEEF] transition-colors flex items-center gap-1.5 group text-slate-300"
                  >
                    <ChevronRight className="w-3.5 h-3.5 text-[#00AEEF] group-hover:translate-x-1 transition-transform" />
                    <span>{link.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Contact Us (lg:col-span-3) */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="text-white text-base font-bold font-heading uppercase tracking-wider">
              Contact Us
            </h4>
            <ul className="space-y-3 text-sm text-slate-300">
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#00AEEF] flex-shrink-0 mt-1" />
                <span>Head Office, Blantyre, Malawi</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#00AEEF] flex-shrink-0" />
                <a
                  href="tel:+265883335340"
                  className="hover:text-[#00AEEF] transition-colors"
                >
                  +265 883 335 340
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-[#00AEEF] flex-shrink-0" />
                <a href="mailto:info@polymedsacco.com" className="hover:text-[#00AEEF] transition-colors">
                  info@polymedsacco.com
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Globe className="w-4 h-4 text-[#00AEEF] flex-shrink-0" />
                <span>www.polymedsacco.com</span>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#00AEEF] flex-shrink-0 mt-1" />
                <div className="flex flex-col text-xs text-slate-400">
                  <span>Mon - Fri: 08:00 - 17:00</span>
                  <span>Sat: 08:00 - 12:00</span>
                </div>
              </li>
            </ul>
          </div>

          {/* Column 4: Follow Us & Social Media (lg:col-span-3) */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="text-white text-base font-bold font-heading uppercase tracking-wider">
              Follow Us
            </h4>
            <div className="flex items-center gap-3 pt-1">
              {/* Facebook (Non-clickable until official page linked) */}
              <div
                title="Official Facebook Page (Coming Soon)"
                className="w-10 h-10 rounded-full bg-blue-600/80 text-white flex items-center justify-center shadow-md cursor-default select-none"
              >
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
              </div>

              {/* LinkedIn (Non-clickable until official page linked) */}
              <div
                title="Official LinkedIn (Coming Soon)"
                className="w-10 h-10 rounded-full bg-[#00AEEF]/90 text-white flex items-center justify-center shadow-md cursor-default select-none"
              >
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                  <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                </svg>
              </div>

              {/* X / Twitter (Non-clickable until official page linked) */}
              <div
                title="Official X Channel (Coming Soon)"
                className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 text-white flex items-center justify-center shadow-md cursor-default select-none"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                </svg>
              </div>

              {/* Instagram (Non-clickable until official page linked) */}
              <div
                title="Official Instagram (Coming Soon)"
                className="w-10 h-10 rounded-full bg-pink-600/80 text-white flex items-center justify-center shadow-md cursor-default select-none"
              >
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                </svg>
              </div>

              {/* YouTube (Non-clickable until official page linked) */}
              <div
                title="Official YouTube (Coming Soon)"
                className="w-10 h-10 rounded-full bg-red-600/80 text-white flex items-center justify-center shadow-md cursor-default select-none"
              >
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                </svg>
              </div>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed pt-2">
              Stay connected with Polymed SACCO announcements, AGM dates, and financial advice.
            </p>
          </div>
        </div>

        {/* Bottom Copyright Row */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© 2024 Polymed SACCO Limited. All Rights Reserved.</p>
          <div className="flex items-center gap-6">
            <span className="text-slate-500 cursor-default">
              Privacy Policy
            </span>
            <span>|</span>
            <span className="text-slate-500 cursor-default">
              Terms & Conditions
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
