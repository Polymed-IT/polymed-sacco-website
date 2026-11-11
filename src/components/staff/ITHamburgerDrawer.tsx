import React, { useEffect } from 'react';
import { PolymedLogo } from '../PolymedLogo';
import {
  X,
  Home,
  MessageSquare,
  Newspaper,
  Building2,
  Globe,
  Image as ImageIcon,
  FileText,
  Briefcase,
  Users,
  ClipboardList,
  Settings,
  BarChart3,
  UserCheck,
  LogOut,
  ChevronRight
} from 'lucide-react';

interface ITHamburgerDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  activeTab: string;
  onSelectTab: (tabId: string) => void;
  onLogout: () => void;
  queriesCount?: number;
}

export const ITHamburgerDrawer: React.FC<ITHamburgerDrawerProps> = ({
  isOpen,
  onClose,
  activeTab,
  onSelectTab,
  onLogout,
  queriesCount = 8,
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

  const handleItemClick = (tabId: string) => {
    if (tabId === 'logout') {
      onLogout();
    } else {
      onSelectTab(tabId);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop overlay */}
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity duration-300"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Full-height slide-out menu from the LEFT */}
      <div className="fixed inset-y-0 left-0 max-w-full flex">
        <div className="w-80 sm:w-96 bg-white shadow-2xl border-r border-slate-200 flex flex-col h-full transform transition-transform duration-300 ease-in-out">
          
          {/* Menu Brand Header */}
          <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
            <div className="flex items-center gap-3">
              <div className="p-0.5">
                <PolymedLogo size="sm" />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-black uppercase tracking-wider text-slate-900">
                  POLYMED SACCO
                </span>
                <span className="text-[11px] font-bold text-[#1a56db] uppercase tracking-wider">
                  IT ADMINISTRATION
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
            
            {/* MAIN */}
            <div>
              <div className="px-3 pb-2 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                MAIN
              </div>
              <button
                type="button"
                onClick={() => handleItemClick('dashboard')}
                className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-bold flex items-center justify-between transition-colors cursor-pointer ${
                  activeTab === 'dashboard'
                    ? 'bg-[#1a56db] text-white shadow-xs'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-[#1a56db]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Home className="w-4 h-4 flex-shrink-0" />
                  <span>Dashboard</span>
                </div>
                {activeTab !== 'dashboard' && <ChevronRight className="w-4 h-4 opacity-50" />}
              </button>
            </div>

            {/* MOBILE BANKING */}
            <div>
              <div className="px-3 pb-2 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                MOBILE BANKING
              </div>
              <button
                type="button"
                onClick={() => handleItemClick('queries')}
                className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-bold flex items-center justify-between transition-colors cursor-pointer ${
                  activeTab === 'queries'
                    ? 'bg-[#1a56db] text-white shadow-xs'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-[#1a56db]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <MessageSquare className="w-4 h-4 flex-shrink-0" />
                  <span>New Queries</span>
                </div>
                <span
                  className={`px-2 py-0.5 text-xs font-extrabold rounded-full ${
                    activeTab === 'queries'
                      ? 'bg-white text-[#1a56db]'
                      : 'bg-blue-100 text-[#1a56db]'
                  }`}
                >
                  {queriesCount}
                </span>
              </button>
            </div>

            {/* WEBSITE MANAGEMENT */}
            <div>
              <div className="px-3 pb-2 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                WEBSITE MANAGEMENT
              </div>
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => handleItemClick('news')}
                  className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-bold flex items-center justify-between transition-colors cursor-pointer ${
                    activeTab === 'news'
                      ? 'bg-[#1a56db] text-white shadow-xs'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-[#1a56db]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Newspaper className="w-4 h-4 flex-shrink-0" />
                    <span>News & Updates</span>
                  </div>
                  {activeTab !== 'news' && <ChevronRight className="w-4 h-4 opacity-50" />}
                </button>

                <button
                  type="button"
                  onClick={() => handleItemClick('about')}
                  className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-bold flex items-center justify-between transition-colors cursor-pointer ${
                    activeTab === 'about'
                      ? 'bg-[#1a56db] text-white shadow-xs'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-[#1a56db]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Building2 className="w-4 h-4 flex-shrink-0" />
                    <span>About Us</span>
                  </div>
                  {activeTab !== 'about' && <ChevronRight className="w-4 h-4 opacity-50" />}
                </button>

                <button
                  type="button"
                  onClick={() => handleItemClick('content')}
                  className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-bold flex items-center justify-between transition-colors cursor-pointer ${
                    activeTab === 'content'
                      ? 'bg-[#1a56db] text-white shadow-xs'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-[#1a56db]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Globe className="w-4 h-4 flex-shrink-0" />
                    <span>Website Content</span>
                  </div>
                  {activeTab !== 'content' && <ChevronRight className="w-4 h-4 opacity-50" />}
                </button>

                <button
                  type="button"
                  onClick={() => handleItemClick('media')}
                  className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-bold flex items-center justify-between transition-colors cursor-pointer ${
                    activeTab === 'media'
                      ? 'bg-[#1a56db] text-white shadow-xs'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-[#1a56db]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <ImageIcon className="w-4 h-4 flex-shrink-0" />
                    <span>Images & Media</span>
                  </div>
                  {activeTab !== 'media' && <ChevronRight className="w-4 h-4 opacity-50" />}
                </button>

                <button
                  type="button"
                  onClick={() => handleItemClick('forms')}
                  className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-bold flex items-center justify-between transition-colors cursor-pointer ${
                    activeTab === 'forms'
                      ? 'bg-[#1a56db] text-white shadow-xs'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-[#1a56db]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <FileText className="w-4 h-4 flex-shrink-0" />
                    <span>Forms & Downloads</span>
                  </div>
                  {activeTab !== 'forms' && <ChevronRight className="w-4 h-4 opacity-50" />}
                </button>

                <button
                  type="button"
                  onClick={() => handleItemClick('careers')}
                  className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-bold flex items-center justify-between transition-colors cursor-pointer ${
                    activeTab === 'careers'
                      ? 'bg-[#1a56db] text-white shadow-xs'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-[#1a56db]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Briefcase className="w-4 h-4 flex-shrink-0" />
                    <span>Vacancies & Careers</span>
                  </div>
                  {activeTab !== 'careers' && <ChevronRight className="w-4 h-4 opacity-50" />}
                </button>
              </div>
            </div>

            {/* SYSTEM ADMINISTRATION */}
            <div>
              <div className="px-3 pb-2 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                SYSTEM ADMINISTRATION
              </div>
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => handleItemClick('staff')}
                  className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-bold flex items-center justify-between transition-colors cursor-pointer ${
                    activeTab === 'staff'
                      ? 'bg-[#1a56db] text-white shadow-xs'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-[#1a56db]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Users className="w-4 h-4 flex-shrink-0" />
                    <span>Staff & Administrators</span>
                  </div>
                  {activeTab !== 'staff' && <ChevronRight className="w-4 h-4 opacity-50" />}
                </button>

                <button
                  type="button"
                  onClick={() => handleItemClick('audit')}
                  className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-bold flex items-center justify-between transition-colors cursor-pointer ${
                    activeTab === 'audit'
                      ? 'bg-[#1a56db] text-white shadow-xs'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-[#1a56db]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <ClipboardList className="w-4 h-4 flex-shrink-0" />
                    <span>Audit Logs</span>
                  </div>
                  {activeTab !== 'audit' && <ChevronRight className="w-4 h-4 opacity-50" />}
                </button>

                <button
                  type="button"
                  onClick={() => handleItemClick('settings')}
                  className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-bold flex items-center justify-between transition-colors cursor-pointer ${
                    activeTab === 'settings'
                      ? 'bg-[#1a56db] text-white shadow-xs'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-[#1a56db]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Settings className="w-4 h-4 flex-shrink-0" />
                    <span>System Settings</span>
                  </div>
                  {activeTab !== 'settings' && <ChevronRight className="w-4 h-4 opacity-50" />}
                </button>

                <button
                  type="button"
                  onClick={() => handleItemClick('reports')}
                  className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-bold flex items-center justify-between transition-colors cursor-pointer ${
                    activeTab === 'reports'
                      ? 'bg-[#1a56db] text-white shadow-xs'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-[#1a56db]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <BarChart3 className="w-4 h-4 flex-shrink-0" />
                    <span>Reports</span>
                  </div>
                  {activeTab !== 'reports' && <ChevronRight className="w-4 h-4 opacity-50" />}
                </button>
              </div>
            </div>

            {/* ACCOUNT */}
            <div>
              <div className="px-3 pb-2 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                ACCOUNT
              </div>
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => handleItemClick('account_settings')}
                  className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-bold flex items-center justify-between transition-colors cursor-pointer ${
                    activeTab === 'account_settings'
                      ? 'bg-[#1a56db] text-white shadow-xs'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-[#1a56db]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <UserCheck className="w-4 h-4 flex-shrink-0" />
                    <span>Account Settings</span>
                  </div>
                  {activeTab !== 'account_settings' && <ChevronRight className="w-4 h-4 opacity-50" />}
                </button>

                <button
                  type="button"
                  onClick={() => handleItemClick('logout')}
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-3 text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer mt-1"
                >
                  <LogOut className="w-4 h-4 flex-shrink-0" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>

          </div>

          {/* Drawer Footer */}
          <div className="p-4 border-t border-slate-200 bg-slate-50 text-[11px] text-slate-500 font-medium text-center">
            Polymed SACCO • IT Administration Control
          </div>

        </div>
      </div>
    </div>
  );
};
