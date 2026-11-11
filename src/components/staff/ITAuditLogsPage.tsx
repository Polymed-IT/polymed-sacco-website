import React, { useState } from 'react';
import {
  ArrowLeft,
  Shield,
  Search,
  X,
  Filter,
  Eye,
  Calendar,
  User,
  Clock,
  Laptop,
  CheckCircle2,
  AlertTriangle,
  Lock,
  Unlock,
  Key,
  Layers,
  RotateCcw,
  Sliders,
  ShieldAlert,
  Download
} from 'lucide-react';
import { INITIAL_MOCK_AUDIT_LOGS, AuditLogEntry } from '../../data/mockSystemAdmin';

interface ITAuditLogsPageProps {
  onNavigate: (path: string) => void;
}

type AuditCategoryTab =
  | 'All Activity'
  | 'Logins'
  | 'Login Attempts'
  | 'Account Changes'
  | 'Password & Security'
  | 'Sessions'
  | 'System Changes';

type DateRangeFilter = 'Today' | 'This Week' | 'This Month' | 'Custom Range';

const CATEGORY_TABS: AuditCategoryTab[] = [
  'All Activity',
  'Logins',
  'Login Attempts',
  'Account Changes',
  'Password & Security',
  'Sessions',
  'System Changes',
];

const DEPARTMENTS = ['All', 'IT', 'Loans', 'Membership', 'Operations', 'CEO'] as const;

