import React, { useState } from 'react';
import { 
  FileText, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  TrendingUp, 
  Search, 
  Filter, 
  DollarSign, 
  AlertCircle,
  Eye,
  Send,
  UserCheck
} from 'lucide-react';

interface LoanApplication {
  id: string;
  applicantName: string;
  memberId: string;
  loanType: string;
  amount: string;
  period: string;
  appliedDate: string;
  status: 'Pending Review' | 'Credit Check' | 'Approved' | 'Rejected';
  riskRating: 'Low Risk' | 'Medium Risk' | 'High Risk';
}

const mockLoans: LoanApplication[] = [
  { id: 'LN-2026-0891', applicantName: 'Grace Kamwendo', memberId: 'MB-10294', loanType: 'Emergency Loan', amount: 'MWK 750,000', period: '12 Months', appliedDate: 'Today, 09:15 AM', status: 'Pending Review', riskRating: 'Low Risk' },
  { id: 'LN-2026-0890', applicantName: 'Patrick Phiri', memberId: 'MB-08412', loanType: 'Development Loan', amount: 'MWK 4,500,000', period: '36 Months', appliedDate: 'Yesterday', status: 'Credit Check', riskRating: 'Low Risk' },
  { id: 'LN-2026-0889', applicantName: 'Evelyn Banda', memberId: 'MB-11920', loanType: 'Education / School Fees Loan', amount: 'MWK 1,200,000', period: '18 Months', appliedDate: '10 Aug 2026', status: 'Pending Review', riskRating: 'Medium Risk' },
  { id: 'LN-2026-0888', applicantName: 'Moses Chidziwisano', memberId: 'MB-05210', loanType: 'Asset Financing', amount: 'MWK 8,000,000', period: '48 Months', appliedDate: '09 Aug 2026', status: 'Approved', riskRating: 'Low Risk' },
  { id: 'LN-2026-0887', applicantName: 'Mary Kanjaye', memberId: 'MB-09311', loanType: 'Emergency Loan', amount: 'MWK 300,000', period: '6 Months', appliedDate: '08 Aug 2026', status: 'Approved', riskRating: 'Low Risk' },
  { id: 'LN-2026-0886', applicantName: 'Innocent Mhone', memberId: 'MB-12004', loanType: 'Development Loan', amount: 'MWK 12,000,000', period: '60 Months', appliedDate: '07 Aug 2026', status: 'Rejected', riskRating: 'High Risk' },
];

