import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText,
  FileCheck,
  FileSpreadsheet,
  FileArchive,
  CheckCircle2,
  Search,
  Filter,
  AlertCircle,
  Download,
} from 'lucide-react';
import { PROTECTED_PUBLIC_ASSETS } from '../utils/publicAssets';
import { INITIAL_MOCK_FORM_DOCUMENTS, FormDocumentItem } from '../data/mockFormsDownloads';

interface DownloadsPageProps {
  onNavigate?: (path: string) => void;
}

const CATEGORIES = [
  'All',
  'Membership',
  'KYC',
  'Loans',
  'Mobile Banking',
  'Other',
];

export const DownloadsPage: React.FC<DownloadsPageProps> = ({ onNavigate }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [downloadFeedback, setDownloadFeedback] = useState<string | null>(null);

  const [documents] = useState<FormDocumentItem[]>(() => {
    try {
      const stored = sessionStorage.getItem('polymed_forms_downloads');
      if (stored) return JSON.parse(stored);
    } catch {}
    return INITIAL_MOCK_FORM_DOCUMENTS;
  });

  const filteredDocuments = documents.filter((doc) => {
    if (doc.status === 'Draft' || doc.status === 'Archived') return false;
    const matchesCat =
      selectedCategory === 'All' || doc.category === selectedCategory;
    const matchesSearch =
      doc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleDownload = (doc: FormDocumentItem) => {
    setDownloadFeedback(`Downloading "${doc.name}" (${doc.fileSize})...`);
    setTimeout(() => {
      setDownloadFeedback(null);
    }, 4000);
  };

  const renderFileIcon = (fileType: string) => {
    switch (fileType.toUpperCase()) {
      case 'PDF':
        return <FileText className="w-6 h-6 text-rose-500" />;
      case 'DOCX':
        return <FileCheck className="w-6 h-6 text-blue-500" />;
      case 'XLSX':
        return <FileSpreadsheet className="w-6 h-6 text-emerald-500" />;
      default:
        return <FileArchive className="w-6 h-6 text-amber-500" />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Toast Feedback for Download */}
      <AnimatePresence>
        {downloadFeedback && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 right-4 sm:right-8 z-50 bg-slate-900 text-white px-5 py-3 rounded-xl shadow-xl flex items-center gap-3 border border-emerald-500/30"
          >
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span className="text-sm font-medium">{downloadFeedback}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Header Section */}
      <section className="bg-gradient-to-b from-[#03152d] to-[#082247] text-white py-14 sm:py-20 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:16px_16px]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/20 text-sky-300 text-xs font-semibold tracking-wide border border-sky-400/30">
                <FileCheck className="w-3.5 h-3.5" />
                <span>OFFICIAL RESOURCE REPOSITORY</span>
              </div>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-black font-heading tracking-tight leading-tight">
                Forms, Policies & Resource Downloads
              </h1>
              <p className="text-slate-300 text-base sm:text-lg max-w-2xl font-light leading-relaxed">
                Access verified Polymed SACCO application kits, KYC documentation, loan agreements, and financial brochures ready for printing and digital submission.
              </p>
            </div>
            <div className="lg:col-span-4 flex justify-center lg:justify-end">
              <div className="relative p-2 bg-white/10 rounded-2xl backdrop-blur-sm border border-white/20 shadow-2xl">
                <img
                  src={PROTECTED_PUBLIC_ASSETS.DOWNLOAD_BUTTON.primaryUrl}
                  alt="Official Downloads"
                  className="w-48 sm:w-56 h-auto rounded-xl object-cover shadow-lg"
                  onError={(e) => {
                    e.currentTarget.src = PROTECTED_PUBLIC_ASSETS.DOWNLOAD_BUTTON.fallbackPublicUrl;
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filter and Search Bar Section */}
      <section className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-slate-200/80 mb-8 space-y-4">
          <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search forms, agreements, KYC..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all"
              />
            </div>
            <div className="text-xs text-slate-500 font-medium self-center sm:self-auto">
              Showing <span className="font-bold text-slate-800">{filteredDocuments.length}</span> verified documents
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
            <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5 mr-2">
              <Filter className="w-3.5 h-3.5" /> Filter by:
            </span>
            {CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#0284c7] text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Documents Grid / Empty State */}
        {filteredDocuments.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200/80 space-y-3">
            <AlertCircle className="w-10 h-10 text-slate-400 mx-auto" />
            <h3 className="text-base font-bold text-slate-800">No documents match your filter</h3>
            <p className="text-xs text-slate-500">
              Try modifying your search keywords or clear the category filter.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
              }}
              className="mt-2 px-4 py-2 bg-sky-600 text-white rounded-lg text-xs font-bold hover:bg-sky-700 cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDocuments.map((doc) => (
              <motion.div
                key={doc.id}
                layout
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl p-6 border border-slate-200/80 hover:border-sky-300 hover:shadow-xl transition-all duration-200 flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-sky-50 text-sky-700 border border-sky-100">
                      {doc.category}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-400">
                      {doc.fileSize}
                    </span>
                  </div>

                  <div className="flex items-start gap-3.5 mb-3">
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 group-hover:bg-sky-50 transition-colors shrink-0">
                      {renderFileIcon(doc.fileType)}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 group-hover:text-sky-700 transition-colors leading-snug">
                        {doc.name.replace(/_/g, ' ').replace(/\.pdf|\.docx|\.xlsx/gi, '')}
                      </h3>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Format: <span className="uppercase font-semibold text-slate-600">{doc.fileType}</span>
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-3 mb-4">
                    {doc.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  <div className="text-[11px] text-slate-400">
                    Updated: <span className="font-medium text-slate-600">{doc.dateUpdated}</span>
                  </div>
                  <button
                    onClick={() => handleDownload(doc)}
                    className="px-3.5 py-2 bg-[#0284c7] hover:bg-[#0369a1] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs group-hover:shadow-md"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Online Submissions Callout */}
        <div className="mt-12 bg-gradient-to-r from-sky-50 to-blue-50 border border-sky-200/80 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1">
            <h4 className="text-base sm:text-lg font-bold text-slate-900">
              Prefer submitting your applications online directly?
            </h4>
            <p className="text-xs sm:text-sm text-slate-600">
              Avoid paperwork and save time. Complete your membership registration or loan application in minutes digitally.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => onNavigate && onNavigate('/become-a-member')}
              className="px-4 py-2.5 bg-white hover:bg-slate-50 text-sky-700 border border-sky-300 rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-xs"
            >
              Join Online
            </button>
            <button
              onClick={() => onNavigate && onNavigate('/apply-loan')}
              className="px-4 py-2.5 bg-[#0284c7] hover:bg-[#0369a1] text-white rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-sm"
            >
              Apply Loan Online
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default DownloadsPage;