export const ITAuditLogsPage: React.FC<ITAuditLogsPageProps> = ({ onNavigate }) => {
  const [logs] = useState<AuditLogEntry[]>(() => {
    try {
      const saved = sessionStorage.getItem('polymed_audit_logs');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error(e);
    }
    return INITIAL_MOCK_AUDIT_LOGS;
  });

  // Active Category Tab
  const [activeTab, setActiveTab] = useState<AuditCategoryTab>('All Activity');

  // Search & Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [dateRangeFilter, setDateRangeFilter] = useState<DateRangeFilter>('This Month');
  const [customStartDate, setCustomStartDate] = useState('2026-08-01');
  const [customEndDate, setCustomEndDate] = useState('2026-08-20');
  const [userFilter, setUserFilter] = useState<string>('All');
  const [departmentFilter, setDepartmentFilter] = useState<string>('All');
  const [resultFilter, setResultFilter] = useState<string>('All');

  // Selected Log Details Modal
  const [selectedLog, setSelectedLog] = useState<AuditLogEntry | null>(null);

  // Unique Users for filter dropdown
  const uniqueUsers = Array.from(new Set(logs.map((l) => l.user)));

  // Filter Logic
  const filteredLogs = logs.filter((log) => {
    // 1. Tab filter
    if (activeTab !== 'All Activity' && log.category !== activeTab) {
      return false;
    }

    // 2. Search query
    const q = searchQuery.toLowerCase().trim();
    if (q) {
      const matchQ =
        log.user.toLowerCase().includes(q) ||
        log.action.toLowerCase().includes(q) ||
        log.affectedItem.toLowerCase().includes(q) ||
        log.department.toLowerCase().includes(q) ||
        (log.details && log.details.toLowerCase().includes(q)) ||
        (log.reason && log.reason.toLowerCase().includes(q)) ||
        (log.ipAddress && log.ipAddress.includes(q));
      if (!matchQ) return false;
    }

    // 3. User Filter
    if (userFilter !== 'All' && log.user !== userFilter) {
      return false;
    }

    // 4. Department Filter
    if (departmentFilter !== 'All' && log.department !== departmentFilter) {
      return false;
    }

    // 5. Result Filter
    if (resultFilter !== 'All') {
      if (resultFilter === 'Locked' && log.result !== 'Locked') return false;
      if (resultFilter === 'Failed' && log.result !== 'Failed') return false;
      if (resultFilter === 'Successful' && log.result !== 'Successful') return false;
      if (resultFilter === 'Applied' && log.result !== 'Applied') return false;
    }

    // 6. Date Range Filter
    if (dateRangeFilter === 'Today') {
      if (log.date !== '20 Aug 2026') return false;
    } else if (dateRangeFilter === 'This Week') {
      const isThisWeek = ['20 Aug 2026', '19 Aug 2026', '18 Aug 2026', '17 Aug 2026', '16 Aug 2026'].includes(log.date);
      if (!isThisWeek) return false;
    } else if (dateRangeFilter === 'This Month') {
      if (!log.date.includes('Aug 2026')) return false;
    } else if (dateRangeFilter === 'Custom Range') {
      // Mock custom range match
      if (log.timestamp) {
        const logDateStr = log.timestamp.split('T')[0];
        if (logDateStr < customStartDate || logDateStr > customEndDate) return false;
      }
    }

    return true;
  });

  const clearFilters = () => {
    setSearchQuery('');
    setDateRangeFilter('This Month');
    setUserFilter('All');
    setDepartmentFilter('All');
    setResultFilter('All');
  };

  const hasActiveFilters =
    searchQuery !== '' ||
    dateRangeFilter !== 'This Month' ||
    userFilter !== 'All' ||
    departmentFilter !== 'All' ||
    resultFilter !== 'All';

  return (
    <div className="space-y-6">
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
        <span className="text-[#1a56db] font-bold">Audit Logs</span>
      </div>

      {/* Page Title Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-[#1a56db]">
              <Shield className="w-4 h-4" />
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 font-heading">
              Audit Logs
            </h1>
          </div>
          <p className="text-slate-600 text-xs sm:text-sm">
            Monitor authentication, account and security activity.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-xs font-bold text-slate-700 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Real-time Logging Active</span>
          </span>
        </div>
      </div>

      {/* Internal Category Tabs */}
      <div className="bg-white border border-slate-200 rounded-2xl p-2 shadow-xs">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
          {CATEGORY_TABS.map((tab) => {
            const isActive = activeTab === tab;
            const count =
              tab === 'All Activity'
                ? logs.length
                : logs.filter((l) => l.category === tab).length;

            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2 cursor-pointer ${
                  isActive
                    ? 'bg-[#1a56db] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <span>{tab}</span>
                <span
                  className={`px-1.5 py-0.2 rounded-md text-[10px] font-extrabold ${
                    isActive ? 'bg-white/20 text-white' : 'bg-slate-200/80 text-slate-600'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Filters & Search Control Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
        {/* Row 1: Search and Dropdown Selectors */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Keyword Search */}
          <div className="md:col-span-4 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search user, action, IP, reason..."
              className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db] transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Department Filter */}
          <div className="md:col-span-3">
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs sm:text-sm border border-slate-200 rounded-xl bg-slate-50 text-slate-700 font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db] cursor-pointer"
            >
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept === 'All' ? 'All Departments' : `${dept} Dept`}
                </option>
              ))}
            </select>
          </div>

          {/* User Filter */}
          <div className="md:col-span-3">
            <select
              value={userFilter}
              onChange={(e) => setUserFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs sm:text-sm border border-slate-200 rounded-xl bg-slate-50 text-slate-700 font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db] cursor-pointer"
            >
              <option value="All">All Staff Users</option>
              {uniqueUsers.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
          </div>

          {/* Result Filter */}
          <div className="md:col-span-2">
            <select
              value={resultFilter}
              onChange={(e) => setResultFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs sm:text-sm border border-slate-200 rounded-xl bg-slate-50 text-slate-700 font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db] cursor-pointer"
            >
              <option value="All">All Results</option>
              <option value="Successful">Successful</option>
              <option value="Failed">Failed</option>
              <option value="Locked">Account Locked</option>
              <option value="Applied">Applied</option>
            </select>
          </div>
        </div>

        {/* Row 2: Date Range Selectors */}
        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider mr-1 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              Time Range:
            </span>
            {(['Today', 'This Week', 'This Month', 'Custom Range'] as DateRangeFilter[]).map((range) => {
              const isSelected = dateRangeFilter === range;
              return (
                <button
                  key={range}
                  type="button"
                  onClick={() => setDateRangeFilter(range)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#1a56db] text-white shadow-xs'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  {range}
                </button>
              );
            })}

            {dateRangeFilter === 'Custom Range' && (
              <div className="flex items-center gap-2 ml-2">
                <input
                  type="date"
                  value={customStartDate}
                  onChange={(e) => setCustomStartDate(e.target.value)}
                  className="px-2 py-1 text-xs border border-slate-200 rounded-lg bg-slate-50"
                />
                <span className="text-xs text-slate-400">to</span>
                <input
                  type="date"
                  value={customEndDate}
                  onChange={(e) => setCustomEndDate(e.target.value)}
                  className="px-2 py-1 text-xs border border-slate-200 rounded-lg bg-slate-50"
                />
              </div>
            )}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs font-semibold text-slate-500 hover:text-rose-600 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Clear Filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Logs Table Area */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              {activeTab} Audit Trail
            </span>
            <span className="px-2 py-0.5 rounded-full bg-blue-100 text-[#1a56db] text-xs font-extrabold">
              {filteredLogs.length} Events
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          {activeTab === 'Logins' ? (
            /* Logins Specific Table */
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/50 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Time</th>
                  <th className="py-3 px-4">User</th>
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-4">Device</th>
                  <th className="py-3 px-4">IP Address</th>
                  <th className="py-3 px-4">Result</th>
                  <th className="py-3 px-4 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                {filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-slate-400">
                      No login records match your filter criteria.
                    </td>
                  </tr>
                ) : (
                  filteredLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3.5 px-4 font-semibold text-slate-900">{log.date}</td>
                      <td className="py-3.5 px-4 text-slate-600 font-mono">{log.time}</td>
                      <td className="py-3.5 px-4 font-bold text-slate-900">{log.user}</td>
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded-md text-xs font-medium bg-slate-100 text-slate-700">
                          {log.department}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 font-mono text-xs">{log.device || 'Chrome / Windows'}</td>
                      <td className="py-3.5 px-4 text-slate-600 font-mono text-xs">{log.ipAddress || '192.168.10.x'}</td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          <span>Successful Login</span>
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedLog(log)}
                          className="px-2.5 py-1 text-xs font-bold text-[#1a56db] hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          ) : activeTab === 'Login Attempts' ? (
            /* Login Attempts Specific Table */
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/50 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Time</th>
                  <th className="py-3 px-4">Username</th>
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-4 text-center">Attempt</th>
                  <th className="py-3 px-4">Result</th>
                  <th className="py-3 px-4">Reason</th>
                  <th className="py-3 px-4 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                {filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-slate-400">
                      No login attempt records match your filter criteria.
                    </td>
                  </tr>
                ) : (
                  filteredLogs.map((log) => {
                    const isLocked = log.result === 'Locked' || (log.attemptNumber && log.attemptNumber >= 3);
                    return (
                      <tr key={log.id} className={`hover:bg-slate-50 transition-colors ${isLocked ? 'bg-rose-50/40' : ''}`}>
                        <td className="py-3.5 px-4 font-semibold text-slate-900">{log.date}</td>
                        <td className="py-3.5 px-4 text-slate-600 font-mono">{log.time}</td>
                        <td className="py-3.5 px-4 font-mono font-bold text-slate-900">{log.user}</td>
                        <td className="py-3.5 px-4">
                          <span className="px-2 py-0.5 rounded-md text-xs font-medium bg-slate-100 text-slate-700">
                            {log.department}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <span className="inline-block px-2 py-0.5 rounded-md font-mono text-xs font-bold bg-slate-200 text-slate-800">
                            #{log.attemptNumber || 1}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          {isLocked ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-200 animate-pulse">
                              <Lock className="w-3 h-3 text-rose-600" />
                              <span>🔒 Account Locked</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
                              <AlertTriangle className="w-3 h-3 text-amber-600" />
                              <span>Failed</span>
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-slate-700 text-xs">{log.reason || 'Incorrect Password'}</td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedLog(log)}
                            className="px-2.5 py-1 text-xs font-bold text-[#1a56db] hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          ) : activeTab === 'Sessions' ? (
            /* Sessions Specific Table */
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/50 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Time</th>
                  <th className="py-3 px-4">User</th>
                  <th className="py-3 px-4">Device</th>
                  <th className="py-3 px-4">Session Status</th>
                  <th className="py-3 px-4">Reason / Details</th>
                  <th className="py-3 px-4 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                {filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400">
                      No session records match your filter criteria.
                    </td>
                  </tr>
                ) : (
                  filteredLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3.5 px-4 font-semibold text-slate-900">{log.date}</td>
                      <td className="py-3.5 px-4 text-slate-600 font-mono">{log.time}</td>
                      <td className="py-3.5 px-4 font-bold text-slate-900">{log.user}</td>
                      <td className="py-3.5 px-4 text-slate-600 font-mono text-xs">{log.device || 'Chrome / Windows'}</td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                            log.sessionStatus === 'Active'
                              ? 'bg-emerald-100 text-emerald-800'
                              : log.sessionStatus === 'Timed Out'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {log.sessionStatus || 'Ended'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-700">{log.reason || log.details || 'Standard session lifecycle'}</td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedLog(log)}
                          className="px-2.5 py-1 text-xs font-bold text-[#1a56db] hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          ) : activeTab === 'System Changes' ? (
            /* System Changes Specific Table */
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/50 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Time</th>
                  <th className="py-3 px-4">Administrator</th>
                  <th className="py-3 px-4">Setting / Parameter</th>
                  <th className="py-3 px-4">Previous Value</th>
                  <th className="py-3 px-4">New Value</th>
                  <th className="py-3 px-4 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                {filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400">
                      No system change records match your filter criteria.
                    </td>
                  </tr>
                ) : (
                  filteredLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3.5 px-4 font-semibold text-slate-900">{log.date}</td>
                      <td className="py-3.5 px-4 text-slate-600 font-mono">{log.time}</td>
                      <td className="py-3.5 px-4 font-bold text-slate-900">{log.user}</td>
                      <td className="py-3.5 px-4 text-slate-900 font-semibold">{log.affectedItem}</td>
                      <td className="py-3.5 px-4 text-slate-500 font-mono text-xs">{log.previousValue || '—'}</td>
                      <td className="py-3.5 px-4 font-mono text-xs font-bold text-[#1a56db]">{log.newValue || 'Applied'}</td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedLog(log)}
                          className="px-2.5 py-1 text-xs font-bold text-[#1a56db] hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          ) : (
            /* General / All Activity / Account Changes / Password & Security Table */
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/50 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="py-3 px-4">Date & Time</th>
                  <th className="py-3 px-4">User</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Action / Event</th>
                  <th className="py-3 px-4">Affected Item / Account</th>
                  <th className="py-3 px-4">Result</th>
                  <th className="py-3 px-4 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                {filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400">
                      No audit log records match your filter criteria.
                    </td>
                  </tr>
                ) : (
                  filteredLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-900">{log.date}</div>
                        <div className="text-xs text-slate-500 font-mono">{log.time}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900">{log.user}</div>
                        <div className="text-xs text-slate-500">{log.department}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold bg-slate-100 text-slate-700">
                          {log.category}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-medium text-slate-900">{log.action}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="text-xs font-mono text-slate-700 font-semibold">{log.affectedItem}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        {log.result === 'Locked' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-800">
                            <Lock className="w-3 h-3" /> Locked
                          </span>
                        ) : log.result === 'Failed' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
                            <AlertTriangle className="w-3 h-3" /> Failed
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                            <CheckCircle2 className="w-3 h-3" /> {log.result || 'Applied'}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedLog(log)}
                          className="px-2.5 py-1 text-xs font-bold text-[#1a56db] hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Audit Log Detail Modal */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 overflow-hidden flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
            onClick={() => setSelectedLog(null)}
          />

          <div className="relative bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full p-6 z-10 animate-fade-in space-y-5">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-[#1a56db]">
                  <Shield className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 font-heading">
                    Audit Log Entry #{selectedLog.id}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Category: {selectedLog.category}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Timestamp
                  </span>
                  <span className="font-bold text-slate-800">{selectedLog.date} at {selectedLog.time}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Result Status
                  </span>
                  <span className="font-bold text-[#1a56db]">{selectedLog.result || 'Applied'}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Actor / User
                  </span>
                  <span className="font-bold text-slate-800">{selectedLog.user}</span>
                  <span className="text-[11px] text-slate-500 block">({selectedLog.department} Dept)</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    IP Address & Device
                  </span>
                  <span className="font-mono text-slate-800">{selectedLog.ipAddress || '192.168.10.x'}</span>
                  <span className="text-[11px] text-slate-500 block">{selectedLog.device || 'Workstation'}</span>
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Action / Affected Item
                </span>
                <div className="font-bold text-slate-900 text-sm">{selectedLog.action}</div>
                <div className="font-mono text-slate-700 font-semibold">{selectedLog.affectedItem}</div>
              </div>

              {selectedLog.details && (
                <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-100 space-y-1 text-slate-700">
                  <span className="text-[10px] font-bold text-blue-900 uppercase tracking-wider block">
                    Audit Description & Context
                  </span>
                  <p className="leading-relaxed">{selectedLog.details}</p>
                </div>
              )}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
