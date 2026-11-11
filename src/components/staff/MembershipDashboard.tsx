import React, { useState } from 'react';
import { 
  Users, 
  UserCheck, 
  UserPlus, 
  Search, 
  Filter, 
  CheckCircle2, 
  Clock, 
  ShieldAlert,
  Download,
  CreditCard,
  Building,
  Eye,
  FileCheck
} from 'lucide-react';

interface MemberRecord {
  id: string;
  fullName: string;
  employer: string;
  nationalId: string;
  accountType: 'Ordinary Member' | 'Youth Savings';
  joinedDate: string;
  kycStatus: 'Verified' | 'Pending Verification' | 'Requires Update';
  shareBalance: string;
  savingsBalance: string;
}

const mockMembers: MemberRecord[] = [
  { id: 'MB-10492', fullName: 'Chikondi Phiri', employer: 'Ministry of Health - QECH Blantyre', nationalId: '2K8X192A', accountType: 'Ordinary Member', joinedDate: '12 Jan 2021', kycStatus: 'Verified', shareBalance: 'MWK 450,000', savingsBalance: 'MWK 2,850,000' },
  { id: 'MB-10493', fullName: 'Bridget Banda', employer: 'College of Medicine / MUBAS', nationalId: '8J92K110', accountType: 'Ordinary Member', joinedDate: '15 Mar 2022', kycStatus: 'Verified', shareBalance: 'MWK 620,000', savingsBalance: 'MWK 4,100,000' },
  { id: 'MB-10494', fullName: 'Tiwonge Nyirenda', employer: 'Kamuzu Central Hospital', nationalId: '1L28901X', accountType: 'Ordinary Member', joinedDate: '01 Feb 2024', kycStatus: 'Pending Verification', shareBalance: 'MWK 100,000', savingsBalance: 'MWK 350,000' },
  { id: 'MB-10495', fullName: 'Blessings Mwale', employer: 'Self-Employed (SME)', nationalId: '9M81203A', accountType: 'Youth Savings', joinedDate: '10 May 2025', kycStatus: 'Verified', shareBalance: 'MWK 250,000', savingsBalance: 'MWK 1,120,000' },
  { id: 'MB-10496', fullName: 'Sosten Tembo', employer: 'Zomba Central Hospital', nationalId: '4F91823C', accountType: 'Ordinary Member', joinedDate: '18 Jul 2026', kycStatus: 'Requires Update', shareBalance: 'MWK 150,000', savingsBalance: 'MWK 500,000' },
];

