import React, { useState, useMemo } from 'react';
import {
  FilePlus2,
  CheckCircle2,
  XCircle,
  Calendar,
  Eye,
  Inbox
} from 'lucide-react';
import {
  LoanApplicationRecord,
  LoanStatus,
  LoanDateFilterTab,
  isApplicationInDateFilter,
  sortApplicationsNewestFirst,
  CURRENT_REPORTING_MONTH,
} from '../../../data/mockLoansData';
import { LoansApplicationDetailModal } from './LoansApplicationDetailModal';

interface LoansDashboardPageProps {
  applications: LoanApplicationRecord[];
  onUpdateApplicationStatus: (id: string, newStatus: LoanStatus) => void;
  onNavigate?: (path: string) => void;
}

export const LoansDashboardPage: React.FC<LoansDashboardPageProps> = ({
  applications,
  onUpdateApplicationStatus,
  onNavigate,
}) => {
  // Date Tab Filter State
  const [dateFilterTab, setDateFilterTab] = useState<LoanDateFilterTab>('Today');
  const [customStartDate, setCustomStartDate] = useState('2026-09-01');
  const [customEndDate, setCustomEndDate] = useState('2026-09-30');

  // Modal State
  const [selectedApplication, setSelectedApplication] = useState<LoanApplicationRecord | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  // Counts for the summary cards (Preserved throughout reporting cycle)
  const newCount = applications.filter((a) => a.status === 'New').length;
  const approvedCount = applications.filter((a) => a.status === 'Approved').length;
  const rejectedCount = applications.filter((a) => a.status === 'Rejected').length;

  // Active Working Queue: ONLY unprocessed NEW applications matching the selected Date Tab
  const activeNewApplications = useMemo(() => {
    // 1. Filter ONLY New applications
    const newOnly = applications.filter((app) => app.status === 'New');

    // 2. Filter by selected Date Tab
    const dateFiltered = newOnly.filter((app) =>
      isApplicationInDateFilter(app, dateFilterTab, customStartDate, customEndDate)
    );

    // 3. Sort LATEST -> OLDEST
    return sortApplicationsNewestFirst(dateFiltered);
  }, [applications, dateFilterTab, customStartDate, customEndDate]);

  const handleOpenDetail = (app: LoanApplicationRecord) => {
    setSelectedApplication(app);
    setIsDetailModalOpen(true);
  };

  const handleApprove = (id: string) => {
    onUpdateApplicationStatus(id, 'Approved');
    setIsDetailModalOpen(false);
  };

  const handleReject = (id: string) => {
    onUpdateApplicationStatus(id, 'Rejected');
    setIsDetailModalOpen(false);
  };

  const formatKwacha = (amount: number) => {
    return `MWK ${Number(amount).toLocaleString('en-US')}`;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Page Title & Current Reporting Month Indicator */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black font-heading text-slate-900 tracking-tight">
            Loans Department
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Active working queue for reviewing and processing member loan applications.
          </p>
        </div>

        {/* Current Month Box */}
        <div className="bg-white border border-blue-200 shadow-xs px-4 py-2.5 rounded-xl flex items-center gap-3 self-start sm:self-auto">
          <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#1a56db] flex items-center justify-center">
            <Calendar className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 block">
              CURRENT MONTH
            </span>
            <span className="text-sm font-black text-blue-900">
              {CURRENT_REPORTING_MONTH.name}
            </span>
          </div>
        </div>
      </div>

      {/* THREE Main Summary Cards (Current Reporting Period) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
        
        {/* 1. NEW APPLICATIONS */}
        <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-blue-600">
              NEW APPLICATIONS
            </span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#1a56db] flex items-center justify-center">
              <FilePlus2 className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-black font-heading text-slate-900">
              {newCount}
            </span>
            <span className="text-xs font-medium text-slate-500">active in queue</span>
          </div>
        </div>

        {/* 2. APPROVED */}
        <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-600">
              APPROVED
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-black font-heading text-slate-900">
              {approvedCount}
            </span>
            <span className="text-xs font-medium text-slate-500">granted loans</span>
          </div>
        </div>

        {/* 3. REJECTED */}
        <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-rose-600">
              REJECTED
            </span>
            <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <XCircle className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-black font-heading text-slate-900">
              {rejectedCount}
            </span>
            <span className="text-xs font-medium text-slate-500">declined requests</span>
          </div>
        </div>

      </div>

      {/* ACTIVE LOAN APPLICATIONS QUEUE (Only NEW Applications, Date Tabs, No Applicant Search) */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        
        {/* Section Header & Date Tabs */}
        <div className="p-5 sm:p-6 border-b border-slate-200 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-black font-heading text-slate-900 tracking-tight">
                  LOAN APPLICATIONS
                </h2>
                <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-800 text-[11px] font-bold border border-blue-200">
                  {dateFilterTab}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Active working queue (Showing {activeNewApplications.length} unprocessed new applications • Sorted: Latest → Oldest)
              </p>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              {/* Date Filter Tabs: Today, This Week, This Month, Custom Range */}
              <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
                {(['Today', 'This Week', 'This Month', 'Custom Range'] as LoanDateFilterTab[]).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setDateFilterTab(tab)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      dateFilterTab === tab
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Custom Date Range Selector (Visible when Custom Range is active) */}
          {dateFilterTab === 'Custom Range' && (
            <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-slate-100 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-600">Start Date:</span>
                <input
                  type="date"
                  value={customStartDate}
                  onChange={(e) => setCustomStartDate(e.target.value)}
                  className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-[#1a56db]/30 focus:border-[#1a56db] outline-none"
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-600">End Date:</span>
                <input
                  type="date"
                  value={customEndDate}
                  onChange={(e) => setCustomEndDate(e.target.value)}
                  className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-[#1a56db]/30 focus:border-[#1a56db] outline-none"
                />
              </div>
            </div>
          )}
        </div>

        {/* Applications Table / Clean Empty State */}
        <div className="overflow-x-auto">
          {activeNewApplications.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
                <Inbox className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-slate-800">
                No new loan applications
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                All applications for this period have been processed.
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
                  <th className="py-3.5 px-4 sm:px-6">Repayment Period</th>
                  <th className="py-3.5 px-4 sm:px-6">Date Submitted</th>
                  <th className="py-3.5 px-4 sm:px-6">Status</th>
                  <th className="py-3.5 px-4 sm:px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {activeNewApplications.map((app) => (
                  <tr
                    key={app.id}
                    className="hover:bg-blue-50/30 transition-colors"
                  >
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
                      {app.repaymentPeriod} Months
                    </td>
                    <td className="py-3.5 px-4 sm:px-6 text-slate-600 whitespace-nowrap">
                      {app.dateSubmitted || app.dateApplied || '1 September 2026'}
                    </td>
                    <td className="py-3.5 px-4 sm:px-6 whitespace-nowrap">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-200">
                        New
                      </span>
                    </td>
                    <td className="py-3.5 px-4 sm:px-6 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleOpenDetail(app)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#1a56db] hover:bg-[#1242b3] text-white text-xs font-bold rounded-lg shadow-xs transition-all cursor-pointer"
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

      {/* Application Detail Inspection Modal */}
      <LoansApplicationDetailModal
        isOpen={isDetailModalOpen}
        application={selectedApplication}
        onClose={() => setIsDetailModalOpen(false)}
        onApprove={handleApprove}
        onReject={handleReject}
      />

    </div>
  );
};
