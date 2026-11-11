import React from 'react';
import { X, Clock, Layers, ArrowRight, CheckCircle2 } from 'lucide-react';

interface ITPlaceholderModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description: string;
  phase?: string;
  icon?: React.ReactNode;
}

export const ITPlaceholderModal: React.FC<ITPlaceholderModalProps> = ({
  isOpen,
  onClose,
  title,
  description,
  phase = 'Phase 2',
  icon,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Modal Box */}
      <div className="relative bg-white border border-slate-200 rounded-2xl shadow-2xl max-w-lg w-full p-6 sm:p-8 z-10 space-y-6 animate-scaleIn">
        
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-sky-50 text-sky-700 rounded-xl border border-sky-100 flex items-center justify-center">
              {icon || <Layers className="w-6 h-6" />}
            </div>
            <div>
              <span className="inline-block px-2.5 py-0.5 bg-sky-100 text-sky-800 text-[10px] font-extrabold uppercase tracking-wider rounded-full mb-1">
                {phase} Feature
              </span>
              <h3 className="text-xl font-extrabold text-slate-900 font-heading">
                {title}
              </h3>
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

        {/* Body Description */}
        <div className="space-y-4">
          <p className="text-slate-600 text-sm leading-relaxed">
            {description}
          </p>

          <div className="bg-amber-50/80 border border-amber-200/80 rounded-xl p-4 text-xs space-y-2 text-amber-900">
            <div className="flex items-center gap-2 font-bold text-amber-900">
              <Clock className="w-4 h-4 text-amber-700" />
              <span>Phase 1 Foundation Scope</span>
            </div>
            <p className="text-amber-800/90 leading-relaxed">
              In strict accordance with Phase 1 guidelines, database connections, CMS editing tools, Supabase integration, and live record management are reserved for Phase 2.
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs space-y-2">
            <span className="font-bold text-slate-900 block">Upcoming Capabilities:</span>
            <ul className="space-y-1 text-slate-600">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-sky-600 flex-shrink-0" />
                <span>Full CRUD operational interface</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-sky-600 flex-shrink-0" />
                <span>Encrypted database synchronization</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-sky-600 flex-shrink-0" />
                <span>Role-based authorization controls & audit logs</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-2"
          >
            <span>Understood — Return to Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
};
