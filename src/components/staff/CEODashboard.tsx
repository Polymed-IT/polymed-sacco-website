import React, { useState } from 'react';
import { 
  Briefcase, 
  TrendingUp, 
  Building2, 
  Users, 
  Landmark, 
  CheckCircle2, 
  Clock, 
  FileText, 
  DollarSign, 
  ShieldCheck,
  BarChart3,
  Download,
  AlertCircle
} from 'lucide-react';

export const CEODashboard: React.FC = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('2026-Q3');
  const [notification, setNotification] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Top Welcome Banner */}
      <div className="bg-slate-900 text-white p-6 rounded-xl shadow-xs border border-slate-800 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sky-400 text-xs font-semibold uppercase tracking-wider mb-1">
            <Briefcase className="w-4 h-4" />
            <span>Executive Command Center • Dr. Hastings Tembo</span>
          </div>
          <h2 className="text-2xl font-bold font-heading text-white">Polymed SACCO Executive Dashboard</h2>
          <p className="text-slate-400 text-sm mt-1">High-level financial performance, liquidity monitoring, regulatory ratios, and department status.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => showNotification('Comprehensive CEO Executive Briefing PDF exported')}
            className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export Executive Briefing
          </button>
        </div>
      </div>

      {notification && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium px-4 py-3 rounded-lg flex items-center justify-between">
          <span>{notification}</span>
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
        </div>
      )}

      {/* Top Executive KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">Total Asset Base</span>
            <Landmark className="w-5 h-5 text-sky-600" />
          </div>
          <div className="text-2xl font-bold font-heading text-slate-900 mt-2">MWK 4.25 Billion</div>
          <div className="text-xs text-emerald-600 font-medium mt-1">+18.5% year-over-year growth</div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">Net Surplus (YTD)</span>
            <TrendingUp className="w-5 h-5 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold font-heading text-slate-900 mt-2">MWK 384.2 Million</div>
          <div className="text-xs text-emerald-600 font-medium mt-1">Projected Dividend: 12.5%</div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">Liquidity Ratio</span>
            <BarChart3 className="w-5 h-5 text-blue-600" />
          </div>
          <div className="text-2xl font-bold font-heading text-slate-900 mt-2">24.8%</div>
          <div className="text-xs text-emerald-600 font-medium mt-1">Exceeds RBM 15% Minimum</div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">Active Membership</span>
            <Users className="w-5 h-5 text-indigo-600" />
          </div>
          <div className="text-2xl font-bold font-heading text-slate-900 mt-2">18,420</div>
          <div className="text-xs text-slate-500 mt-1">Across 14 health sectors in Malawi</div>
        </div>
      </div>

      {/* Department Operational Health Summary */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-4">
        <h3 className="font-bold text-slate-900 text-base">Departmental Operational Overview</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-900 text-sm">Loans Department</span>
              <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-xs font-semibold rounded">Optimal</span>
            </div>
            <div className="text-xs text-slate-600 space-y-1">
              <div>Active Loan Book: <strong>MWK 1.84B</strong></div>
              <div>Non-Performing Loans: <strong>1.82%</strong></div>
              <div>Pending Approvals: <strong>3 Applications</strong></div>
            </div>
          </div>

          <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-900 text-sm">Membership Dept</span>
              <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-xs font-semibold rounded">Optimal</span>
            </div>
            <div className="text-xs text-slate-600 space-y-1">
              <div>Member Base: <strong>18,420</strong></div>
              <div>KYC Verification: <strong>97.4%</strong></div>
              <div>Monthly Onboarding: <strong>+128 Members</strong></div>
            </div>
          </div>

          <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-900 text-sm">Operations Dept</span>
              <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-xs font-semibold rounded">Optimal</span>
            </div>
            <div className="text-xs text-slate-600 space-y-1">
              <div>Daily Inflow: <strong>MWK 18.4M</strong></div>
              <div>Vault Balance: <strong>MWK 48.5M</strong></div>
              <div>Mobile Gateways: <strong>Fully Synced</strong></div>
            </div>
          </div>

          <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-900 text-sm">IT Department</span>
              <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-xs font-semibold rounded">Optimal</span>
            </div>
            <div className="text-xs text-slate-600 space-y-1">
              <div>System Uptime: <strong>99.98%</strong></div>
              <div>Active Staff Users: <strong>7 Accounts</strong></div>
              <div>Security Audits: <strong>0 Breaches</strong></div>
            </div>
          </div>
        </div>
      </div>

      {/* Strategic Board Highlights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-4">
          <h3 className="font-bold text-slate-900 text-base">RBM Regulatory Compliance Metrics</h3>
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
              <span className="text-slate-700 font-medium">Institutional Capital Ratio</span>
              <span className="font-bold text-emerald-700">14.2% (Req: {'>'}10%)</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
              <span className="text-slate-700 font-medium">Earning Assets Ratio</span>
              <span className="font-bold text-emerald-700">78.5% (Req: {'>'}70%)</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
              <span className="text-slate-700 font-medium">Provisioning for Delinquency</span>
              <span className="font-bold text-emerald-700">100% Fully Covered</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-4">
          <h3 className="font-bold text-slate-900 text-base">Key Executive Actions & Approvals</h3>
          <div className="space-y-3">
            <div className="p-3 bg-sky-50 rounded-lg border border-sky-100 flex items-center justify-between gap-3 text-xs">
              <div>
                <div className="font-bold text-slate-900">2026 AGM Financial Statement Signoff</div>
                <div className="text-slate-500">Audited by Deloitte Malawi</div>
              </div>
              <button 
                onClick={() => showNotification('AGM Signoff Recorded')}
                className="px-3 py-1.5 bg-sky-600 hover:bg-sky-700 text-white font-bold rounded-lg cursor-pointer transition-colors"
              >
                Sign Off
              </button>
            </div>

            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-between gap-3 text-xs">
              <div>
                <div className="font-bold text-slate-900">High-Value Loan Approval (#LN-2026-0886)</div>
                <div className="text-slate-500">Amount: MWK 12,000,000 (Asset Financing)</div>
              </div>
              <span className="text-slate-400 italic">Under Committee Review</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
