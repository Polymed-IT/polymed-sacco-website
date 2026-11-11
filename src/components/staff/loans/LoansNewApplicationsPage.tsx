import React, { useState, useMemo } from 'react';
import {
  FilePlus2,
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

interface LoansNewApplicationsPageProps {
  applications: LoanApplicationRecord[];
  onUpdateApplicationStatus: (id: string, newStatus: LoanStatus) => void;
  onNavigate?: (path: string) => void;
}

export const LoansNewApplicationsPage: React.FC<LoansNewApplicationsPageProps> = ({
  applications,
  onUpdateApplicationStatus,
  onNavigate,
}) => {
  // Date Tab Filter State
  const [dateFilterTab, setDateFilterTab] = useState<LoanDateFilterTab>('Today');
  const [customStartDate, setCustomStartDate] = useState('2026-09-01');
  const [customEndDate, setCustomEndDate] = useState('2026-09-30');

  const [selectedApplication, setSelectedApplication] = useState<LoanApplicationRecord | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  // Show only applications with Status = 'New', filtered by Date Tab, sorted Newest -> Oldest
  const activeNewApplications = useMemo(() => {
    const newOnly = applications.filter((app) => app.status === 'New');
    const dateFiltered = newOnly.filter((app) =>
      isApplicationInDateFilter(app, dateFilterTab, customStartDate, customEndDate)
    );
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
      
      {/* Page Title & Subtitle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-black font-heading text-slate-900 tracking-tight">
              New Loan Applications
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 text-xs font-bold border border-blue-200">
              {CURRENT_REPORTING_MONTH.name}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Active working queue for reviewing and processing member loan applications (Sorted: Newest → Oldest).
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-100 text-blue-800 text-xs font-bold border border-blue-200">
            <FilePlus2 className="w-4 h-4" />
            <span>{activeNewApplications.length} Pending</span>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        
        {/* Date Tabs Header */}
        <div className="p-4 sm:p-5 border-b border-slate-200 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-600">Filter by Submission Date:</span>
              <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-800 text-xs font-bold border border-blue-200">
                {dateFilterTab}
              </span>
            </div>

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

          {/* Custom Date Range Picker */}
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

        {/* Application Table */}
        <div className="overflow-x-auto">
          {activeNewApplications.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
                <Inbox className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-slate-800">
                No new loan applications
              </h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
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

      {/* Application Detail Modal */}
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
