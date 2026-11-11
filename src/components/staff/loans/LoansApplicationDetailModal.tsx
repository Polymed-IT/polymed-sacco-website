import React from 'react';
import { X, Check, CheckCircle2, AlertCircle } from 'lucide-react';
import { LoanApplicationRecord, LoanStatus } from '../../../data/mockLoansData';

interface LoansApplicationDetailModalProps {
  isOpen: boolean;
  application: LoanApplicationRecord | null;
  onClose: () => void;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
}

export const LoansApplicationDetailModal: React.FC<LoansApplicationDetailModalProps> = ({
  isOpen,
  application,
  onClose,
  onApprove,
  onReject,
}) => {
  if (!isOpen || !application) return null;

  const formatKwacha = (amount: number) => {
    return `MWK ${Number(amount).toLocaleString('en-US')}`;
  };

  const statusBadge = (status: LoanStatus) => {
    if (status === 'Approved') {
      return (
        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
          APPROVED
        </span>
      );
    }
    if (status === 'Rejected') {
      return (
        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-200">
          REJECTED
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-200">
        NEW
      </span>
    );
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-scale-up">
        
        {/* Modal Top Bar */}
        <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
              Polymed SACCO Loans Department
            </span>
            <div className="flex items-center gap-3 mt-0.5">
              <h2 className="text-lg font-black font-heading text-slate-900">
                LOAN APPLICATION
              </h2>
              {statusBadge(application.status)}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-200/70 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* ONE Continuous, Professional Application Form */}
        <div className="p-6 sm:p-8 space-y-6">
          
          {/* Header Summary */}
          <div className="bg-blue-50/70 rounded-xl p-4 border border-blue-100 flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-xs text-blue-700 font-semibold block">Reference Number:</span>
              <span className="text-base sm:text-lg font-mono font-black text-blue-900 tracking-wide">
                {application.referenceNumber || application.id}
              </span>
            </div>
            <div>
              <span className="text-xs text-blue-700 font-semibold block">Submitted:</span>
              <span className="text-sm font-bold text-slate-800">
                {application.dateSubmitted || application.dateApplied || '1 August 2026'}
              </span>
            </div>
          </div>

          {/* Clean Form Details List */}
          <div className="border border-slate-200 rounded-xl divide-y divide-slate-200 text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-3 p-3.5 bg-white">
              <span className="text-slate-500 font-semibold sm:col-span-1">Applicant Name:</span>
              <span className="font-bold text-slate-900 sm:col-span-2">
                {application.applicantName}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 p-3.5 bg-slate-50/50">
              <span className="text-slate-500 font-semibold sm:col-span-1">Phone Number:</span>
              <span className="font-semibold text-slate-800 sm:col-span-2">
                {application.phone}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 p-3.5 bg-white">
              <span className="text-slate-500 font-semibold sm:col-span-1">Membership Status:</span>
              <span className="font-bold text-slate-900 sm:col-span-2">
                {application.isMember === 'yes' || application.isMember === 'Yes' ? 'Yes' : 'No'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 p-3.5 bg-slate-50/50">
              <span className="text-slate-500 font-semibold sm:col-span-1">Employment Status:</span>
              <span className="font-bold text-slate-900 sm:col-span-2">
                {application.isEmployed === 'yes' || application.isEmployed === 'Yes' ? 'Yes' : 'No'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 p-3.5 bg-white">
              <span className="text-slate-500 font-semibold sm:col-span-1">Loan Type:</span>
              <span className="font-bold text-[#1a56db] sm:col-span-2">
                {application.loanType}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 p-3.5 bg-slate-50/50">
              <span className="text-slate-500 font-semibold sm:col-span-1">Amount Requested:</span>
              <span className="font-black text-slate-900 text-base sm:col-span-2">
                {formatKwacha(application.amountRequested)}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 p-3.5 bg-white">
              <span className="text-slate-500 font-semibold sm:col-span-1">Repayment Period:</span>
              <span className="font-semibold text-slate-800 sm:col-span-2">
                {application.repaymentPeriod} Months
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 p-3.5 bg-slate-50/50">
              <span className="text-slate-500 font-semibold sm:col-span-1">Date Submitted:</span>
              <span className="font-semibold text-slate-800 sm:col-span-2">
                {application.dateSubmitted || application.dateApplied || '1 August 2026'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 p-3.5 bg-white">
              <span className="text-slate-500 font-semibold sm:col-span-1">Reference Number:</span>
              <span className="font-mono font-bold text-slate-900 sm:col-span-2">
                {application.referenceNumber || application.id}
              </span>
            </div>
          </div>

        </div>

        {/* Modal Bottom Decision Actions */}
        <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold rounded-xl border border-slate-300 transition-colors cursor-pointer"
          >
            Close
          </button>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onReject(application.id)}
              className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <X className="w-4 h-4" />
              <span>✕ REJECT</span>
            </button>

            <button
              type="button"
              onClick={() => onApprove(application.id)}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>✓ APPROVE</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
