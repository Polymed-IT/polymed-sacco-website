import React, { useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  MessageSquare,
  Globe,
  Users,
  ShieldCheck,
  Server,
  ArrowRight,
  Calendar,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  FileText,
  TrendingUp,
  AlertCircle,
  Lock,
  RotateCcw,
  Sparkles,
  Download,
  Archive,
  Layers,
  ChevronRight
} from 'lucide-react';
import {
  INITIAL_MONTHLY_SUMMARIES,
  REPORT_PERIOD_METRICS,
  ReportTimeMetric,
  MonthlyReportSummary
} from '../../data/mockSystemAdmin';
import { INITIAL_MOCK_QUERIES, MobileBankingQuery } from '../../data/mockMobileQueries';

interface ITReportsPageProps {
  onNavigate: (path: string) => void;
}

type ReportPeriod = 'today' | 'week' | 'month' | 'custom';

interface ReportDetailItem {
  id: string;
  category: string;
  item: string;
  userOrAuthor: string;
  timestamp: string;
  status: string;
  metric: string;
}

export const ITReportsPage: React.FC<ITReportsPageProps> = ({ onNavigate }) => {
  const [selectedPeriod, setSelectedPeriod] = useState<ReportPeriod>('month');
  const [customStartDate, setCustomStartDate] = useState('2026-08-01');
  const [customEndDate, setCustomEndDate] = useState('2026-08-20');
  const [searchFilter, setSearchFilter] = useState('');
  const [selectedCategoryTab, setSelectedCategoryTab] = useState<string>('All');
  const [activeViewTab, setActiveViewTab] = useState<'operational' | 'summaries'>('operational');

  // Load monthly summaries with fallback
  const monthlySummaries: MonthlyReportSummary[] = (() => {
    try {
      const saved = sessionStorage.getItem('polymed_monthly_summaries');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error(e);
    }
    return INITIAL_MONTHLY_SUMMARIES;
  })();

  // Check if current month reset was applied
  const isCurrentMonthReset = (() => {
    try {
      return sessionStorage.getItem('polymed_current_month_reset_applied') === 'true';
    } catch {
      return false;
    }
  })();

  // Dynamically compute period metrics
  const getMetricsForPeriod = (): ReportTimeMetric => {
    if (selectedPeriod === 'today') {
      return {
        totalLogins: 42,
        failedLoginAttempts: 3,
        lockedAccounts: 0,
        accountChanges: 2,
        securityEvents: 0,
        mobileBankingQueries: 8,
        websiteChanges: 4,
      };
    }
    if (selectedPeriod === 'week') {
      return REPORT_PERIOD_METRICS.week;
    }
    if (selectedPeriod === 'month') {
      if (isCurrentMonthReset) {
        return {
          totalLogins: 0,
          failedLoginAttempts: 0,
          lockedAccounts: 0,
          accountChanges: 0,
          securityEvents: 0,
          mobileBankingQueries: 0,
          websiteChanges: 0,
        };
      }
      return REPORT_PERIOD_METRICS.month;
    }
    // Custom range
    return {
      totalLogins: 240,
      failedLoginAttempts: 18,
      lockedAccounts: 2,
      accountChanges: 14,
      securityEvents: 0,
      mobileBankingQueries: 84,
      websiteChanges: 38,
    };
  };

  const currentMetrics = getMetricsForPeriod();

  const periodLabel =
    selectedPeriod === 'today'
      ? 'Today (20 Aug 2026)'
      : selectedPeriod === 'week'
      ? 'This Week (14 Aug – 20 Aug 2026)'
      : selectedPeriod === 'month'
      ? 'This Month (August 2026)'
      : `Custom Range (${customStartDate} to ${customEndDate})`;

  // Detail event log for operational activity
  const detailItems: ReportDetailItem[] = [
    {
      id: 'REP-01',
      category: 'Logins',
      item: 'Staff Interactive Authentication',
      userOrAuthor: 'Alex Phiri (IT)',
      timestamp: '20 Aug 2026, 11:15',
      status: 'Successful',
      metric: 'IP 192.168.10.14',
    },
    {
      id: 'REP-02',
      category: 'Login Attempts',
      item: 'Password Authentication Failure',
      userOrAuthor: 'grace.chirwa (IT)',
      timestamp: '19 Aug 2026, 14:15',
      status: 'Locked (3 attempts)',
      metric: 'Threshold Exceeded',
    },
    {
      id: 'REP-03',
      category: 'Account Changes',
      item: 'New Staff Profile Created',
      userOrAuthor: 'Alex Phiri (IT)',
      timestamp: '20 Aug 2026, 09:00',
      status: 'Temporary Password Issued',
      metric: 'Blessings Mvula',
    },
    {
      id: 'REP-04',
      category: 'Mobile Banking',
      item: 'PIN Lockout Reset Helpdesk Ticket',
      userOrAuthor: 'Blessings Banda (Member)',
      timestamp: '20 Aug 2026, 09:12',
      status: 'Resolved',
      metric: '12 mins turnaround',
    },
    {
      id: 'REP-05',
      category: 'Website Changes',
      item: 'AGM Financial Highlights Article',
      userOrAuthor: 'IT Admin',
      timestamp: '20 Aug 2026, 10:45',
      status: 'Published',
      metric: 'Version 1.0',
    },
    {
      id: 'REP-06',
      category: 'Website Changes',
      item: 'Emergency Loan PDF Document Upload',
      userOrAuthor: 'IT Admin',
      timestamp: '20 Aug 2026, 09:15',
      status: 'Active',
      metric: '1.4 MB PDF',
    },
    {
      id: 'REP-07',
      category: 'Logins',
      item: 'Credit Portfolio Management Login',
      userOrAuthor: 'Chikondi Banda (Loans)',
      timestamp: '20 Aug 2026, 10:20',
      status: 'Successful',
      metric: 'IP 192.168.10.22',
    },
    {
      id: 'REP-08',
      category: 'Account Changes',
      item: 'Staff Account Access Disabled',
      userOrAuthor: 'Alex Phiri (IT)',
      timestamp: '15 Aug 2026, 11:30',
      status: 'Disabled',
      metric: 'Miriam Kaunda',
    },
  ];

  const filteredItems = detailItems.filter((item) => {
    const q = searchFilter.toLowerCase().trim();
    const matchSearch =
      !q ||
      item.item.toLowerCase().includes(q) ||
      item.userOrAuthor.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.status.toLowerCase().includes(q);

    const matchCat =
      selectedCategoryTab === 'All' || item.category.toLowerCase() === selectedCategoryTab.toLowerCase();

    return matchSearch && matchCat;
  });

  const handleExportCSV = () => {
    const headers = ['Category', 'Event Description', 'Actor / Subject', 'Timestamp', 'Metric / Context', 'Status'];
    const rows = filteredItems.map((item) => [
      `"${item.category}"`,
      `"${item.item}"`,
      `"${item.userOrAuthor}"`,
      `"${item.timestamp}"`,
      `"${item.metric}"`,
      `"${item.status}"`,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `polymed_report_${selectedPeriod}_2026.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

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
        <span className="text-[#1a56db] font-bold">Reports</span>
      </div>

      {/* Page Title Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-[#1a56db]">
              <BarChart3 className="w-4 h-4" />
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 font-heading">
              System & Operational Reports
            </h1>
          </div>
          <p className="text-slate-600 text-xs sm:text-sm">
            View periodic administrative telemetry, operational counters and permanent monthly report summaries.
          </p>
        </div>

        {/* Filter & Export Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Time Period Filter Chips */}
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200">
            <button
              type="button"
              onClick={() => setSelectedPeriod('today')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                selectedPeriod === 'today'
                  ? 'bg-[#1a56db] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Today
            </button>

            <button
              type="button"
              onClick={() => setSelectedPeriod('week')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                selectedPeriod === 'week'
                  ? 'bg-[#1a56db] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              This Week
            </button>

            <button
              type="button"
              onClick={() => setSelectedPeriod('month')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                selectedPeriod === 'month'
                  ? 'bg-[#1a56db] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              This Month
            </button>

            <button
              type="button"
              onClick={() => setSelectedPeriod('custom')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                selectedPeriod === 'custom'
                  ? 'bg-[#1a56db] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Custom Range
            </button>
          </div>

          <button
            type="button"
            onClick={handleExportCSV}
            className="px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Custom Range Selector Card (visible when Custom Range is selected) */}
      {selectedPeriod === 'custom' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fade-in">
          <div className="flex flex-wrap items-center gap-3">
            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Start Date
              </label>
              <input
                type="date"
                value={customStartDate}
                onChange={(e) => setCustomStartDate(e.target.value)}
                className="px-3 py-1.5 text-xs border border-slate-200 rounded-xl bg-slate-50 font-semibold text-slate-800 focus:bg-white"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                End Date
              </label>
              <input
                type="date"
                value={customEndDate}
                onChange={(e) => setCustomEndDate(e.target.value)}
                className="px-3 py-1.5 text-xs border border-slate-200 rounded-xl bg-slate-50 font-semibold text-slate-800 focus:bg-white"
              />
            </div>
          </div>

          <div className="text-xs text-slate-500 font-semibold">
            Filtered telemetry applied for custom window
          </div>
        </div>
      )}

      {/* Selected Period Indicator Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-blue-50/60 border border-blue-100 rounded-2xl p-4">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 bg-blue-100/80 rounded-lg text-[#1a56db]">
            <Calendar className="w-4 h-4" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
              Active Reporting Window
            </span>
            <strong className="text-sm font-extrabold text-slate-900">{periodLabel}</strong>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveViewTab('operational')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeViewTab === 'operational'
                ? 'bg-[#1a56db] text-white shadow-xs'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            Operational Telemetry
          </button>
          <button
            type="button"
            onClick={() => setActiveViewTab('summaries')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeViewTab === 'summaries'
                ? 'bg-[#1a56db] text-white shadow-xs'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            Permanent Monthly Summaries
          </button>
        </div>
      </div>

      {/* Section A: Operational Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
        {/* Total Logins */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-1">
          <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider block">
            Total Logins
          </span>
          <div className="text-xl sm:text-2xl font-black text-slate-900 font-heading">
            {currentMetrics.totalLogins}
          </div>
          <span className="text-[10px] font-semibold text-emerald-600">Authenticated</span>
        </div>

        {/* Failed Login Attempts */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-1">
          <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider block">
            Failed Logins
          </span>
          <div className="text-xl sm:text-2xl font-black text-amber-600 font-heading">
            {currentMetrics.failedLoginAttempts}
          </div>
          <span className="text-[10px] font-semibold text-amber-700">Invalid attempts</span>
        </div>

        {/* Locked Accounts */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-1">
          <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider block">
            Locked Accounts
          </span>
          <div className="text-xl sm:text-2xl font-black text-rose-600 font-heading">
            {currentMetrics.lockedAccounts}
          </div>
          <span className="text-[10px] font-semibold text-rose-700">Security locks</span>
        </div>

        {/* Account Changes */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-1">
          <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider block">
            Account Changes
          </span>
          <div className="text-xl sm:text-2xl font-black text-[#1a56db] font-heading">
            {currentMetrics.accountChanges}
          </div>
          <span className="text-[10px] font-semibold text-blue-600">Staff admin updates</span>
        </div>

        {/* Security Events */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-1">
          <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider block">
            Security Events
          </span>
          <div className="text-xl sm:text-2xl font-black text-emerald-600 font-heading">
            {currentMetrics.securityEvents}
          </div>
          <span className="text-[10px] font-semibold text-slate-500">0 critical breaches</span>
        </div>

        {/* Mobile Banking Queries */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-1">
          <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider block">
            Mobile Queries
          </span>
          <div className="text-xl sm:text-2xl font-black text-slate-900 font-heading">
            {currentMetrics.mobileBankingQueries}
          </div>
          <span className="text-[10px] font-semibold text-blue-600">Member queries</span>
        </div>

        {/* Website Changes */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-1">
          <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider block">
            Website Changes
          </span>
          <div className="text-xl sm:text-2xl font-black text-slate-900 font-heading">
            {currentMetrics.websiteChanges}
          </div>
          <span className="text-[10px] font-semibold text-slate-500">Content revisions</span>
        </div>
      </div>

      {/* Main View Switcher: Operational vs Monthly Summaries */}
      {activeViewTab === 'operational' ? (
        /* Operational Activity Log Breakdown */
        <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/70">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                {periodLabel} Operational Records
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  placeholder="Filter records..."
                  className="pl-8 pr-3 py-1 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-[#1a56db]"
                />
              </div>
            </div>
          </div>

          {/* Category Pills */}
          <div className="px-4 py-2 border-b border-slate-100 flex items-center gap-1.5 overflow-x-auto">
            {['All', 'Logins', 'Login Attempts', 'Account Changes', 'Mobile Banking', 'Website Changes'].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategoryTab(cat)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  selectedCategoryTab === cat
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/50 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Event Description</th>
                  <th className="py-3 px-4">Actor / Subject</th>
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Metric / Context</th>
                  <th className="py-3 px-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                {filteredItems.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400">
                      No operational records match your search filter.
                    </td>
                  </tr>
                ) : (
                  filteredItems.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold bg-slate-100 text-slate-700">
                          {item.category}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-slate-900">{item.item}</td>
                      <td className="py-3.5 px-4 font-medium text-slate-700">{item.userOrAuthor}</td>
                      <td className="py-3.5 px-4 text-slate-500 font-mono text-xs">{item.timestamp}</td>
                      <td className="py-3.5 px-4 text-slate-600 text-xs">{item.metric}</td>
                      <td className="py-3.5 px-4 text-right">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                            item.status.includes('Locked')
                              ? 'bg-rose-100 text-rose-800'
                              : item.status.includes('Successful') || item.status.includes('Resolved') || item.status.includes('Published')
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-blue-50 text-blue-700'
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Permanent Monthly Summaries Table */
        <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden space-y-4 p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 font-heading flex items-center gap-2">
                <Archive className="w-4 h-4 text-[#1a56db]" />
                <span>Historical Monthly Report Summaries</span>
              </h3>
              <p className="text-xs text-slate-500">
                Permanent high-level summaries retained across monthly cycles for multi-year trend reporting.
              </p>
            </div>
            <span className="text-xs font-bold px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full self-start sm:self-auto">
              Permanent Storage (Zero Data Loss)
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/50 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="py-3 px-4">Period</th>
                  <th className="py-3 px-4">Mobile Banking Queries</th>
                  <th className="py-3 px-4">Website Management</th>
                  <th className="py-3 px-4">Security Telemetry</th>
                  <th className="py-3 px-4 text-right">Cycle Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                {monthlySummaries.map((summary) => (
                  <tr key={summary.reportingPeriod} className="hover:bg-slate-50 transition-colors">
                    <td className="py-4 px-4">
                      <div className="font-bold text-slate-900 flex items-center gap-2">
                        <span>{summary.monthName}</span>
                        {summary.isCurrentMonth && (
                          <span className="px-2 py-0.5 bg-blue-100 text-[#1a56db] text-[10px] font-black rounded-md">
                            CURRENT
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] font-mono text-slate-500">{summary.reportingPeriod}</span>
                    </td>

                    <td className="py-4 px-4">
                      <div className="space-y-0.5">
                        <div className="font-bold text-slate-900">
                          {summary.mobileBanking.newQueries} Total Queries
                        </div>
                        <div className="text-[11px] text-slate-500 flex items-center gap-2">
                          <span className="text-emerald-600 font-semibold">{summary.mobileBanking.resolved} Resolved</span>
                          <span>•</span>
                          <span className="text-amber-600 font-semibold">{summary.mobileBanking.pending} Pending</span>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      <div className="space-y-0.5">
                        <div className="font-bold text-slate-900">
                          {summary.website.articlesPublished} Articles Published
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {summary.website.websiteUpdates} Content Updates
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      <div className="space-y-0.5">
                        <div className="font-bold text-emerald-600">
                          {summary.security.successfulLogins} Logins
                        </div>
                        <div className="text-[11px] text-slate-500 flex items-center gap-2">
                          <span className="text-amber-600 font-semibold">{summary.security.failedAttempts} Failed</span>
                          <span>•</span>
                          <span className="text-rose-600 font-semibold">{summary.security.lockedAccounts} Locks</span>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-4 text-right">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${
                          summary.isCurrentMonth
                            ? 'bg-blue-50 text-[#1a56db] border border-blue-200'
                            : 'bg-slate-100 text-slate-700 border border-slate-200'
                        }`}
                      >
                        {summary.isCurrentMonth ? 'Active Rolling Cycle' : 'Archived Summary'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
