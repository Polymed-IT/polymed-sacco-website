import React, { useEffect } from 'react';
import { PolymedLogo } from '../../PolymedLogo';
import {
  X,
  Home,
  FilePlus2,
  FileText,
  CheckCircle2,
  Layers,
  BarChart3,
  UserCheck,
  LogOut,
  ChevronRight
} from 'lucide-react';

interface LoansHamburgerDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentPath: string;
  onNavigate: (path: string) => void;
  onLogout: () => void;
  newCount?: number;
  totalPendingCount?: number;
}

export const LoansHamburgerDrawer: React.FC<LoansHamburgerDrawerProps> = ({
  isOpen,
  onClose,
  currentPath,
  onNavigate,
  onLogout,
  newCount = 12,
}) => {
  // Listen for Escape key press to close drawer
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Lock body scroll when drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const loanNavItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      path: '/staff/loans',
      icon: <Home className="w-4 h-4 flex-shrink-0" />,
    },
    {
      id: 'new-applications',
      label: 'New Applications',
      path: '/staff/loans/applications/new',
      icon: <FilePlus2 className="w-4 h-4 flex-shrink-0" />,
      badge: newCount > 0 ? `${newCount}` : undefined,
      badgeColor: 'bg-blue-100 text-blue-800',
    },
    {
      id: 'applications',
      label: 'Applications',
      path: '/staff/loans/applications',
      icon: <FileText className="w-4 h-4 flex-shrink-0" />,
    },
    {
      id: 'active',
      label: 'Active Loans',
      path: '/staff/loans/active',
      icon: <CheckCircle2 className="w-4 h-4 flex-shrink-0" />,
    },
    {
      id: 'products',
      label: 'Loan Products',
      path: '/staff/loans/products',
      icon: <Layers className="w-4 h-4 flex-shrink-0" />,
    },
    {
      id: 'reports',
      label: 'Reports',
      path: '/staff/loans/reports',
      icon: <BarChart3 className="w-4 h-4 flex-shrink-0" />,
    },
  ];

  const handleItemClick = (path: string) => {
    onNavigate(path);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true">
      {/* Backdrop overlay */}
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity duration-300"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Full-height slide-out menu from the LEFT */}
      <div className="fixed inset-y-0 left-0 max-w-full flex">
        <div className="w-80 sm:w-88 bg-white shadow-2xl border-r border-slate-200 flex flex-col h-full transform transition-transform duration-300 ease-in-out">
          
          {/* Menu Brand Header */}
          <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50/80">
            <div className="flex items-center gap-3">
              <div className="p-0.5">
                <PolymedLogo size="sm" />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-black uppercase tracking-wider text-slate-900">
                  POLYMED SACCO
                </span>
                <span className="text-[11px] font-bold text-[#1a56db] uppercase tracking-wider">
                  LOANS DEPARTMENT
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#1a56db]/20"
              aria-label="Close menu"
              title="Close Menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Menu Items */}
          <div className="flex-1 overflow-y-auto p-4 space-y-6">
            
            {/* LOANS SECTION */}
            <div>
              <div className="px-3 pb-2 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                LOANS
              </div>
              <div className="space-y-1">
                {loanNavItems.map((item) => {
                  const isActive = currentPath === item.path;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleItemClick(item.path)}
                      className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-bold flex items-center justify-between transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#1a56db] text-white shadow-xs'
                          : 'text-slate-700 hover:bg-slate-100 hover:text-[#1a56db]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        {item.icon}
                        <span>{item.label}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {item.badge && (
                          <span
                            className={`px-2 py-0.5 text-xs font-extrabold rounded-full ${
                              isActive ? 'bg-white text-[#1a56db]' : item.badgeColor || 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                        {!isActive && <ChevronRight className="w-4 h-4 opacity-40" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* DIVIDER */}
            <hr className="border-slate-200" />

            {/* ACCOUNT SECTION */}
            <div>
              <div className="px-3 pb-2 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                ACCOUNT
              </div>
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => handleItemClick('/staff/loans/account')}
                  className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-bold flex items-center justify-between transition-colors cursor-pointer ${
                    currentPath === '/staff/loans/account'
                      ? 'bg-[#1a56db] text-white shadow-xs'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-[#1a56db]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <UserCheck className="w-4 h-4 flex-shrink-0" />
                    <span>Account Settings</span>
                  </div>
                  {currentPath !== '/staff/loans/account' && <ChevronRight className="w-4 h-4 opacity-40" />}
                </button>
              </div>
            </div>

          </div>

          {/* Bottom Sign Out */}
          <div className="p-4 border-t border-slate-200 bg-slate-50">
            <button
              type="button"
              onClick={() => {
                onLogout();
                onClose();
              }}
              className="w-full px-3.5 py-2.5 rounded-xl text-sm font-bold text-rose-600 hover:bg-rose-50 hover:text-rose-700 transition-colors flex items-center gap-3 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};
