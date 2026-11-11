import React, { useState } from 'react';
import { ITHeader } from './ITHeader';
import { ITHamburgerDrawer } from './ITHamburgerDrawer';
import { ITPlaceholderModal } from './ITPlaceholderModal';
import { ITMobileBankingQueriesPage } from './ITMobileBankingQueriesPage';
import { ITMobileBankingQueryDetailsPage } from './ITMobileBankingQueryDetailsPage';
import { ITNewsUpdatesPage } from './ITNewsUpdatesPage';
import { ITAboutUsPage } from './ITAboutUsPage';
import { ITWebsiteContentPage } from './ITWebsiteContentPage';
import { ITImagesMediaPage } from './ITImagesMediaPage';
import { ITFormsDownloadsPage } from './ITFormsDownloadsPage';
import { ITVacanciesPage } from './ITVacanciesPage';
import { ITStaffAdminPage } from './ITStaffAdminPage';
import { ITAuditLogsPage } from './ITAuditLogsPage';
import { ITSystemSettingsPage } from './ITSystemSettingsPage';
import { ITReportsPage } from './ITReportsPage';
import { ITAccountSettingsPage } from './ITAccountSettingsPage';
import { INITIAL_MOCK_QUERIES, MobileBankingQuery } from '../../data/mockMobileQueries';
import {
  MessageSquare,
  Newspaper,
  Building2,
  Globe,
  Image as ImageIcon,
  FileText,
  Briefcase,
  Users,
  ArrowRight,
  ClipboardList,
  Settings,
  BarChart3,
  UserCheck
} from 'lucide-react';

interface ITSuperAdminDashboardProps {
  authUser?: any;
  onLogout?: () => void;
  onNavigate?: (path: string) => void;
  currentPath?: string;
}

interface WebsiteCardData {
  id: string;
  numberPrefix?: string;
  title: string;
  description: string;
  icon: React.ReactNode;
}

interface SystemCardData {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
}