export const LoansDashboard: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [loans, setLoans] = useState<LoanApplication[]>(mockLoans);
  const [selectedLoan, setSelectedLoan] = useState<LoanApplication | null>(null);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);

  const showFeedback = (msg: string) => {
    setActionFeedback(msg);
    setTimeout(() => setActionFeedback(null), 3000);
  };

  const handleUpdateStatus = (id: string, newStatus: 'Approved' | 'Rejected') => {
    setLoans(prev => prev.map(l => l.id === id ? { ...l, status: newStatus } : l));
    showFeedback(`Loan ${id} marked as ${newStatus}`);
    setSelectedLoan(null);
  };

  const filteredLoans = loans.filter(l => {
    const matchesSearch = l.applicantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          l.memberId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          l.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || l.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Top Welcome Banner */}
      <div className="bg-slate-900 text-white p-6 rounded-xl shadow-xs border border-slate-800 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sky-400 text-xs font-semibold uppercase tracking-wider mb-1">
            <FileText className="w-4 h-4" />
            <span>Loans Department • Credit Appraisal Portal</span>
          </div>
          <h2 className="text-2xl font-bold font-heading text-white">Loan Portfolio & Underwriting Workbench</h2>
          <p className="text-slate-400 text-sm mt-1">Review member loan requests, calculate debt-to-income ratios, and process disbursement approvals.</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-500/10 border border-blue-500/30 text-blue-300 text-xs font-semibold rounded-lg">
            Disbursement Target: 94.2% Met
          </span>
        </div>
      </div>

      {actionFeedback && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium px-4 py-3 rounded-lg flex items-center justify-between">
          <span>{actionFeedback}</span>
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
        </div>
      )}

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">Pending Approvals</span>
            <Clock className="w-5 h-5 text-amber-500" />
          </div>
          <div className="text-2xl font-bold font-heading text-slate-900 mt-2">
            {loans.filter(l => l.status === 'Pending Review' || l.status === 'Credit Check').length} <span className="text-xs font-normal text-slate-500">applications</span>
          </div>
          <div className="text-xs text-amber-600 font-medium mt-1">Requires loan officer action</div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">Approved This Month</span>
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold font-heading text-slate-900 mt-2">MWK 142.8M</div>
          <div className="text-xs text-emerald-600 font-medium mt-1">+14.2% vs last month</div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">Active Loan Book</span>
            <DollarSign className="w-5 h-5 text-sky-600" />
          </div>
          <div className="text-2xl font-bold font-heading text-slate-900 mt-2">MWK 1.84 Billion</div>
          <div className="text-xs text-slate-500 mt-1">Total performing loans</div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">PAR ({'>'}30 Days)</span>
            <AlertCircle className="w-5 h-5 text-indigo-600" />
          </div>
          <div className="text-2xl font-bold font-heading text-slate-900 mt-2">1.82%</div>
          <div className="text-xs text-emerald-600 font-medium mt-1">Well below 5% threshold</div>
        </div>
      </div>

      {/* Main Loan Application Table Card */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-6 border-b border-slate-200 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h3 className="font-bold text-slate-900 text-base">Member Loan Applications</h3>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-500">Filter Status:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-medium focus:outline-none focus:ring-2 focus:ring-sky-500"
              >
                <option value="All">All Statuses</option>
                <option value="Pending Review">Pending Review</option>
                <option value="Credit Check">Credit Check</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by loan reference ID, member name, or member number..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                <th className="py-3 px-4">Ref ID & Member</th>
                <th className="py-3 px-4">Loan Type</th>
                <th className="py-3 px-4">Principal & Tenure</th>
                <th className="py-3 px-4">Risk Rating</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLoans.map((loan) => (
                <tr key={loan.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4">
                    <div className="font-bold text-slate-900">{loan.applicantName}</div>
                    <div className="text-xs text-slate-500 font-mono">{loan.id} • {loan.memberId}</div>
                  </td>
                  <td className="py-3 px-4 font-medium text-slate-800">{loan.loanType}</td>
                  <td className="py-3 px-4">
                    <div className="font-bold text-slate-900">{loan.amount}</div>
                    <div className="text-xs text-slate-500">{loan.period}</div>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`inline-block px-2 py-0.5 text-xs font-semibold rounded ${
                      loan.riskRating === 'Low Risk' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                      loan.riskRating === 'Medium Risk' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                      'bg-rose-50 text-rose-700 border border-rose-200'
                    }`}>
                      {loan.riskRating}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      loan.status === 'Approved' ? 'bg-emerald-100 text-emerald-800' :
                      loan.status === 'Rejected' ? 'bg-rose-100 text-rose-800' :
                      'bg-amber-100 text-amber-800'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        loan.status === 'Approved' ? 'bg-emerald-600' :
                        loan.status === 'Rejected' ? 'bg-rose-600' : 'bg-amber-600'
                      }`} />
                      {loan.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => setSelectedLoan(loan)}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Review Application
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Application Detail Modal */}
      {selectedLoan && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-xl space-y-5 border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="font-bold text-slate-900 text-lg">Loan Review: {selectedLoan.id}</h3>
                <p className="text-xs text-slate-500">Applicant: {selectedLoan.applicantName} ({selectedLoan.memberId})</p>
              </div>
              <button 
                onClick={() => setSelectedLoan(null)}
                className="text-slate-400 hover:text-slate-600 text-xl font-bold cursor-pointer"
              >
                ×
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-2 p-3 bg-slate-50 rounded-lg border border-slate-100">
                <div>
                  <span className="text-xs text-slate-500 block">Facility Type</span>
                  <span className="font-semibold text-slate-800">{selectedLoan.loanType}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Requested Amount</span>
                  <span className="font-bold text-sky-700">{selectedLoan.amount}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Repayment Period</span>
                  <span className="font-semibold text-slate-800">{selectedLoan.period}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">System Risk Assessment</span>
                  <span className="font-semibold text-emerald-700">{selectedLoan.riskRating}</span>
                </div>
              </div>

              <div className="p-3 bg-blue-50/50 rounded-lg border border-blue-100 text-xs text-slate-700 space-y-1">
                <div className="font-semibold text-blue-900">Pre-Underwriting Automated Checks:</div>
                <div>• Member Share Capital Qualification: <strong className="text-emerald-700">Passed</strong></div>
                <div>• Employer Payroll Deductibility (Affordability): <strong className="text-emerald-700">Passed (34% DTI)</strong></div>
                <div>• Guarantor Authorization: <strong className="text-emerald-700">2 Guarantors Signed</strong></div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => handleUpdateStatus(selectedLoan.id, 'Rejected')}
                className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold rounded-lg cursor-pointer transition-colors"
              >
                Decline Application
              </button>
              <button
                onClick={() => handleUpdateStatus(selectedLoan.id, 'Approved')}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg cursor-pointer transition-colors"
              >
                Approve & Forward to Operations
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
