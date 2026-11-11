import React, { useState, useMemo } from 'react';
import {
  BarChart3,
  Calendar,
  ArrowLeft,
  FilePlus2,
  CheckCircle2,
  XCircle,
  Eye,
  Archive,
  Clock,
  ChevronRight
} from 'lucide-react';
import {
  LoanApplicationRecord,
  LoanStatus,
  LoanDateFilterTab,
  HistoricalMonthSummary,
  HISTORICAL_MONTHS_DATA,
  CURRENT_REPORTING_MONTH,
  isApplicationInDateFilter,
  sortApplicationsNewestFirst,
} from '../../../data/mockLoansData';
import { LoansApplicationDetailModal } from './LoansApplicationDetailModal';

interface LoansReportsPageProps {
  applications: LoanApplicationRecord[];
  onNavigate?: (path: string) => void;
}

type ReportDateFilter = 'Today' | 'This Week' | 'This Month' | 'Custom Range';

export const LoansReportsPage: React.FC<LoansReportsPageProps> = ({
  applications,
}) => {
  // Selected View: 'current' or monthKey like '2026-08', '2026-07', '2026-06'
  const [selectedPeriodKey, setSelectedPeriodKey] = useState<string>('current');

  // Date filters (active when viewing current reporting period)
  const [dateFilter, setDateFilter] = useState<ReportDateFilter>('This Month');
  const [customStartDate, setCustomStartDate] = useState('2026-09-01');
  const [customEndDate, setCustomEndDate] = useState('2026-09-30');

  // Modal State
  const [selectedApplication, setSelectedApplication] = useState<LoanApplicationRecord | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  // Check if viewing historical month
  const activeHistoricalMonth: HistoricalMonthSummary | undefined = useMemo(() => {
    if (selectedPeriodKey === 'current') return undefined;
    return HISTORICAL_MONTHS_DATA.find((m) => m.monthKey === selectedPeriodKey);
  }, [selectedPeriodKey]);

  // Current month filtered applications (All statuses counted in reports: New, Approved, Rejected)
  const currentMonthFilteredApps = useMemo(() => {
    if (selectedPeriodKey !== 'current') return [];
    
    return applications.filter((app) => {
      return isApplicationInDateFilter(app, dateFilter as LoanDateFilterTab, customStartDate, customEndDate);
    });
  }, [applications, selectedPeriodKey, dateFilter, customStartDate, customEndDate]);

  // Displayed records & counts based on mode
  const displayedApplications = useMemo(() => {
    if (activeHistoricalMonth) {
      return sortApplicationsNewestFirst(activeHistoricalMonth.applications);
    }
    return sortApplicationsNewestFirst(currentMonthFilteredApps);
  }, [activeHistoricalMonth, currentMonthFilteredApps]);

  const totalCount = activeHistoricalMonth
    ? activeHistoricalMonth.totalApplications
    : displayedApplications.length;

  const newCount = activeHistoricalMonth
    ? activeHistoricalMonth.remainingNew
    : displayedApplications.filter((a) => a.status === 'New').length;

  const approvedCount = activeHistoricalMonth
    ? activeHistoricalMonth.approved
    : displayedApplications.filter((a) => a.status === 'Approved').length;

  const rejectedCount = activeHistoricalMonth
    ? activeHistoricalMonth.rejected
    : displayedApplications.filter((a) => a.status === 'Rejected').length;

  const dateRangeLabel = useMemo(() => {
    if (activeHistoricalMonth) {
      return `${activeHistoricalMonth.periodLabel} (Closed Reporting Period)`;
    }
    if (dateFilter === 'Today') return '1 September 2026 (Today)';
    if (dateFilter === 'This Week') return '1 September 2026 – Current Week';
    if (dateFilter === 'This Month') return '1 September 2026 – 30 September 2026 (Active Period)';
    return `${customStartDate} to ${customEndDate}`;
  }, [activeHistoricalMonth, dateFilter, customStartDate, customEndDate]);

  const formatKwacha = (amount: number) => {
    return `MWK ${Number(amount).toLocaleString('en-US')}`;
  };

  const renderStatusBadge = (status: LoanStatus) => {
    if (status === 'Approved') {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
          Approved
        </span>
      );
    }
    if (status === 'Rejected') {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-200">
          Rejected
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-200">
        New
      </span>
    );
  };

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Page Title & Subtitle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black font-heading text-slate-900 tracking-tight">
            Loan Reports
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            View loan application activity, monthly reporting cycles, and historical archives.
          </p>
        </div>

        {/* Current vs Historical Mode Indicator */}
        {activeHistoricalMonth ? (
          <button
            type="button"
            onClick={() => setSelectedPeriodKey('current')}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#1a56db] hover:bg-[#1242b3] text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer self-start sm:self-auto"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Current Reports ({CURRENT_REPORTING_MONTH.name})</span>
          </button>
        ) : (
          <div className="flex items-center gap-2 bg-blue-50 border border-blue-200 px-3.5 py-2 rounded-xl text-xs text-blue-900 font-bold self-start sm:self-auto">
            <Clock className="w-4 h-4 text-[#1a56db]" />
            <span>Active Cycle: {CURRENT_REPORTING_MONTH.name}</span>
          </div>
        )}
      </div>

      {/* HISTORICAL MONTHS SELECTOR BAR */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Archive className="w-4 h-4 text-[#1a56db]" />
          <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
            Reporting Period Archive:
          </span>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {/* Current Month Button */}
          <button
            type="button"
            onClick={() => setSelectedPeriodKey('current')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
              selectedPeriodKey === 'current'
                ? 'bg-[#1a56db] text-white border-[#1a56db] shadow-xs'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            [ Current: September 2026 ]
          </button>

          {/* Historical Closed Months */}
          {HISTORICAL_MONTHS_DATA.map((hMonth) => (
            <button
              key={hMonth.monthKey}
              type="button"
              onClick={() => setSelectedPeriodKey(hMonth.monthKey)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                selectedPeriodKey === hMonth.monthKey
                  ? 'bg-amber-600 text-white border-amber-600 shadow-xs'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              [ {hMonth.monthName} ]
            </button>
          ))}
        </div>
      </div>

      {/* Date Filters Header (Active in Current Month View) */}
      {selectedPeriodKey === 'current' && (
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#1a56db]" />
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
              Filter By Period:
            </span>
          </div>

          {/* Filter Buttons */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {(['Today', 'This Week', 'This Month', 'Custom Range'] as ReportDateFilter[]).map((df) => (
              <button
                key={df}
                type="button"
                onClick={() => setDateFilter(df)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer border ${
                  dateFilter === df
                    ? 'bg-[#1a56db] text-white border-[#1a56db] shadow-xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                [ {df} ]
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Custom Date Range Picker */}
      {selectedPeriodKey === 'current' && dateFilter === 'Custom Range' && (
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center gap-4 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-600">Start Date:</span>
            <input
              type="date"
              value={customStartDate}
              onChange={(e) => setCustomStartDate(e.target.value)}
              className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-600">End Date:</span>
            <input
              type="date"
              value={customEndDate}
              onChange={(e) => setCustomEndDate(e.target.value)}
              className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs"
            />
          </div>
        </div>
      )}

      {/* FOUR Report Summary Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* TOTAL APPLICATIONS */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500 block">
            TOTAL APPLICATIONS
          </span>
          <div className="mt-2 text-3xl font-black font-heading text-slate-900">
            {totalCount}
          </div>
          <span className="text-[11px] text-slate-400 mt-1 block">
            {activeHistoricalMonth ? 'Archived in closed cycle' : 'Current period total'}
          </span>
        </div>

        {/* NEW APPLICATIONS */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs font-extrabold uppercase tracking-wider text-blue-600 block">
            NEW APPLICATIONS
          </span>
          <div className="mt-2 text-3xl font-black font-heading text-blue-900">
            {newCount}
          </div>
          <span className="text-[11px] text-slate-400 mt-1 block">
            {activeHistoricalMonth ? 'Remaining unprocessed' : 'Pending review'}
          </span>
        </div>

        {/* APPROVED LOANS */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-600 block">
            APPROVED LOANS
          </span>
          <div className="mt-2 text-3xl font-black font-heading text-emerald-900">
            {approvedCount}
          </div>
          <span className="text-[11px] text-slate-400 mt-1 block">
            Granted credit facilities
          </span>
        </div>

        {/* REJECTED LOANS */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs font-extrabold uppercase tracking-wider text-rose-600 block">
            REJECTED LOANS
          </span>
          <div className="mt-2 text-3xl font-black font-heading text-rose-900">
            {rejectedCount}
          </div>
          <span className="text-[11px] text-slate-400 mt-1 block">
            Declined requests
          </span>
        </div>

      </div>

      {/* REPORT DETAIL SECTION */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        
        {/* Report Title & Selected Date Range */}
        <div className="p-5 sm:p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/70">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-black font-heading text-slate-900">
                {activeHistoricalMonth
                  ? `Historical Report — ${activeHistoricalMonth.monthName}`
                  : `Loan Application Activity Report — ${CURRENT_REPORTING_MONTH.name}`}
              </h2>
              {activeHistoricalMonth && (
                <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 text-[10px] font-black uppercase tracking-wider border border-amber-200">
                  Closed Period
                </span>
              )}
            </div>
            <p className="text-xs text-slate-600 mt-0.5">
              Selected Period: <strong className="text-slate-900">{dateRangeLabel}</strong>
            </p>
          </div>

          {activeHistoricalMonth && (
            <button
              type="button"
              onClick={() => setSelectedPeriodKey('current')}
              className="px-3.5 py-1.5 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold rounded-xl border border-slate-200 transition-colors cursor-pointer self-start sm:self-auto"
            >
              [ ← Back to Current Reports ]
            </button>
          )}
        </div>

        {/* Detailed Table */}
        <div className="overflow-x-auto">
          {displayedApplications.length === 0 ? (
            <div className="p-12 text-center space-y-2">
              <BarChart3 className="w-8 h-8 text-slate-400 mx-auto" />
              <h4 className="text-sm font-bold text-slate-800">No Reports Available</h4>
              <p className="text-xs text-slate-500">
                {selectedPeriodKey === 'current'
                  ? 'No application records recorded for the current period yet.'
                  : 'No application records found for this historical period.'}
              </p>
            </div>
          ) : (
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="py-3.5 px-4 sm:px-6">Reference Number</th>
                  <th className="py-3.5 px-4 sm:px-6">Applicant</th>
                  <th className="py-3.5 px-4 sm:px-6">Loan Type</th>
                  <th className="py-3.5 px-4 sm:px-6">Amount Requested</th>
                  <th className="py-3.5 px-4 sm:px-6">Date Submitted</th>
                  <th className="py-3.5 px-4 sm:px-6">Status</th>
                  <th className="py-3.5 px-4 sm:px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {displayedApplications.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 sm:px-6 font-mono font-bold text-slate-900 whitespace-nowrap">
                      {app.referenceNumber || app.id}
                    </td>
                    <td className="py-3.5 px-4 sm:px-6 font-bold text-slate-900 whitespace-nowrap">
                      {app.applicantName}
                    </td>
                    <td className="py-3.5 px-4 sm:px-6 text-slate-700 whitespace-nowrap">
                      {app.loanType}
                    </td>
                    <td className="py-3.5 px-4 sm:px-6 font-semibold text-slate-900 whitespace-nowrap">
                      {formatKwacha(app.amountRequested)}
                    </td>
                    <td className="py-3.5 px-4 sm:px-6 text-slate-600 whitespace-nowrap">
                      {app.dateSubmitted || app.dateApplied || '1 August 2026'}
                    </td>
                    <td className="py-3.5 px-4 sm:px-6 whitespace-nowrap">
                      {renderStatusBadge(app.status)}
                    </td>
                    <td className="py-3.5 px-4 sm:px-6 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedApplication(app);
                          setIsDetailModalOpen(true);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#1a56db] hover:bg-[#1242b3] text-white text-xs font-bold rounded-lg shadow-xs transition-all cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>[ View ]</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

      </div>

      {/* Application Detail Inspection Modal (Read-Only when historical, with standard view) */}
      <LoansApplicationDetailModal
        isOpen={isDetailModalOpen}
        application={selectedApplication}
        onClose={() => setIsDetailModalOpen(false)}
        onApprove={() => setIsDetailModalOpen(false)}
        onReject={() => setIsDetailModalOpen(false)}
      />

    </div>
  );
};
