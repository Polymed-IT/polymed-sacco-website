import React, { useState } from 'react';
import { X, MessageSquare, Search, Filter, CheckCircle2, AlertCircle, ArrowRight, Clock, ShieldAlert } from 'lucide-react';

interface ITMobileBankingQueriesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface MockQuery {
  id: string;
  memberId: string;
  memberName: string;
  phone: string;
  issue: string;
  timestamp: string;
  status: 'Pending IT Action' | 'In Review' | 'Resolved Mock';
  priority: 'High' | 'Normal' | 'Urgent';
}

const INITIAL_MOCK_QUERIES: MockQuery[] = [
  {
    id: 'MBQ-101',
    memberId: 'MB-89201',
    memberName: 'Grace Mwanza',
    phone: '+265 999 123 456',
    issue: 'Mobile App PIN Reset request — Member locked out after 3 incorrect attempts.',
    timestamp: '10 mins ago',
    status: 'Pending IT Action',
    priority: 'Urgent',
  },
  {
    id: 'MBQ-102',
    memberId: 'MB-77402',
    memberName: 'Patrick Kamanga',
    phone: '+265 888 234 567',
    issue: 'Device Binding Error — Changed mobile handset and cannot authorize new device.',
    timestamp: '25 mins ago',
    status: 'Pending IT Action',
    priority: 'High',
  },
  {
    id: 'MBQ-103',
    memberId: 'MB-66310',
    memberName: 'Eunice Kanyama',
    phone: '+265 991 345 678',
    issue: 'OTP SMS Delivery Delay — Member not receiving SMS OTP for loan confirmation.',
    timestamp: '42 mins ago',
    status: 'Pending IT Action',
    priority: 'Urgent',
  },
  {
    id: 'MBQ-104',
    memberId: 'MB-91204',
    memberName: 'Bright Mulenga',
    phone: '+265 884 456 789',
    issue: 'Account Link Sync — Savings sub-account not reflecting in mobile dashboard.',
    timestamp: '1 hour ago',
    status: 'Pending IT Action',
    priority: 'Normal',
  },
  {
    id: 'MBQ-105',
    memberId: 'MB-54109',
    memberName: 'Tamanda Banda',
    phone: '+265 995 567 890',
    issue: 'Biometric FaceID Login Fail — Prompting for manual credentials repeatedly.',
    timestamp: '2 hours ago',
    status: 'Pending IT Action',
    priority: 'Normal',
  },
  {
    id: 'MBQ-106',
    memberId: 'MB-43201',
    memberName: 'Johnston Tembo',
    phone: '+265 881 678 901',
    issue: 'Airtime Purchase Pending — Debit applied but transaction status unconfirmed.',
    timestamp: '3 hours ago',
    status: 'Pending IT Action',
    priority: 'High',
  },
  {
    id: 'MBQ-107',
    memberId: 'MB-32190',
    memberName: 'Chikumbutso Phiri',
    phone: '+265 993 789 012',
    issue: 'Mobile Banking Portal Registration — KYC verification pending IT approval.',
    timestamp: '4 hours ago',
    status: 'Pending IT Action',
    priority: 'Normal',
  },
  {
    id: 'MBQ-108',
    memberId: 'MB-21045',
    memberName: 'Miriam Nyirenda',
    phone: '+265 887 890 123',
    issue: 'Mini-statement Download Error — PDF generation failing on iOS v17.4.',
    timestamp: '5 hours ago',
    status: 'Pending IT Action',
    priority: 'Normal',
  },
];

export const ITMobileBankingQueriesModal: React.FC<ITMobileBankingQueriesModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [queries, setQueries] = useState<MockQuery[]>(INITIAL_MOCK_QUERIES);
  const [searchTerm, setSearchTerm] = useState('');
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleResolveMock = (id: string, name: string) => {
    setQueries(prev => prev.map(q => q.id === id ? { ...q, status: 'Resolved Mock' } : q));
    setActionNotice(`Query ${id} for ${name} marked as resolved (Phase 1 Mock State).`);
    setTimeout(() => setActionNotice(null), 3500);
  };

  const filteredQueries = queries.filter(q =>
    q.memberName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    q.memberId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    q.issue.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const pendingCount = queries.filter(q => q.status === 'Pending IT Action').length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Modal Content */}
      <div className="relative bg-white border border-slate-200 rounded-2xl shadow-2xl max-w-4xl w-full p-5 sm:p-8 z-10 space-y-6 max-h-[90vh] flex flex-col my-auto animate-scaleIn">
        
        {/* Top Header */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200/80">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-sky-100 text-sky-800 rounded-xl flex items-center justify-center font-bold text-xl">
              💬
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 font-heading">
                  Mobile Banking IT Queries
                </h2>
                <span className="px-2.5 py-0.5 bg-rose-100 text-rose-800 text-xs font-extrabold rounded-full">
                  {pendingCount} Pending
                </span>
              </div>
              <p className="text-slate-500 text-xs sm:text-sm mt-0.5">
                Member technical support queue requiring IT Super Admin intervention.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Notice */}
        {actionNotice && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-medium p-3 rounded-xl flex items-center justify-between">
            <span>{actionNotice}</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
        )}

        {/* Search & Filter Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by member name, ID, or issue..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white transition-all"
            />
          </div>
          <div className="text-xs text-slate-500 font-medium self-center">
            Showing {filteredQueries.length} of {queries.length} queries
          </div>
        </div>

        {/* Queries Queue List */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-1">
          {filteredQueries.map((q) => (
            <div
              key={q.id}
              className={`p-4 rounded-xl border transition-all ${
                q.status === 'Resolved Mock'
                  ? 'bg-slate-50 border-slate-200 opacity-60'
                  : 'bg-white border-slate-200 hover:border-sky-300 shadow-2xs'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-2.5 mb-2.5">
                <div className="flex items-center gap-2.5">
                  <span className="font-extrabold text-xs text-slate-900 font-mono bg-slate-100 px-2 py-0.5 rounded">
                    {q.id}
                  </span>
                  <span className="font-bold text-sm text-slate-900">
                    {q.memberName}
                  </span>
                  <span className="text-xs text-slate-500 font-mono">
                    ({q.memberId})
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                    q.priority === 'Urgent'
                      ? 'bg-rose-100 text-rose-800'
                      : q.priority === 'High'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-slate-100 text-slate-700'
                  }`}>
                    {q.priority}
                  </span>
                  <span className="text-[11px] text-slate-400 font-mono flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {q.timestamp}
                  </span>
                </div>
              </div>

              <div className="text-xs text-slate-700 leading-relaxed font-medium mb-3">
                {q.issue}
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <span className="text-slate-500 font-mono">
                  Phone: {q.phone}
                </span>

                {q.status === 'Resolved Mock' ? (
                  <span className="text-emerald-700 font-bold flex items-center gap-1 text-xs">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    Resolved (Mock)
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleResolveMock(q.id, q.memberName)}
                    className="px-3 py-1.5 bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs rounded-lg shadow-2xs transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <span>Mark Resolved</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-slate-200/80 flex items-center justify-between text-xs text-slate-500">
          <span className="italic">
            Phase 1 Mock Support Queue — Real backend connectivity planned for Phase 2.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-lg transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
