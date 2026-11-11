import React, { useState, useMemo } from 'react';
import {
  CheckCircle2,
  Search,
  X,
  Eye,
  Inbox
} from 'lucide-react';
import {
  LoanApplicationRecord,
  LoanStatus,
  sortApplicationsNewestFirst,
  CURRENT_REPORTING_MONTH,
} from '../../../data/mockLoansData';
import { LoansApplicationDetailModal } from './LoansApplicationDetailModal';

interface LoansActivePageProps {
  applications: LoanApplicationRecord[];
  onUpdateApplicationStatus: (id: string, newStatus: LoanStatus) => void;
  onNavigate?: (path: string) => void;
}

export const LoansActivePage: React.FC<LoansActivePageProps> = ({
  applications,
  onUpdateApplicationStatus,
  onNavigate,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedApplication, setSelectedApplication] = useState<LoanApplicationRecord | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  // Show only approved loans, sorted Newest -> Oldest
  const activeApprovedLoans = useMemo(() => {
    const filtered = applications
      .filter((app) => app.status === 'Approved')
      .filter((app) => {
        if (!searchTerm.trim()) return true;
        const q = searchTerm.toLowerCase();
        const refMatch = (app.referenceNumber || app.id || '').toLowerCase().includes(q);
        const nameMatch = (app.applicantName || '').toLowerCase().includes(q);
        return refMatch || nameMatch;
      });

    return sortApplicationsNewestFirst(filtered);
  }, [applications, searchTerm]);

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
              Active Loans
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-200">
              {CURRENT_REPORTING_MONTH.name}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Active approved credit facilities for SACCO members (Sorted: Newest → Oldest).
          </p>
        </div>
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold self-start sm:self-auto border border-emerald-200">
          <CheckCircle2 className="w-4 h-4" />
          <span>{activeApprovedLoans.length} Approved Facilities</span>
        </div>
      </div>

      {/* Main Container */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        
        {/* Search Header */}
        <div className="p-4 sm:p-5 border-b border-slate-200">
          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search active loans by applicant name or reference..."
              className="w-full pl-9 pr-8 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1a56db]/30 focus:border-[#1a56db] transition-all"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 rounded-md cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Active Loans Table */}
        <div className="overflow-x-auto">
          {activeApprovedLoans.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <Inbox className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-slate-800">
                No Active Approved Loans
              </h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                {searchTerm
                  ? 'No approved loans match your search query.'
                  : `There are currently no approved loans recorded in ${CURRENT_REPORTING_MONTH.name}. Approved applications will appear here automatically.`}
              </p>
            </div>
          ) : (
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="py-3.5 px-4 sm:px-6">Reference Number</th>
                  <th className="py-3.5 px-4 sm:px-6">Applicant</th>
                  <th className="py-3.5 px-4 sm:px-6">Loan Type</th>
                  <th className="py-3.5 px-4 sm:px-6">Amount Requested</th>
                  <th className="py-3.5 px-4 sm:px-6">Repayment Period</th>
                  <th className="py-3.5 px-4 sm:px-6">Date Approved</th>
                  <th className="py-3.5 px-4 sm:px-6">Status</th>
                  <th className="py-3.5 px-4 sm:px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {activeApprovedLoans.map((app) => (
                  <tr
                    key={app.id}
                    className="hover:bg-emerald-50/30 transition-colors"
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
                      {app.dateApproved || app.dateSubmitted || '1 September 2026'}
                    </td>
                    <td className="py-3.5 px-4 sm:px-6 whitespace-nowrap">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                        Approved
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