export const ITSuperAdminDashboard: React.FC<ITSuperAdminDashboardProps> = ({
  authUser,
  onLogout,
  onNavigate,
  currentPath = '/staff/it',
}) => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  // Dynamic mobile banking queries mock state with session persistence
  const [queries, setQueries] = useState<MobileBankingQuery[]>(() => {
    try {
      const saved = sessionStorage.getItem('polymed_mobile_queries');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error(e);
    }
    return INITIAL_MOCK_QUERIES;
  });

  // Keep queries in sync with external updates/resets
  React.useEffect(() => {
    const handleStorageUpdate = () => {
      try {
        const saved = sessionStorage.getItem('polymed_mobile_queries');
        if (saved) {
          setQueries(JSON.parse(saved));
        } else {
          setQueries(INITIAL_MOCK_QUERIES);
        }
      } catch (e) {
        console.error(e);
      }
    };
    window.addEventListener('storage', handleStorageUpdate);
    window.addEventListener('polymed_queries_updated', handleStorageUpdate);
    return () => {
      window.removeEventListener('storage', handleStorageUpdate);
      window.removeEventListener('polymed_queries_updated', handleStorageUpdate);
    };
  }, []);

  const activeQueriesCount = queries.filter((q) => q.status === 'new').length;

  const handleResolveQuery = (queryId: string) => {
    setQueries((prev) => {
      const nowIso = new Date().toISOString();
      const updated = prev.map((q) =>
        q.id === queryId || q.referenceNumber === queryId || q.reference_number === queryId
          ? {
              ...q,
              status: 'resolved' as const,
              resolvedAt: new Date().toLocaleString(),
              resolved_at: nowIso,
              resolved_by: authUser?.email || 'admin@polymedsacco.mw',
            }
          : q
      );
      try {
        sessionStorage.setItem('polymed_mobile_queries', JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });
  };

  // Modal placeholder state for modules under visual phase
  const [placeholderModal, setPlaceholderModal] = useState<{
    isOpen: boolean;
    title: string;
    description: string;
    phase?: string;
    icon?: React.ReactNode;
  }>({
    isOpen: false,
    title: '',
    description: '',
  });

  // 6 Website Management Modules
  const websiteModules: WebsiteCardData[] = [
    {
      id: 'news',
      numberPrefix: '1',
      title: 'News & Updates',
      description: 'Create, edit, publish and manage website news articles and announcements.',
      icon: <Newspaper className="w-5 h-5 text-[#1a56db]" />,
    },
    {
      id: 'about',
      numberPrefix: '2',
      title: 'About Us',
      description: 'Manage executive leadership profiles, board photos, titles and credentials.',
      icon: <Building2 className="w-5 h-5 text-[#1a56db]" />,
    },
    {
      id: 'content',
      numberPrefix: '3',
      title: 'Website Content',
      description: 'Update core text, service features, financial policies and website sections.',
      icon: <Globe className="w-5 h-5 text-[#1a56db]" />,
    },
    {
      id: 'media',
      numberPrefix: '4',
      title: 'Images & Media',
      description: 'Organize high-resolution promotional banners, documents and gallery assets.',
      icon: <ImageIcon className="w-5 h-5 text-[#1a56db]" />,
    },
    {
      id: 'forms',
      numberPrefix: '5',
      title: 'Forms & Downloads',
      description: 'Upload and maintain official membership, loan and indemnity application forms.',
      icon: <FileText className="w-5 h-5 text-[#1a56db]" />,
    },
    {
      id: 'careers',
      numberPrefix: '6',
      title: 'Vacancies & Careers',
      description: 'Post and supervise job openings, career requirements and applicant intake.',
      icon: <Briefcase className="w-5 h-5 text-[#1a56db]" />,
    },
  ];

  // System & Security Modules
  const systemModules: SystemCardData[] = [
    {
      id: 'staff',
      title: 'Staff & Administrators',
      description: 'Manage staff credentials, departmental permissions and portal access control.',
      icon: <Users className="w-5 h-5 text-[#1a56db]" />,
    },
    {
      id: 'audit',
      title: 'Audit Logs',
      description: 'Inspect real-time system activities, security events and administrative audit trails.',
      icon: <ClipboardList className="w-5 h-5 text-[#1a56db]" />,
    },
    {
      id: 'settings',
      title: 'System Settings',
      description: 'Configure core platform parameters, session policies and SACCO digital infrastructure rules.',
      icon: <Settings className="w-5 h-5 text-[#1a56db]" />,
    },
    {
      id: 'reports',
      title: 'Reports',
      description: 'View administrative activity metrics, system uptime trends and operational reports.',
      icon: <BarChart3 className="w-5 h-5 text-[#1a56db]" />,
    },
  ];

  const handleOpenModule = (moduleId: string) => {
    if (moduleId === 'news') {
      if (onNavigate) onNavigate('/staff/it/news');
      return;
    }
    if (moduleId === 'about') {
      if (onNavigate) onNavigate('/staff/it/about');
      return;
    }
    if (moduleId === 'content' || moduleId === 'website-content') {
      if (onNavigate) onNavigate('/staff/it/website-content');
      return;
    }
    if (moduleId === 'media' || moduleId === 'images-media') {
      if (onNavigate) onNavigate('/staff/it/media');
      return;
    }
    if (moduleId === 'forms' || moduleId === 'forms-downloads') {
      if (onNavigate) onNavigate('/staff/it/forms');
      return;
    }
    if (moduleId === 'careers' || moduleId === 'vacancies') {
      if (onNavigate) onNavigate('/staff/it/vacancies');
      return;
    }
    if (moduleId === 'queries') {
      if (onNavigate) onNavigate('/staff/it/mobile-banking/queries');
      return;
    }
    if (moduleId === 'staff') {
      if (onNavigate) onNavigate('/staff/it/staff');
      return;
    }
    if (moduleId === 'audit' || moduleId === 'audit-logs') {
      if (onNavigate) onNavigate('/staff/it/audit-logs');
      return;
    }
    if (moduleId === 'settings') {
      if (onNavigate) onNavigate('/staff/it/settings');
      return;
    }
    if (moduleId === 'reports') {
      if (onNavigate) onNavigate('/staff/it/reports');
      return;
    }

    const foundWeb = websiteModules.find((m) => m.id === moduleId);
    if (foundWeb) {
      setPlaceholderModal({
        isOpen: true,
        title: foundWeb.title,
        description: foundWeb.description,
        phase: 'Module Overview',
        icon: foundWeb.icon,
      });
      return;
    }

    const foundSys = systemModules.find((s) => s.id === moduleId);
    if (foundSys) {
      setPlaceholderModal({
        isOpen: true,
        title: foundSys.title,
        description: foundSys.description,
        phase: 'System & Security',
        icon: foundSys.icon,
      });
      return;
    }

    if (moduleId === 'account_settings' || moduleId === 'account') {
      if (onNavigate) onNavigate('/staff/it/account');
      return;
    }
  };

  const handleTabSelectFromDrawer = (tabId: string) => {
    setActiveTab(tabId);

    if (tabId === 'dashboard') {
      if (onNavigate) onNavigate('/staff/it');
      return;
    }

    handleOpenModule(tabId);
  };

  const handleGoToQueries = () => {
    if (onNavigate) {
      onNavigate('/staff/it/mobile-banking/queries');
    }
  };

  const getComputedActiveTab = () => {
    if (currentPath === '/staff/it/about') return 'about';
    if (currentPath === '/staff/it/website-content') return 'content';
    if (currentPath === '/staff/it/media') return 'media';
    if (currentPath === '/staff/it/forms') return 'forms';
    if (currentPath === '/staff/it/vacancies' || currentPath === '/staff/it/careers') return 'careers';
    if (currentPath === '/staff/it/news') return 'news';
    if (currentPath === '/staff/it/staff') return 'staff';
    if (currentPath === '/staff/it/audit-logs' || currentPath === '/staff/it/audit') return 'audit';
    if (currentPath === '/staff/it/settings') return 'settings';
    if (currentPath === '/staff/it/reports' || currentPath.startsWith('/staff/it/reports')) return 'reports';
    if (currentPath === '/staff/it/account') return 'account_settings';
    if (currentPath.startsWith('/staff/it/mobile-banking')) return 'queries';
    if (currentPath === '/staff/it') return 'dashboard';
    return activeTab;
  };

  const renderMainView = () => {
    if (currentPath === '/staff/it/news') {
      return <ITNewsUpdatesPage onNavigate={onNavigate || (() => {})} />;
    }

    if (currentPath === '/staff/it/about') {
      return <ITAboutUsPage onNavigate={onNavigate || (() => {})} />;
    }

    if (currentPath === '/staff/it/website-content') {
      return <ITWebsiteContentPage onNavigate={onNavigate || (() => {})} />;
    }

    if (currentPath === '/staff/it/media') {
      return <ITImagesMediaPage onNavigate={onNavigate || (() => {})} />;
    }

    if (currentPath === '/staff/it/forms') {
      return <ITFormsDownloadsPage onNavigate={onNavigate || (() => {})} />;
    }

    if (currentPath === '/staff/it/vacancies' || currentPath === '/staff/it/careers') {
      return <ITVacanciesPage onNavigate={onNavigate || (() => {})} />;
    }

    if (currentPath === '/staff/it/staff') {
      return <ITStaffAdminPage onNavigate={onNavigate || (() => {})} />;
    }

    if (currentPath === '/staff/it/audit-logs' || currentPath === '/staff/it/audit') {
      return <ITAuditLogsPage onNavigate={onNavigate || (() => {})} />;
    }

    if (currentPath === '/staff/it/settings') {
      return <ITSystemSettingsPage onNavigate={onNavigate || (() => {})} />;
    }

    if (currentPath === '/staff/it/reports' || currentPath.startsWith('/staff/it/reports')) {
      return <ITReportsPage onNavigate={onNavigate || (() => {})} />;
    }

    if (currentPath === '/staff/it/account') {
      return (
        <ITAccountSettingsPage
          authUser={authUser}
          onLogout={onLogout}
          onNavigate={onNavigate || (() => {})}
        />
      );
    }

    if (currentPath === '/staff/it/mobile-banking/queries') {
      return (
        <ITMobileBankingQueriesPage
          queries={queries}
          onSelectQuery={(refNum) => {
            if (onNavigate) onNavigate(`/staff/it/mobile-banking/queries/${refNum}`);
          }}
          onNavigate={onNavigate || (() => {})}
        />
      );
    }

    if (currentPath.startsWith('/staff/it/mobile-banking/queries/')) {
      const queryId = currentPath.replace('/staff/it/mobile-banking/queries/', '');
      const selectedQuery = queries.find(
        (q) => q.referenceNumber === queryId || q.id === queryId
      );

      if (selectedQuery) {
        return (
          <ITMobileBankingQueryDetailsPage
            query={selectedQuery}
            onResolve={handleResolveQuery}
            onBack={() => {
              if (onNavigate) onNavigate('/staff/it/mobile-banking/queries');
            }}
          />
        );
      }

      return (
        <ITMobileBankingQueriesPage
          queries={queries}
          onSelectQuery={(refNum) => {
            if (onNavigate) onNavigate(`/staff/it/mobile-banking/queries/${refNum}`);
          }}
          onNavigate={onNavigate || (() => {})}
        />
      );
    }

    // Default Main IT Dashboard View (/staff/it)
    return (
      <div className="space-y-10">
        
        {/* DASHBOARD HEADER */}
        <div className="border-b border-slate-200/80 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#1a56db]">
              POLYMED SACCO DIGITAL INFRASTRUCTURE
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 font-heading">
              IT Administration
            </h1>
            <p className="text-slate-600 text-sm font-normal">
              Manage Polymed SACCO's digital systems.
            </p>
          </div>

          {/* Subtle status indicator */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold self-start sm:self-auto">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Systems Operational</span>
          </div>
        </div>

        {/* SECTION 1: MOBILE BANKING */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              MOBILE BANKING
            </h2>
          </div>

          {/* ONE large priority card */}
          <div
            onClick={handleGoToQueries}
            className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 shadow-xs hover:border-[#1a56db]/50 hover:shadow-md transition-all cursor-pointer group"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div className="flex items-start sm:items-center gap-4 sm:gap-5">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-xl sm:text-2xl text-[#1a56db] flex-shrink-0 group-hover:scale-105 transition-transform">
                  💬
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <h3 className="text-lg sm:text-xl font-bold text-slate-900 group-hover:text-[#1a56db] transition-colors font-heading">
                      New Mobile Banking Queries
                    </h3>
                    <span className="px-2.5 py-0.5 bg-blue-100 text-[#1a56db] text-xs font-black rounded-full border border-blue-200">
                      {activeQueriesCount}
                    </span>
                  </div>
                  <p className="text-slate-600 text-xs sm:text-sm">
                    Members waiting for IT assistance
                  </p>
                </div>
              </div>

              <div className="pt-2 sm:pt-0">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleGoToQueries();
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1a56db] text-white text-xs sm:text-sm font-bold shadow-xs hover:bg-[#1545b5] transition-colors cursor-pointer"
                >
                  <span>View Queries</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 2: WEBSITE MANAGEMENT */}
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              WEBSITE MANAGEMENT
            </h2>
            <span className="text-xs text-slate-400 font-medium">
              6 Modules
            </span>
          </div>

          {/* 2-column Grid of Six Professional Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {websiteModules.map((module) => (
              <div
                key={module.id}
                onClick={() => handleOpenModule(module.id)}
                className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs hover:border-[#1a56db]/50 hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center group-hover:scale-105 transition-transform">
                    {module.icon}
                  </div>

                  <h3 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-[#1a56db] transition-colors font-heading">
                    {module.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {module.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-[#1a56db]">
                  <span>Open</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* SECTION 3: SYSTEM & SECURITY */}
        <div className="space-y-4 pt-2">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              SYSTEM & SECURITY
            </h2>
          </div>

          {/* Clean Horizontal Control Area (4 columns on lg, 2 on sm/md, stacked on mobile) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {systemModules.map((sys) => (
              <div
                key={sys.id}
                onClick={() => handleOpenModule(sys.id)}
                className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs hover:border-[#1a56db]/50 hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center group-hover:scale-105 transition-transform">
                    {sys.icon}
                  </div>

                  <h3 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-[#1a56db] transition-colors font-heading">
                    {sys.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {sys.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-[#1a56db]">
                  <span>Open</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col antialiased">
      {/* SECTION 1: IT HEADER (Minimal: Left ☰ MENU, Center Logo, Right IT ADMINISTRATION) */}
      <ITHeader
        onToggleMenu={() => setIsDrawerOpen(true)}
        unreadQueriesCount={activeQueriesCount}
        onNavigate={onNavigate}
        onLogout={onLogout}
        onOpenMobileQueries={handleGoToQueries}
        userName={authUser?.name || 'Alex Phiri'}
        userRole={authUser?.roleTitle || 'IT Super Admin'}
        userDept={authUser?.department || 'IT Department'}
      />

      {/* SECTION 2: FULL-HEIGHT HAMBURGER MENU DRAWER FROM THE LEFT */}
      <ITHamburgerDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        activeTab={getComputedActiveTab()}
        onSelectTab={handleTabSelectFromDrawer}
        onLogout={() => {
          if (onLogout) onLogout();
        }}
        queriesCount={activeQueriesCount}
      />

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {renderMainView()}
      </main>

      {/* FOOTER */}
      <footer className="border-t border-slate-200 bg-white py-6 mt-12 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4">
          <p>© 2026 Polymed SACCO Limited • IT Administration Control Portal</p>
        </div>
      </footer>

      {/* MODAL PLACEHOLDERS */}
      <ITPlaceholderModal
        isOpen={placeholderModal.isOpen}
        onClose={() => setPlaceholderModal((prev) => ({ ...prev, isOpen: false }))}
        title={placeholderModal.title}
        description={placeholderModal.description}
        phase={placeholderModal.phase}
        icon={placeholderModal.icon}
      />
    </div>
  );
};
