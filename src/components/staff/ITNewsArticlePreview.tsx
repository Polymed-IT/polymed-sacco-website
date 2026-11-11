import React from 'react';
import {
  ArrowLeft,
  Calendar,
  Eye,
  EyeOff,
  Globe,
  FileText,
  Clock,
  Tag,
  Hash,
  AlertCircle,
  ShieldAlert,
} from 'lucide-react';
import { NewsArticle } from '../../data/mockNewsArticles';

interface ITNewsArticlePreviewProps {
  article: NewsArticle;
  onBack: () => void;
}

export const ITNewsArticlePreview: React.FC<ITNewsArticlePreviewProps> = ({
  article,
  onBack,
}) => {
  const contentBody = article.content || article.summary;

  return (
    <div className="space-y-6 animate-fadeIn max-w-4xl mx-auto pb-12">
      {/* NAVIGATION BAR */}
      <div className="flex items-center justify-between gap-4 border-b border-slate-200/80 pb-4">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-sky-700 hover:text-sky-800 bg-sky-50 hover:bg-sky-100/80 px-3.5 py-2 rounded-xl border border-sky-200/80 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to News & Updates</span>
        </button>

        <div className="flex items-center gap-2 text-xs font-mono text-slate-500 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
          <Hash className="w-3.5 h-3.5 text-slate-400" />
          <span>{article.id}</span>
        </div>
      </div>

      {/* STATUS BANNER */}
      {article.status === 'draft' && (
        <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-4 sm:p-5 flex items-start gap-3.5 text-amber-900 shadow-xs">
          <div className="p-2 rounded-xl bg-amber-100 text-amber-800 shrink-0 mt-0.5">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="font-black text-xs uppercase tracking-wider bg-amber-200 text-amber-900 px-2 py-0.5 rounded-md">
                DRAFT PREVIEW
              </span>
            </div>
            <p className="text-xs sm:text-sm font-semibold text-amber-800 pt-0.5">
              This article is not currently published. It is saved in your drafts and is only visible in preview mode.
            </p>
          </div>
        </div>
      )}

      {article.status === 'unpublished' && (
        <div className="bg-slate-100 border-2 border-slate-300 rounded-2xl p-4 sm:p-5 flex items-start gap-3.5 text-slate-800 shadow-xs">
          <div className="p-2 rounded-xl bg-slate-200 text-slate-700 shrink-0 mt-0.5">
            <EyeOff className="w-5 h-5" />
          </div>
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="font-black text-xs uppercase tracking-wider bg-slate-200 text-slate-800 px-2 py-0.5 rounded-md">
                UNPUBLISHED PREVIEW
              </span>
            </div>
            <p className="text-xs sm:text-sm font-semibold text-slate-700 pt-0.5">
              This article is currently not visible on the public website.
            </p>
          </div>
        </div>
      )}

      {article.status === 'published' && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4 text-emerald-900 shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-emerald-100 text-emerald-800 shrink-0">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-xs uppercase tracking-wider text-emerald-800">
                  Published Article Preview
                </span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              </div>
              <p className="text-xs text-emerald-700 font-medium">
                Visible on public News page • Published {article.publishedAt || article.date}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ARTICLE CARD PREVIEW READER */}
      <article className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-xs">
        {/* FEATURED IMAGE */}
        {article.featuredImage && (
          <div className="relative w-full max-h-96 overflow-hidden bg-slate-900 border-b border-slate-100 flex items-center justify-center">
            <img
              src={article.featuredImage}
              alt={article.title}
              className="w-full h-auto max-h-96 object-cover"
              onError={(e) => {
                (e.target as HTMLElement).style.display = 'none';
              }}
            />
          </div>
        )}

        {/* CONTENT CONTAINER */}
        <div className="p-6 sm:p-10 space-y-6">
          {/* CATEGORY & METADATA BAR */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-sky-100 text-sky-800 border border-sky-200">
                <Tag className="w-3.5 h-3.5 text-sky-600" />
                <span>{article.category}</span>
              </span>

              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-bold border capitalize ${
                  article.status === 'published'
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : article.status === 'draft'
                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                    : 'bg-slate-100 text-slate-700 border-slate-200'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    article.status === 'published'
                      ? 'bg-emerald-500'
                      : article.status === 'draft'
                      ? 'bg-amber-500'
                      : 'bg-slate-400'
                  }`}
                />
                <span>{article.status}</span>
              </span>
            </div>

            {/* DATES */}
            <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-500">
              <div className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>Date: <strong className="text-slate-800 font-semibold">{article.date}</strong></span>
              </div>

              {article.lastUpdated && (
                <div className="flex items-center gap-1 text-sky-700 font-semibold bg-sky-50 px-2.5 py-1 rounded-md border border-sky-100">
                  <Clock className="w-3.5 h-3.5 text-sky-600" />
                  <span>{article.lastUpdated}</span>
                </div>
              )}
            </div>
          </div>

          {/* ARTICLE TITLE */}
          <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight leading-tight font-heading">
            {article.title}
          </h1>

          {/* ARTICLE BODY */}
          <div className="prose prose-slate max-w-none text-slate-700 text-sm sm:text-base leading-relaxed space-y-4 pt-2">
            {contentBody.split('\n\n').map((paragraph, idx) => (
              <p key={idx} className="whitespace-pre-wrap">
                {paragraph}
              </p>
            ))}
          </div>
        </div>

        {/* FOOTER */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span>Polymed SACCO News Management System</span>
          <button
            onClick={onBack}
            className="text-sky-700 hover:text-sky-800 font-bold hover:underline cursor-pointer"
          >
            ← Back to News & Updates
          </button>
        </div>
      </article>
    </div>
  );
};
