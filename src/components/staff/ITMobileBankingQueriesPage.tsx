import React, { useState } from 'react';
import { MobileBankingQuery, sortQueriesByNewestFirst } from '../../data/mockMobileQueries';
import {
  ArrowLeft,
  MessageSquare,
  CheckCircle2,
  Clock,
  User,
  Phone,
  ChevronRight,
  Search,
  Filter,
  Check
} from 'lucide-react';

interface ITMobileBankingQueriesPageProps {
  queries: MobileBankingQuery[];
  onSelectQuery: (queryId: string) => void;
  onNavigate: (path: string) => void;
}

export const ITMobileBankingQueriesPage: React.FC<ITMobileBankingQueriesPageProps> = ({
  queries,
  onSelectQuery,
  onNavigate,
}) => {
  const [activeTab, setActiveTab] = useState<'new' | 'resolved'>('new');
  const [searchQuery, setSearchQuery] = useState('');

  const sortedQueries = sortQueriesByNewestFirst(queries);
  const activeQueries = sortedQueries.filter((q) => q.status === 'new');
  const resolvedQueries = sortedQueries.filter((q) => q.status === 'resolved');

  const displayedQueries = (activeTab === 'new' ? activeQueries : resolvedQueries).filter((q) => {
    if (!searchQuery.trim()) return true;
    const term = searchQuery.toLowerCase();
    return (
      q.referenceNumber.toLowerCase().includes(term) ||
      q.memberName.toLowerCase().includes(term) ||
      q.phoneNumber.toLowerCase().includes(term) ||
      q.message.toLowerCase().includes(term)
    );
  });

  return (
    <div className="space-y-6">
      {/* Top Header Navigation & Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <button
            onClick={() => onNavigate('/staff/it')}
            className="inline-flex items-center text-sm font-semibold text-sky-700 hover:text-sky-800 transition-colors mb-2 cursor-pointer group"
          >
            <ArrowLeft className="w-4 h-4 mr-1.5 transition-transform group-hover:-translate-x-1" />
            Back to IT Dashboard
          </button>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight flex items-center gap-2.5">
            <MessageSquare className="w-7 h-7 text-sky-700" />
            Mobile Banking Queries
          </h1>
          <p className="text-slate-600 mt-1 text-sm sm:text-base">
            Review and resolve member mobile banking enquiries.
          </p>
        </div>

        {/* Tab Selection Pill */}
        <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/80 self-start sm:self-auto">
          <button
            onClick={() => setActiveTab('new')}
            className={`px-4 py-2 text-xs sm:text-sm font-bold rounded-lg transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'new'
                ? 'bg-white text-slate-900 shadow-xs border border-slate-200/60'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Clock className="w-4 h-4 text-amber-500" />
            <span>Active Queries</span>
            <span
              className={`px-2 py-0.5 text-xs font-bold rounded-full ${
                activeTab === 'new' ? 'bg-sky-100 text-sky-800' : 'bg-slate-200 text-slate-700'
              }`}
            >
              {activeQueries.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('resolved')}
            className={`px-4 py-2 text-xs sm:text-sm font-bold rounded-lg transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'resolved'
                ? 'bg-white text-slate-900 shadow-xs border border-slate-200/60'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Resolved History</span>
            <span
              className={`px-2 py-0.5 text-xs font-bold rounded-full ${
                activeTab === 'resolved' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'
              }`}
            >
              {resolvedQueries.length}
            </span>
          </button>
        </div>
      </div>

      {/* Search & Stats Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3 sm:p-4 rounded-xl border border-slate-200/80 shadow-xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by name, reference, phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-600 focus:border-sky-600 text-slate-800 placeholder-slate-400 transition-all"
          />
        </div>

        <div className="text-xs sm:text-sm font-medium text-slate-500 w-full sm:w-auto text-right">
          Showing <span className="font-bold text-slate-900">{displayedQueries.length}</span> {activeTab === 'new' ? 'new' : 'resolved'} {displayedQueries.length === 1 ? 'query' : 'queries'}
        </div>
      </div>

      {/* Query Cards List */}
      {displayedQueries.length === 0 ? (
        <div className="bg-white rounded-xl border border-dashed border-slate-300 p-12 text-center">
          <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-3">
            {activeTab === 'new' ? (
              <Check className="w-6 h-6 text-emerald-600" />
            ) : (
              <MessageSquare className="w-6 h-6 text-slate-400" />
            )}
          </div>
          <h3 className="text-lg font-bold text-slate-900">
            {activeTab === 'new' ? 'No New Queries' : 'No Resolved Queries'}
          </h3>
          <p className="text-sm text-slate-500 max-w-sm mx-auto mt-1">
            {activeTab === 'new'
              ? 'Members currently have no unresolved mobile banking queries.'
              : 'Resolved queries will appear here after IT review and confirmation.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5">
          {displayedQueries.map((query) => (
            <div
              key={query.id}
              onClick={() => onSelectQuery(query.referenceNumber)}
              className="bg-white rounded-xl border border-slate-200/90 shadow-2xs hover:shadow-md hover:border-sky-300 transition-all p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer group"
            >
              <div className="space-y-2 flex-1">
                {/* Reference, Status & Timestamp header */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono text-xs font-bold bg-slate-100 text-slate-800 px-2.5 py-1 rounded-md border border-slate-200/60">
                    {query.referenceNumber}
                  </span>

                  {query.status === 'new' ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200/80">
                      <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
                      New Request
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/80">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Resolved
                    </span>
                  )}

                  <span className="text-xs text-slate-400 ml-auto md:ml-0 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    {query.createdAt}
                  </span>
                </div>

                {/* Member Info & Message Preview */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-x-4 gap-y-1 text-sm font-semibold text-slate-900">
                  <span className="flex items-center gap-1.5 text-slate-900 font-bold">
                    <User className="w-4 h-4 text-sky-700" />
                    {query.memberName}
                  </span>
                  <span className="flex items-center gap-1.5 text-slate-600 font-normal text-xs sm:text-sm">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    {query.phoneNumber}
                  </span>
                </div>

                <p className="text-sm text-slate-600 italic line-clamp-2 bg-slate-50/70 p-2.5 rounded-lg border border-slate-100">
                  "{query.message}"
                </p>
              </div>

              {/* Action Button */}
              <div className="flex items-center justify-end md:justify-center border-t md:border-t-0 border-slate-100 pt-3 md:pt-0">
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-bold text-sky-800 bg-sky-50 group-hover:bg-sky-700 group-hover:text-white rounded-lg transition-colors border border-sky-200/80 group-hover:border-sky-700"
                >
                  <span>View Details</span>
                  <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
