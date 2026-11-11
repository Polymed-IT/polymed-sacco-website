import React, { useRef } from 'react';
import { PolymedLogo } from '../PolymedLogo';
import { Menu } from 'lucide-react';

interface ITHeaderProps {
  onToggleMenu: () => void;
  unreadQueriesCount?: number;
  onNavigate?: (path: string) => void;
  onLogout?: () => void;
  onOpenMobileQueries?: () => void;
  userName?: string;
  userRole?: string;
  userDept?: string;
}

export const ITHeader: React.FC<ITHeaderProps> = ({
  onToggleMenu,
  onNavigate,
}) => {
  // 5-click logo navigation handler to return to homepage
  const logoClickCountRef = useRef(0);
  const logoClickTimerRef = useRef<NodeJS.Timeout | null>(null);

  const handleLogoClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    logoClickCountRef.current += 1;

    if (logoClickTimerRef.current) {
      clearTimeout(logoClickTimerRef.current);
    }

    if (logoClickCountRef.current >= 5) {
      logoClickCountRef.current = 0;
      logoClickTimerRef.current = null;
      if (onNavigate) {
        onNavigate('/');
      }
      return;
    }

    logoClickTimerRef.current = setTimeout(() => {
      logoClickCountRef.current = 0;
      logoClickTimerRef.current = null;
    }, 2000);
  };

  return (
    <header className="h-16 sm:h-[70px] bg-white border-b border-slate-200 sticky top-0 z-30 transition-all">
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 grid grid-cols-3 items-center">
        
        {/* LEFT: ☰ MENU */}
        <div className="flex items-center justify-start">
          <button
            type="button"
            onClick={onToggleMenu}
            className="inline-flex items-center gap-2.5 px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-lg text-slate-800 hover:text-[#1a56db] hover:bg-slate-100 active:bg-slate-200 transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#1a56db]/20"
            aria-label="Open Navigation Menu"
            title="Open Navigation Menu"
          >
            <Menu className="w-5 h-5 sm:w-6 sm:h-6 text-slate-800" />
            <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-800">
              MENU
            </span>
          </button>
        </div>

        {/* CENTER: Official Polymed SACCO Logo */}
        <div className="flex items-center justify-center">
          <div
            onClick={handleLogoClick}
            className="cursor-pointer select-none py-1 px-2 rounded-lg hover:opacity-95 transition-opacity flex items-center justify-center"
            title="Polymed SACCO IT Portal (Click 5 times to return to homepage)"
            role="button"
          >
            <PolymedLogo size="sm" />
          </div>
        </div>

        {/* RIGHT: IT ADMINISTRATION */}
        <div className="flex items-center justify-end">
          <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-700 text-right">
            IT ADMINISTRATION
          </span>
        </div>

      </div>
    </header>
  );
};
