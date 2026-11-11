import React, { useState } from 'react';
import { 
  Building2, 
  ArrowDownRight, 
  ArrowUpRight, 
  RefreshCw, 
  ShieldCheck, 
  Search, 
  CheckCircle2, 
  Clock, 
  Lock, 
  FileSpreadsheet,
  AlertTriangle
} from 'lucide-react';

interface Transaction {
  id: string;
  time: string;
  memberId: string;
  memberName: string;
  type: 'Deposit' | 'Loan Repayment' | 'Share Purchase' | 'Withdrawal';
  amount: string;
  channel: 'Over-The-Counter Teller' | 'Airtel Money' | 'TNM Mpamba' | 'EFT Bank Transfer';
  status: 'Completed' | 'Pending Reconciliation';
}

const mockTransactions: Transaction[] = [
  { id: 'TXN-90214', time: '10:48 AM', memberId: 'MB-10492', memberName: 'Chikondi Phiri', type: 'Loan Repayment', amount: 'MWK 125,000', channel: 'Airtel Money', status: 'Completed' },
  { id: 'TXN-90213', time: '10:42 AM', memberId: 'MB-08412', memberName: 'Patrick Phiri', type: 'Deposit', amount: 'MWK 300,000', channel: 'EFT Bank Transfer', status: 'Completed' },
  { id: 'TXN-90212', time: '10:30 AM', memberId: 'MB-11920', memberName: 'Evelyn Banda', type: 'Share Purchase', amount: 'MWK 50,000', channel: 'Over-The-Counter Teller', status: 'Completed' },
  { id: 'TXN-90211', time: '10:15 AM', memberId: 'MB-05210', memberName: 'Moses Chidziwisano', type: 'Withdrawal', amount: 'MWK 200,000', channel: 'Over-The-Counter Teller', status: 'Pending Reconciliation' },
  { id: 'TXN-90210', time: '09:55 AM', memberId: 'MB-09311', memberName: 'Mary Kanjaye', type: 'Loan Repayment', amount: 'MWK 85,000', channel: 'TNM Mpamba', status: 'Completed' },
];

export const OperationsDashboard: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [transactions, setTransactions] = useState<Transaction[]>(mockTransactions);
  const [notification, setNotification] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const handleReconcile = (id: string) => {
    setTransactions(prev => prev.map(t => t.id === id ? { ...t, status: 'Completed' } : t));
    showNotification(`Transaction ${id} successfully reconciled`);
  };

  const filteredTxns = transactions.filter(t => 
    t.memberName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.memberId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Top Welcome Banner */}
      <div className="bg-slate-900 text-white p-6 rounded-xl shadow-xs border border-slate-800 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sky-400 text-xs font-semibold uppercase tracking-wider mb-1">
            <Building2 className="w-4 h-4" />
            <span>Operations Department • Treasury & Counter Services</span>
          </div>
          <h2 className="text-2xl font-bold font-heading text-white">Daily Banking Operations & Reconciliations</h2>
          <p className="text-slate-400 text-sm mt-1">Manage cash deposits, loan repayments, mobile money channels, and daily vault balancing.</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold rounded-lg">
            Daily Vault Balance: MWK 48.5M
          </span>
        </div>
      </div>

      {notification && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium px-4 py-3 rounded-lg flex items-center justify-between">
          <span>{notification}</span>
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
        </div>
      )}

      {/* Operational Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">Today's Inflow</span>
            <ArrowDownRight className="w-5 h-5 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold font-heading text-slate-900 mt-2">MWK 18.4M</div>
          <div className="text-xs text-emerald-600 font-medium mt-1">Deposits & Loan repayments</div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">Today's Outflow</span>
            <ArrowUpRight className="w-5 h-5 text-indigo-600" />
          </div>
          <div className="text-2xl font-bold font-heading text-slate-900 mt-2">MWK 6.2M</div>
          <div className="text-xs text-slate-500 mt-1">Approved disbursements</div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">Mobile Gateway</span>
            <RefreshCw className="w-5 h-5 text-sky-600" />
          </div>
          <div className="text-2xl font-bold font-heading text-slate-900 mt-2">100% Synced</div>
          <div className="text-xs text-slate-500 mt-1">Airtel Money & TNM Mpamba</div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">Pending Reconciliation</span>
            <Clock className="w-5 h-5 text-amber-500" />
          </div>
          <div className="text-2xl font-bold font-heading text-slate-900 mt-2">
            {transactions.filter(t => t.status === 'Pending Reconciliation').length} <span className="text-xs font-normal text-slate-500">items</span>
          </div>
          <div className="text-xs text-amber-600 font-medium mt-1">Teller batch balancing</div>
        </div>
      </div>

      {/* Live Transaction Ledger */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-6 border-b border-slate-200 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h3 className="font-bold text-slate-900 text-base">Real-time Transaction Stream</h3>
            <button
              onClick={() => showNotification('EOD Batch Close process initiated')}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
            >
              Initiate End-of-Day (EOD) Batch
            </button>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search transaction ID, member name, or reference..."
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
                <th className="py-3 px-4">TXN ID & Time</th>
                <th className="py-3 px-4">Member Name</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Channel</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTxns.map((txn) => (
                <tr key={txn.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4">
                    <div className="font-bold text-slate-900">{txn.id}</div>
                    <div className="text-xs text-slate-500">{txn.time}</div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-bold text-slate-900">{txn.memberName}</div>
                    <div className="text-xs text-slate-500 font-mono">{txn.memberId}</div>
                  </td>
                  <td className="py-3 px-4 font-semibold text-slate-800">{txn.type}</td>
                  <td className="py-3 px-4 font-bold text-emerald-700">{txn.amount}</td>
                  <td className="py-3 px-4 text-slate-600 text-xs font-medium">{txn.channel}</td>
                  <td className="py-3 px-4">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      txn.status === 'Completed' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${txn.status === 'Completed' ? 'bg-emerald-600' : 'bg-amber-600'}`} />
                      {txn.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    {txn.status === 'Pending Reconciliation' ? (
                      <button
                        onClick={() => handleReconcile(txn.id)}
                        className="px-3 py-1.5 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
                      >
                        Reconcile
                      </button>
                    ) : (
                      <span className="text-xs text-slate-400 italic">Verified</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
