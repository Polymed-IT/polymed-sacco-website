import React, { useState } from 'react';
import {
  ArrowLeft,
  Settings,
  Shield,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Save,
  RotateCcw,
  Sliders,
  Lock,
  Globe,
  Server,
  Zap,
  Check,
  Info,
  Database,
  Trash2,
  Layers,
  Users,
  MessageSquare,
  Archive,
  RefreshCw,
  HardDrive
} from 'lucide-react';
import {
  INITIAL_MOCK_SYSTEM_SETTINGS,
  INITIAL_MOCK_STAFF,
  INITIAL_MOCK_AUDIT_LOGS,
  INITIAL_MONTHLY_SUMMARIES,
  calculateNextMonthlyCleanupDate,
  SystemSettingsState,
  MonthlyReportSummary
} from '../../data/mockSystemAdmin';
import { INITIAL_MOCK_QUERIES, MobileBankingQuery } from '../../data/mockMobileQueries';

interface ITSystemSettingsPageProps {
  onNavigate: (path: string) => void;
}

type SettingsTab = 'general' | 'security' | 'session' | 'retention';

export const ITSystemSettingsPage: React.FC<ITSystemSettingsPageProps> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState<SettingsTab>('retention');

  // Settings state with session persistence
  const [settings, setSettings] = useState<SystemSettingsState>(() => {
    try {
      const saved = sessionStorage.getItem('polymed_system_settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (!parsed.retention) {
          parsed.retention = INITIAL_MOCK_SYSTEM_SETTINGS.retention;
        }
        if (!parsed.session || ![1, 2, 3, 4, 5].includes(parsed.session.inactivityTimeoutMinutes)) {
          if (!parsed.session) parsed.session = { ...INITIAL_MOCK_SYSTEM_SETTINGS.session };
          else parsed.session.inactivityTimeoutMinutes = 1;
        }
        return parsed;
      }
    } catch (e) {
      console.error(e);
    }
    return INITIAL_MOCK_SYSTEM_SETTINGS;
  });

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Modal dialog states
  const [isCleanupModalOpen, setIsCleanupModalOpen] = useState(false);
  const [isCurrentMonthResetModalOpen, setIsCurrentMonthResetModalOpen] = useState(false);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      try {
        sessionStorage.setItem('polymed_system_settings', JSON.stringify(settings));
      } catch (e) {
        console.error(e);
      }
      showToast('System configuration & retention policies successfully saved.');
    }, 400);
  };

  const handleResetDefaults = () => {
    setSettings(INITIAL_MOCK_SYSTEM_SETTINGS);
    try {
      sessionStorage.setItem('polymed_system_settings', JSON.stringify(INITIAL_MOCK_SYSTEM_SETTINGS));
    } catch (e) {
      console.error(e);
    }
    showToast('System configuration reset to default parameters.');
  };

  // Perform Manual Development Data Cleanup based on configured retention period
  const handlePerformDataCleanup = () => {
    try {
      const retentionMonths = settings.retention?.operationalRetentionMonths || 3;
      const currentYear = 2026;
      const currentMonth = 8; // August 2026
      
      let rawQueries: MobileBankingQuery[] = INITIAL_MOCK_QUERIES;
      const savedQueries = sessionStorage.getItem('polymed_mobile_queries');
      if (savedQueries) {
        try {
          rawQueries = JSON.parse(savedQueries);
        } catch (e) {
          rawQueries = INITIAL_MOCK_QUERIES;
        }
      }

      // Filter out operational mock records older than retention period
      const retainedQueries = rawQueries.filter((q) => {
        const qMonth = q.month || 8;
        const qYear = q.year || 2026;
        const diffMonths = (currentYear - qYear) * 12 + (currentMonth - qMonth);
        return diffMonths <= retentionMonths;
      });

      sessionStorage.setItem('polymed_mobile_queries', JSON.stringify(retainedQueries));
      window.dispatchEvent(new Event('polymed_queries_updated'));
      
      // Update last cleanup timestamp
      const updatedSettings: SystemSettingsState = {
        ...settings,
        retention: {
          ...settings.retention,
          lastCleanupDate: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
        },
      };
      setSettings(updatedSettings);
      sessionStorage.setItem('polymed_system_settings', JSON.stringify(updatedSettings));
    } catch (e) {
      console.error(e);
    }

    setIsCleanupModalOpen(false);
    showToast(`Data cleanup complete: Mock operational data older than ${settings.retention?.operationalRetentionMonths || 3} months has been cleaned. Monthly summaries and protected assets remain intact.`);
  };

  // Perform Manual Current Month Reset: Reset current-month counters to zero without deleting historical summaries
  const handlePerformCurrentMonthReset = () => {
    try {
      // 1. Reset current month queries
      const savedQueries = sessionStorage.getItem('polymed_mobile_queries');
      let rawQueries: MobileBankingQuery[] = INITIAL_MOCK_QUERIES;
      if (savedQueries) {
        try {
          rawQueries = JSON.parse(savedQueries);
        } catch (e) {
          rawQueries = INITIAL_MOCK_QUERIES;
        }
      }

      const activePeriod = settings.retention?.currentReportingPeriod || '2026-08';
      const nonCurrentMonthQueries = rawQueries.filter((q) => q.reportingPeriod !== activePeriod);
      sessionStorage.setItem('polymed_mobile_queries', JSON.stringify(nonCurrentMonthQueries));
      window.dispatchEvent(new Event('polymed_queries_updated'));

      // 2. Reset current month reporting summaries counters to 0 while preserving historical months
      const savedSummaries = sessionStorage.getItem('polymed_monthly_summaries');
      let summaries: MonthlyReportSummary[] = INITIAL_MONTHLY_SUMMARIES;
      if (savedSummaries) {
        try {
          summaries = JSON.parse(savedSummaries);
        } catch (e) {
          summaries = INITIAL_MONTHLY_SUMMARIES;
        }
      }

      const updatedSummaries = summaries.map((s) =>
        s.reportingPeriod === activePeriod
          ? {
              ...s,
              mobileBanking: { newQueries: 0, resolved: 0, pending: 0 },
              website: { articlesPublished: 0, websiteUpdates: 0 },
              security: { successfulLogins: 0, failedAttempts: 0, lockedAccounts: 0 },
            }
          : s
      );

      sessionStorage.setItem('polymed_monthly_summaries', JSON.stringify(updatedSummaries));
      sessionStorage.setItem('polymed_current_month_reset_applied', 'true');
    } catch (e) {
      console.error(e);
    }

    setIsCurrentMonthResetModalOpen(false);
    showToast('Current-month mock counters have been reset to zero. Historical monthly report summaries remain intact.');
  };

  const nextCleanupDate = calculateNextMonthlyCleanupDate();

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-xl shadow-xl border border-slate-700 text-sm font-bold flex items-center gap-3 animate-fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Breadcrumb */}
      <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
        <button
          type="button"
          onClick={() => onNavigate('/staff/it')}
          className="hover:text-[#1a56db] transition-colors flex items-center gap-1 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>IT Dashboard</span>
        </button>
        <span className="text-slate-300">/</span>
        <span className="text-slate-800 font-bold">System Administration</span>
        <span className="text-slate-300">/</span>
        <span className="text-[#1a56db] font-bold">System Settings</span>
      </div>

      {/* Page Title Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-[#1a56db]">
              <Settings className="w-4 h-4" />
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 font-heading">
              System Settings
            </h2>
            <span className="px-2.5 py-0.5 bg-blue-50 border border-blue-100 text-[#1a56db] text-[11px] font-extrabold rounded-full">
              Core v2.4.1
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Configure system parameters, security controls, inactivity timeouts and data retention policies.
          </p>
        </div>

        {/* Global Save / Reset Action Buttons */}
        <div className="flex items-center gap-2.5 self-end sm:self-auto">
          <button
            type="button"
            onClick={handleResetDefaults}
            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="px-4 py-2 bg-[#1a56db] hover:bg-[#1545b3] text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'Saving...' : 'Save Settings'}</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white border border-slate-200 rounded-2xl p-1.5 shadow-xs flex items-center gap-1 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('general')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'general'
              ? 'bg-[#1a56db] text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <Sliders className="w-4 h-4" />
          <span>General</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('security')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'security'
              ? 'bg-[#1a56db] text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <Shield className="w-4 h-4" />
          <span>Security</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('session')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'session'
              ? 'bg-[#1a56db] text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Session</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('retention')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'retention'
              ? 'bg-[#1a56db] text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <Database className="w-4 h-4" />
          <span>System Data & Retention</span>
        </button>
      </div>

      {/* Tab 1: General Settings */}
      {activeTab === 'general' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-6 animate-fade-in">
          <div className="border-b border-slate-100 pb-4">
            <h3 className="text-base font-extrabold text-slate-900 font-heading">
              General System Configuration
            </h3>
            <p className="text-xs text-slate-500">
              Basic identification and server parameter specifications.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                System Name
              </label>
              <input
                type="text"
                value={settings.general.systemName}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    general: { ...settings.general, systemName: e.target.value },
                  })
                }
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                System Status
              </label>
              <select
                value={settings.general.systemStatus}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    general: { ...settings.general, systemStatus: e.target.value as any },
                  })
                }
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db] cursor-pointer font-bold"
              >
                <option value="Operational">Operational (Normal Public & Administrative Operations)</option>
                <option value="Maintenance">Maintenance Mode (Public Notice Active)</option>
                <option value="Degraded">Degraded Service (Intermittent Core)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Organization Full Name
              </label>
              <input
                type="text"
                value={settings.general.organizationName}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    general: { ...settings.general, organizationName: e.target.value },
                  })
                }
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Support & Escalation Email
              </label>
              <input
                type="email"
                value={settings.general.supportEmail}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    general: { ...settings.general, supportEmail: e.target.value },
                  })
                }
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Primary System Timezone
              </label>
              <input
                type="text"
                disabled
                value="Africa/Blantyre (CAT • UTC+2)"
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm border border-slate-200 rounded-xl bg-slate-100 text-slate-600 cursor-not-allowed"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Runtime Environment
              </label>
              <input
                type="text"
                disabled
                value={settings.general.environment}
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm border border-slate-200 rounded-xl bg-slate-100 text-slate-600 cursor-not-allowed"
              />
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Security Settings */}
      {activeTab === 'security' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-6 animate-fade-in">
          <div className="border-b border-slate-100 pb-4">
            <h3 className="text-base font-extrabold text-slate-900 font-heading">
              Authentication & Security Controls
            </h3>
            <p className="text-xs text-slate-500">
              Configure failed authentication policies, account lockouts and encryption protocols.
            </p>
          </div>

          <div className="space-y-5">
            {/* Failed Login Attempts Threshold */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-sm font-bold text-slate-900">
                  Failed Login Attempts Threshold
                </div>
                <p className="text-xs text-slate-500 max-w-lg">
                  Specifies consecutive failed authentication attempts before an account is automatically locked.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={settings.security.failedLoginThreshold}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      security: {
                        ...settings.security,
                        failedLoginThreshold: Number(e.target.value),
                      },
                    })
                  }
                  className="px-4 py-2 border border-slate-200 rounded-xl bg-white text-slate-800 font-bold text-sm focus:ring-2 focus:ring-[#1a56db]/20 cursor-pointer"
                >
                  <option value={1}>1 Attempt</option>
                  <option value={2}>2 Attempts</option>
                  <option value={3}>3 Attempts (Recommended)</option>
                  <option value={5}>5 Attempts</option>
                  <option value={10}>10 Attempts</option>
                </select>
              </div>
            </div>

            {/* Account Lockout Toggle */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-sm font-bold text-slate-900">
                  Account Lockout Enforcement
                </div>
                <p className="text-xs text-slate-500 max-w-lg">
                  When enabled, accounts reaching the failed attempts threshold are immediately locked until manually unlocked by IT Super Admin.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setSettings({
                    ...settings,
                    security: {
                      ...settings.security,
                      accountLockoutEnabled: !settings.security.accountLockoutEnabled,
                    },
                  })
                }
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                  settings.security.accountLockoutEnabled ? 'bg-[#1a56db]' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    settings.security.accountLockoutEnabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {/* Maximum Concurrent Sessions */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-sm font-bold text-slate-900">
                  Maximum Concurrent Sessions
                </div>
                <p className="text-xs text-slate-500 max-w-lg">
                  Controls how many devices can be logged into the same staff account simultaneously.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={settings.security.maxConcurrentSessions}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      security: {
                        ...settings.security,
                        maxConcurrentSessions: e.target.value,
                      },
                    })
                  }
                  className="px-4 py-2 border border-slate-200 rounded-xl bg-white text-slate-800 font-bold text-sm focus:ring-2 focus:ring-[#1a56db]/20 cursor-pointer"
                >
                  <option value="1">1 Session (Strict Single Device)</option>
                  <option value="2">2 Sessions</option>
                  <option value="3">3 Sessions</option>
                  <option value="5">5 Sessions</option>
                  <option value="Unlimited">Unlimited</option>
                </select>
              </div>
            </div>

            {/* Immutable Audit Logging Toggle */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-sm font-bold text-slate-900">
                  Immutable Audit Logging
                </div>
                <p className="text-xs text-slate-500 max-w-lg">
                  Write detailed security timestamps and origin IP addresses for all administrative actions.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setSettings({
                    ...settings,
                    security: {
                      ...settings.security,
                      auditLoggingEnabled: !settings.security.auditLoggingEnabled,
                    },
                  })
                }
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                  settings.security.auditLoggingEnabled ? 'bg-[#1a56db]' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    settings.security.auditLoggingEnabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {/* Password Complexity Policy Info */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <div className="text-sm font-bold text-slate-900">
                Staff Password Policy Rules
              </div>
              <p className="text-xs text-slate-500">
                Enforced complexity requirements applied to staff passwords and first-login password updates.
              </p>
              <div className="pt-2 flex flex-wrap gap-2 text-xs">
                <span className="px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-slate-700 font-semibold">
                  ✓ Minimum 8 characters
                </span>
                <span className="px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-slate-700 font-semibold">
                  ✓ Alphanumeric mix (A-Z, a-z, 0-9)
                </span>
                <span className="px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-slate-700 font-semibold">
                  ✓ Special characters permitted
                </span>
                <span className="px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-slate-700 font-semibold">
                  ✓ 90-day recommended rotation
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Session Settings */}
      {activeTab === 'session' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-6 animate-fade-in">
          <div className="border-b border-slate-100 pb-4">
            <h3 className="text-base font-extrabold text-slate-900 font-heading">
              Session Management & Inactivity Policies
            </h3>
            <p className="text-xs text-slate-500">
              Configure automatic logout timers, inactivity thresholds and idle warning intervals.
            </p>
          </div>

          <div className="space-y-5">
            {/* Automatic Logout Policy Toggle */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-sm font-bold text-slate-900">
                  Automatic Logout
                </div>
                <p className="text-xs text-slate-500 max-w-lg">
                  Automatically sign out inactive administrative sessions to prevent unauthorized physical workstation access.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setSettings({
                    ...settings,
                    session: {
                      ...settings.session,
                      autoLogoutEnabled: !settings.session.autoLogoutEnabled,
                    },
                  })
                }
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                  settings.session.autoLogoutEnabled ? 'bg-[#1a56db]' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    settings.session.autoLogoutEnabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {/* Inactivity Timeout Configurator */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-sm font-bold text-slate-900">
                  Inactivity Timeout
                </div>
                <p className="text-xs text-slate-500 max-w-lg">
                  Duration of inactivity after which an administrative user will be automatically logged out.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={settings.session.inactivityTimeoutMinutes}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      session: {
                        ...settings.session,
                        inactivityTimeoutMinutes: Number(e.target.value),
                      },
                    })
                  }
                  className="px-4 py-2 border border-slate-200 rounded-xl bg-white text-slate-800 font-bold text-sm focus:ring-2 focus:ring-[#1a56db]/20 cursor-pointer"
                >
                  <option value={1}>1 minute (Default)</option>
                  <option value={2}>2 minutes</option>
                  <option value={3}>3 minutes</option>
                  <option value={4}>4 minutes</option>
                  <option value={5}>5 minutes</option>
                </select>
              </div>
            </div>

            {/* Idle Warning Time */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-sm font-bold text-slate-900">
                  Idle Warning Display
                </div>
                <p className="text-xs text-slate-500 max-w-lg">
                  The inactivity warning prompt appears before the session timeout expires.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-3.5 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-800 font-bold text-xs">
                  30 seconds before expiration
                </span>
              </div>
            </div>

            <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl text-xs text-slate-700 flex items-start gap-2.5">
              <Info className="w-4 h-4 text-[#1a56db] flex-shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                <strong>Session Policy Notice:</strong> When Automatic Logout is enabled ({settings.session.inactivityTimeoutMinutes} minute{settings.session.inactivityTimeoutMinutes > 1 ? 's' : ''}), the system displays an inactivity warning prompt (<em>"Your session will expire soon due to inactivity."</em> with <strong>[ Continue Session ]</strong>) before session termination. If no activity occurs, the staff session is ended and redirected to <code>/staff/login</code>.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: System Data & Retention */}
      {activeTab === 'retention' && (
        <div className="space-y-6 animate-fade-in">
          {/* Main Status & Configuration Card */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-6">
            <div className="border-b border-slate-100 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 font-heading flex items-center gap-2">
                  <span>System Data & Retention</span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Status: Active
                  </span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Configure retention cycles for historical operational records and security audit logs.
                </p>
              </div>
            </div>

            {/* Current System Status Metrics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                  Current Reporting Period
                </span>
                <span className="text-sm font-extrabold text-slate-900">
                  {settings.retention?.currentReportingPeriod || '2026-08'}
                </span>
                <span className="text-[11px] text-slate-500 block">
                  Active monthly cycle
                </span>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                  Current Month
                </span>
                <span className="text-sm font-extrabold text-slate-900">
                  {settings.retention?.currentMonthName || 'August 2026'}
                </span>
                <span className="text-[11px] text-slate-500 block">
                  Standard Calendar
                </span>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                  Operational Retention
                </span>
                <span className="text-sm font-extrabold text-[#1a56db]">
                  {settings.retention?.operationalRetentionMonths || 3} Months
                </span>
                <span className="text-[11px] text-slate-500 block">
                  Configured window
                </span>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                  Next Scheduled Cleanup
                </span>
                <span className="text-sm font-extrabold text-slate-900">
                  {nextCleanupDate.split(' at ')[0]}
                </span>
                <span className="text-[11px] text-slate-500 block">
                  00:00 CAT (Automated)
                </span>
              </div>
            </div>

            {/* Configuration Selectors */}
            <div className="space-y-4 pt-2">
              {/* 1. Operational Data Retention Period */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <HardDrive className="w-4 h-4 text-[#1a56db]" />
                    <span>Data Retention Period</span>
                    <span className="text-xs font-semibold text-slate-500">(Operational Data)</span>
                  </div>
                  <p className="text-xs text-slate-500 max-w-xl">
                    Controls how long historical operational records are retained before automatic cleanup.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={settings.retention?.operationalRetentionMonths || 3}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        retention: {
                          ...settings.retention,
                          operationalRetentionMonths: Number(e.target.value) as any,
                        },
                      })
                    }
                    className="px-4 py-2 border border-slate-200 rounded-xl bg-white text-slate-800 font-bold text-sm focus:ring-2 focus:ring-[#1a56db]/20 cursor-pointer shadow-xs"
                  >
                    <option value={1}>1 Month</option>
                    <option value={2}>2 Months</option>
                    <option value={3}>3 Months (Default)</option>
                    <option value={6}>6 Months</option>
                    <option value={12}>12 Months</option>
                  </select>
                </div>
              </div>

              {/* 2. Audit Log Retention Period */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Shield className="w-4 h-4 text-emerald-600" />
                    <span>Audit Log Retention</span>
                    <span className="text-xs font-semibold text-slate-500">(Security Trail)</span>
                  </div>
                  <p className="text-xs text-slate-500 max-w-xl">
                    Controls how long immutable administrative audit logs and security records are retained before automatic archiving.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={settings.retention?.auditRetentionMonths || 6}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        retention: {
                          ...settings.retention,
                          auditRetentionMonths: Number(e.target.value) as any,
                        },
                      })
                    }
                    className="px-4 py-2 border border-slate-200 rounded-xl bg-white text-slate-800 font-bold text-sm focus:ring-2 focus:ring-[#1a56db]/20 cursor-pointer shadow-xs"
                  >
                    <option value={3}>3 Months</option>
                    <option value={6}>6 Months (Default)</option>
                    <option value={12}>12 Months</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Informational Policy Safeguard Banner */}
            <div className="p-4 bg-blue-50/70 border border-blue-100 rounded-xl text-xs text-slate-700 flex items-start gap-3">
              <Info className="w-4 h-4 text-[#1a56db] flex-shrink-0 mt-0.5" />
              <div className="space-y-1 leading-relaxed">
                <div className="font-bold text-slate-900">
                  Automated Monthly Rollover & Data Integrity Guarantee
                </div>
                <p>
                  At the beginning of each calendar month, the system initializes a new reporting period where operational counters begin strictly at <strong>0</strong> (e.g. 0 new queries, 0 resolved queries). Monthly report summaries are permanently archived.
                </p>
                <p className="text-slate-500 text-[11px] pt-1">
                  <strong>Protected Datasets:</strong> Staff accounts, published website content, leadership media, official downloadable forms, vacancies, and historical monthly report summaries are never deleted during retention cleanup.
                </p>
              </div>
            </div>
          </div>

          {/* Section 11 & 12: Manual Development Operations (Two Distinct Functions) */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <h3 className="text-base font-extrabold text-slate-900 font-heading">
                Manual Maintenance & Testing Controls
              </h3>
              <p className="text-xs text-slate-500">
                Independent operations for development testing of cleanup cycles and current-month resets.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Function 1: Clean Up Mock Data */}
              <div className="p-5 bg-slate-50 rounded-xl border border-slate-200 flex flex-col justify-between space-y-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <Archive className="w-4 h-4 text-amber-600" />
                    <h4 className="text-sm font-bold text-slate-900">Clean Up Old Data</h4>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Remove mock operational records (such as mobile banking queries) older than the configured {settings.retention?.operationalRetentionMonths || 3}-month retention window.
                  </p>
                  <div className="text-[11px] text-slate-500">
                    ✓ Preserves staff accounts, website content, forms & monthly report summaries.
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsCleanupModalOpen(true)}
                  className="px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                >
                  <Archive className="w-4 h-4" />
                  <span>Clean Up Mock Data</span>
                </button>
              </div>

              {/* Function 2: Reset Current Month */}
              <div className="p-5 bg-slate-50 rounded-xl border border-slate-200 flex flex-col justify-between space-y-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <RefreshCw className="w-4 h-4 text-[#1a56db]" />
                    <h4 className="text-sm font-bold text-slate-900">Reset Current Month</h4>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Reset current-month mock counters to zero.
                  </p>
                  <div className="text-[11px] text-slate-500">
                    ✓ Does NOT delete historical monthly summaries or old operational records.
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsCurrentMonthResetModalOpen(true)}
                  className="px-4 py-2.5 bg-[#1a56db] hover:bg-[#1545b3] text-white rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Reset Current Month</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal 1: CLEAN UP DATA (Section 11) */}
      {isCleanupModalOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
            onClick={() => setIsCleanupModalOpen(false)}
          />

          <div className="relative bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full p-6 z-10 animate-fade-in space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600 mx-auto">
              <Archive className="w-6 h-6" />
            </div>

            <div className="text-center space-y-2">
              <h3 className="text-lg font-extrabold text-slate-900 font-heading uppercase tracking-wide">
                CLEAN UP DATA
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                This will remove mock operational data older than the configured retention period.
              </p>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-xl text-xs text-slate-600 border border-slate-200 space-y-1">
              <div className="font-semibold text-slate-900">Retention Scope:</div>
              <div>• Configured Operational Retention: <strong>{settings.retention?.operationalRetentionMonths || 3} Months</strong></div>
              <div>• Historical Report Summaries: <strong>Retained</strong></div>
              <div>• Staff Accounts & Website Content: <strong>Protected</strong></div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsCleanupModalOpen(false)}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handlePerformDataCleanup}
                className="px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors cursor-pointer"
              >
                Clean Up
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal 2: RESET CURRENT MONTH (Section 12) */}
      {isCurrentMonthResetModalOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
            onClick={() => setIsCurrentMonthResetModalOpen(false)}
          />

          <div className="relative bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full p-6 z-10 animate-fade-in space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-[#1a56db] mx-auto">
              <RefreshCw className="w-6 h-6" />
            </div>

            <div className="text-center space-y-2">
              <h3 className="text-lg font-extrabold text-slate-900 font-heading">
                Reset Current Month?
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Reset current-month mock counters to zero.
              </p>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-xl text-xs text-slate-600 border border-slate-200 space-y-1">
              <div className="font-semibold text-slate-900">Reset Scope:</div>
              <div>• Current Month: <strong>{settings.retention?.currentMonthName || 'August 2026'}</strong></div>
              <div>• Current Operational Counters → <strong>0</strong></div>
              <div>• Historical Monthly Summaries: <strong>Preserved</strong></div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsCurrentMonthResetModalOpen(false)}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handlePerformCurrentMonthReset}
                className="px-5 py-2.5 bg-[#1a56db] hover:bg-[#1545b3] text-white rounded-xl text-xs font-bold shadow-xs transition-colors cursor-pointer"
              >
                Reset Current Month
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
