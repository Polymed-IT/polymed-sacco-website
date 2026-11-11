import React, { useState } from 'react';
import { MobileBankingQuery } from '../../data/mockMobileQueries';
import {
  ArrowLeft,
  MessageSquare,
  CheckCircle2,
  Clock,
  User,
  Phone,
  Calendar,
  ShieldCheck,
  AlertCircle,
  X,
  Check
} from 'lucide-react';

interface ITMobileBankingQueryDetailsPageProps {
  query: MobileBankingQuery;
  onResolve: (queryId: string) => void;
  onBack: () => void;
}

export const ITMobileBankingQueryDetailsPage: React.FC<ITMobileBankingQueryDetailsPageProps> = ({
  query,
  onResolve,
  onBack,
}) => {
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const handleConfirmResolve = () => {
    onResolve(query.id);
    setShowConfirmModal(false);
    onBack(); // Return to queries list after resolution
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Header Navigation */}
      <div>
        <button
          onClick={onBack}
          className="inline-flex items-center text-sm font-semibold text-sky-700 hover:text-sky-800 transition-colors mb-3 cursor-pointer group"
        >
          <ArrowLeft className="w-4 h-4 mr-1.5 transition-transform group-hover:-translate-x-1" />
          Back to Queries
        </button>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-mono text-xs font-extrabold bg-slate-100 text-slate-800 px-3 py-1 rounded-md border border-slate-200">
                {query.referenceNumber}
              </span>
              {query.status === 'new' ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
                  New Request
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Resolved
                </span>
              )}
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mt-2">
              Query Details: {query.memberName}
            </h1>
          </div>

          <div className="text-xs text-slate-500 flex items-center gap-1.5 bg-slate-50 px-3 py-2 rounded-lg border border-slate-200/60 self-start sm:self-auto">
            <Calendar className="w-4 h-4 text-slate-400" />
            <span>Submitted: <strong className="text-slate-800">{query.createdAt}</strong></span>
          </div>
        </div>
      </div>

      {/* Member Details Card */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-3 gap-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-sky-50 text-sky-700 flex items-center justify-center font-bold">
            <User className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Member Name</span>
            <span className="text-sm font-bold text-slate-900">{query.memberName}</span>
          </div>
        </div>

        <div className="pt-3 sm:pt-0 sm:pl-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
            <Phone className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Phone Number</span>
            <span className="text-sm font-bold text-slate-900">{query.phoneNumber}</span>
          </div>
        </div>

        <div className="pt-3 sm:pt-0 sm:pl-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Current Status</span>
            <span className={`text-sm font-bold ${query.status === 'new' ? 'text-amber-600' : 'text-emerald-600'}`}>
              {query.status === 'new' ? 'New Request (Awaiting IT)' : 'Resolved'}
            </span>
          </div>
        </div>
      </div>

      {/* Conversation Thread (Review Only) */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-sky-700" />
            Member Communication Log
          </h2>
          <span className="text-xs text-slate-500 font-medium bg-slate-100 px-2.5 py-1 rounded-full">
            Read-only Review
          </span>
        </div>

        {/* Message items */}
        <div className="space-y-4 pt-2">
          {query.messages.map((msg) => (
            <div key={msg.id} className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-sky-800 bg-sky-100/80 px-2.5 py-0.5 rounded-md tracking-wider">
                  MEMBER
                </span>
                <span className="text-slate-400 flex items-center gap-1 font-medium">
                  <Clock className="w-3 h-3" />
                  {msg.time}
                </span>
              </div>
              <p className="text-sm text-slate-800 leading-relaxed font-medium">
                {msg.text}
              </p>
            </div>
          ))}
        </div>

        {/* Read-only info note */}
        <div className="mt-6 bg-sky-50/70 border border-sky-100 rounded-xl p-3.5 text-xs text-sky-800 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
          <span>
            This interface is for IT support review only. Communication with members is handled via SMS / official support desk.
          </span>
        </div>
      </div>

      {/* Action Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Query Resolution</h3>
          <p className="text-xs text-slate-500">
            {query.status === 'new'
              ? 'Mark this mobile banking query as resolved once technical assistance has been provided.'
              : 'This query has been marked as resolved.'}
          </p>
        </div>

        {query.status === 'new' ? (
          <button
            type="button"
            onClick={() => setShowConfirmModal(true)}
            className="w-full sm:w-auto px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl transition-all shadow-sm cursor-pointer flex items-center justify-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4" />
            Resolve Query
          </button>
        ) : (
          <div className="inline-flex items-center gap-2 text-emerald-700 bg-emerald-50 px-4 py-2 rounded-xl text-sm font-bold border border-emerald-200">
            <Check className="w-4 h-4 text-emerald-600" />
            Query Resolved
          </div>
        )}
      </div>

      {/* Resolution Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-100 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">
                  Resolve Mobile Banking Query?
                </h3>
              </div>
              <button
                onClick={() => setShowConfirmModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-4 space-y-2">
              <p className="text-sm text-slate-600">
                Are you sure you want to resolve query <strong className="font-mono text-slate-900">{query.referenceNumber}</strong> from <strong className="text-slate-900">{query.memberName}</strong>?
              </p>
              <p className="text-xs text-slate-500 bg-slate-50 p-2.5 rounded-lg border border-slate-200/60">
                The query will be removed from the active New Queries list and recorded in Resolved History.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="px-4 py-2 text-xs sm:text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmResolve}
                className="px-5 py-2 text-xs sm:text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors shadow-xs cursor-pointer flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                Resolve Query
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