export const MembershipDashboard: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [kycFilter, setKycFilter] = useState('All');
  const [members, setMembers] = useState<MemberRecord[]>(mockMembers);
  const [selectedMember, setSelectedMember] = useState<MemberRecord | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const handleApproveKYC = (id: string) => {
    setMembers(prev => prev.map(m => m.id === id ? { ...m, kycStatus: 'Verified' } : m));
    showNotification(`KYC Documents verified for Member ID ${id}`);
    setSelectedMember(null);
  };

  const filteredMembers = members.filter(m => {
    const matchesSearch = m.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          m.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          m.employer.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesKyc = kycFilter === 'All' || m.kycStatus === kycFilter;
    return matchesSearch && matchesKyc;
  });

  return (
    <div className="space-y-6">
      {/* Top Welcome Banner */}
      <div className="bg-slate-900 text-white p-6 rounded-xl shadow-xs border border-slate-800 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sky-400 text-xs font-semibold uppercase tracking-wider mb-1">
            <Users className="w-4 h-4" />
            <span>Membership Department • Registry & Onboarding</span>
          </div>
          <h2 className="text-2xl font-bold font-heading text-white">Member Records & KYC Compliance Portal</h2>
          <p className="text-slate-400 text-sm mt-1">Manage SACCO membership applications, share capital contributions, and official KYC verification.</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold rounded-lg">
            Active Registry: 18,420 Members
          </span>
        </div>
      </div>

      {notification && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium px-4 py-3 rounded-lg flex items-center justify-between">
          <span>{notification}</span>
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
        </div>
      )}

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">Total Registered Members</span>
            <Users className="w-5 h-5 text-sky-600" />
          </div>
          <div className="text-2xl font-bold font-heading text-slate-900 mt-2">18,420</div>
          <div className="text-xs text-emerald-600 font-medium mt-1">+128 new members this month</div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">Pending KYC Review</span>
            <Clock className="w-5 h-5 text-amber-500" />
          </div>
          <div className="text-2xl font-bold font-heading text-slate-900 mt-2">
            {members.filter(m => m.kycStatus === 'Pending Verification').length} <span className="text-xs font-normal text-slate-500">applications</span>
          </div>
          <div className="text-xs text-amber-600 font-medium mt-1">Pending physical ID check</div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">Total Share Capital</span>
            <CreditCard className="w-5 h-5 text-blue-600" />
          </div>
          <div className="text-2xl font-bold font-heading text-slate-900 mt-2">MWK 890 Million</div>
          <div className="text-xs text-slate-500 mt-1">Member non-withdrawable shares</div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">KYC Verification Rate</span>
            <FileCheck className="w-5 h-5 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold font-heading text-slate-900 mt-2">97.4%</div>
          <div className="text-xs text-emerald-600 font-medium mt-1">Fully RBM Compliant</div>
        </div>
      </div>

      {/* Member Directory Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-6 border-b border-slate-200 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h3 className="font-bold text-slate-900 text-base">SACCO Member Directory</h3>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-500">KYC Status:</span>
              <select
                value={kycFilter}
                onChange={(e) => setKycFilter(e.target.value)}
                className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-medium focus:outline-none focus:ring-2 focus:ring-sky-500"
              >
                <option value="All">All Statuses</option>
                <option value="Verified">Verified</option>
                <option value="Pending Verification">Pending Verification</option>
                <option value="Requires Update">Requires Update</option>
              </select>
            </div>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search member by full name, member number, or employer..."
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
                <th className="py-3 px-4">Member ID & Name</th>
                <th className="py-3 px-4">Employer / Station</th>
                <th className="py-3 px-4">Share Capital</th>
                <th className="py-3 px-4">Savings Balance</th>
                <th className="py-3 px-4">KYC Compliance</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredMembers.map((member) => (
                <tr key={member.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4">
                    <div className="font-bold text-slate-900">{member.fullName}</div>
                    <div className="text-xs text-slate-500 font-mono">{member.id} • NID: {member.nationalId}</div>
                  </td>
                  <td className="py-3 px-4 text-slate-700 font-medium text-xs">{member.employer}</td>
                  <td className="py-3 px-4 font-bold text-slate-900">{member.shareBalance}</td>
                  <td className="py-3 px-4 font-bold text-emerald-700">{member.savingsBalance}</td>
                  <td className="py-3 px-4">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      member.kycStatus === 'Verified' ? 'bg-emerald-100 text-emerald-800' :
                      member.kycStatus === 'Pending Verification' ? 'bg-amber-100 text-amber-800' :
                      'bg-rose-100 text-rose-800'
                    }`}>
                      {member.kycStatus}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => setSelectedMember(member)}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      View Profile
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Member Details Modal */}
      {selectedMember && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-xl space-y-5 border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="font-bold text-slate-900 text-lg">{selectedMember.fullName}</h3>
                <p className="text-xs text-slate-500">Member Number: {selectedMember.id}</p>
              </div>
              <button 
                onClick={() => setSelectedMember(null)}
                className="text-slate-400 hover:text-slate-600 text-xl font-bold cursor-pointer"
              >
                ×
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-lg border border-slate-100">
                <div>
                  <span className="text-xs text-slate-500 block">National ID</span>
                  <span className="font-semibold text-slate-800 font-mono">{selectedMember.nationalId}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Employer</span>
                  <span className="font-semibold text-slate-800">{selectedMember.employer}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Account Category</span>
                  <span className="font-semibold text-slate-800">{selectedMember.accountType}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Member Since</span>
                  <span className="font-semibold text-slate-800">{selectedMember.joinedDate}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 p-3 bg-sky-50/60 rounded-lg border border-sky-100">
                <div>
                  <span className="text-xs text-slate-500 block">Share Capital</span>
                  <span className="font-bold text-slate-900 text-base">{selectedMember.shareBalance}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Total Savings Balance</span>
                  <span className="font-bold text-emerald-700 text-base">{selectedMember.savingsBalance}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
              {selectedMember.kycStatus === 'Pending Verification' && (
                <button
                  onClick={() => handleApproveKYC(selectedMember.id)}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg cursor-pointer transition-colors"
                >
                  Verify KYC Documents
                </button>
              )}
              <button
                onClick={() => {
                  showNotification(`Member statement for ${selectedMember.id} generated`);
                  setSelectedMember(null);
                }}
                className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-lg cursor-pointer transition-colors"
              >
                Print Account Statement
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
