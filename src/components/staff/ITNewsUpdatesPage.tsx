import React, { useState } from 'react';
import {
  ArrowLeft,
  Plus,
  Edit3,
  Calendar,
  Newspaper,
  Search,
  Trash2,
  AlertTriangle,
  CheckSquare,
  Square,
  X,
  ShieldAlert,
  Globe,
  EyeOff,
  Eye,
} from 'lucide-react';
import { INITIAL_MOCK_NEWS_ARTICLES, NewsArticle } from '../../data/mockNewsArticles';
import { ITPlaceholderModal } from './ITPlaceholderModal';
import { ITCreateNewsArticleForm } from './ITCreateNewsArticleForm';
import { ITEditNewsArticleForm } from './ITEditNewsArticleForm';
import { ITNewsArticlePreview } from './ITNewsArticlePreview';

interface ITNewsUpdatesPageProps {
  onNavigate: (path: string) => void;
}

type DeleteModalType =
  | { type: 'single'; article: NewsArticle }
  | { type: 'multiple'; count: number }
  | { type: 'all_previous'; count: number }
  | null;

type PublishModalType =
  | { type: 'publish'; article: NewsArticle }
  | { type: 'unpublish'; article: NewsArticle }
  | null;

export const ITNewsUpdatesPage: React.FC<ITNewsUpdatesPageProps> = ({ onNavigate }) => {
  const [articles, setArticles] = useState<NewsArticle[]>(() => {
    try {
      const saved = sessionStorage.getItem('polymed_news_articles');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_MOCK_NEWS_ARTICLES;
  });

  const [activeTab, setActiveTab] = useState<'published' | 'draft' | 'unpublished'>('published');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isCreatingArticle, setIsCreatingArticle] = useState(false);
  const [editingArticle, setEditingArticle] = useState<NewsArticle | null>(null);
  const [previewArticle, setPreviewArticle] = useState<NewsArticle | null>(null);

  // Selected article IDs for batch deletion
  const [selectedArticleIds, setSelectedArticleIds] = useState<string[]>([]);

  // Deletion Modal State
  const [deleteModal, setDeleteModal] = useState<DeleteModalType>(null);

  // Publish / Unpublish Modal State
  const [publishModal, setPublishModal] = useState<PublishModalType>(null);

  // Modal placeholder for Edit actions
  const [placeholderModal, setPlaceholderModal] = useState<{
    isOpen: boolean;
    title: string;
    description: string;
    phase?: string;
  }>({
    isOpen: false,
    title: '',
    description: '',
  });

  const publishedCount = articles.filter((a) => a.status === 'published').length;
  const draftCount = articles.filter((a) => a.status === 'draft').length;
  const unpublishedCount = articles.filter((a) => a.status === 'unpublished').length;

  const filteredArticles = articles.filter((article) => {
    if (article.status !== activeTab) return false;

    if (selectedCategory !== 'all' && article.category !== selectedCategory) {
      return false;
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        article.title.toLowerCase().includes(q) ||
        article.category.toLowerCase().includes(q) ||
        article.summary.toLowerCase().includes(q)
      );
    }

    return true;
  });

  // Toggle single article checkbox selection
  const handleToggleSelectArticle = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedArticleIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Select or Deselect All filtered articles in active tab
  const handleToggleSelectAll = () => {
    const activeFilteredIds = filteredArticles.map((a) => a.id);
    const allActiveSelected = activeFilteredIds.every((id) => selectedArticleIds.includes(id));

    if (allActiveSelected) {
      // Unselect filtered
      setSelectedArticleIds((prev) => prev.filter((id) => !activeFilteredIds.includes(id)));
    } else {
      // Select filtered
      const combined = new Set([...selectedArticleIds, ...activeFilteredIds]);
      setSelectedArticleIds(Array.from(combined));
    }
  };

  // Helper to persist updated articles
  const updateArticlesAndStore = (updatedArticles: NewsArticle[]) => {
    setArticles(updatedArticles);
    try {
      sessionStorage.setItem('polymed_news_articles', JSON.stringify(updatedArticles));
    } catch (e) {
      console.error(e);
    }
  };

  // Handle Confirmed Deletion
  const handleConfirmDelete = () => {
    if (!deleteModal) return;

    if (deleteModal.type === 'single') {
      const targetId = deleteModal.article.id;
      const updated = articles.filter((a) => a.id !== targetId);
      updateArticlesAndStore(updated);
      setSelectedArticleIds((prev) => prev.filter((id) => id !== targetId));
    } else if (deleteModal.type === 'multiple') {
      const updated = articles.filter((a) => !selectedArticleIds.includes(a.id));
      updateArticlesAndStore(updated);
      setSelectedArticleIds([]);
    } else if (deleteModal.type === 'all_previous') {
      // Remove all previous/historical articles in current view tab
      const currentTabIds = filteredArticles.map((a) => a.id);
      const updated = articles.filter((a) => !currentTabIds.includes(a.id));
      updateArticlesAndStore(updated);
      setSelectedArticleIds((prev) => prev.filter((id) => !currentTabIds.includes(id)));
    }

    setDeleteModal(null);
  };

  // Handle Confirmed Publish
  const handleConfirmPublish = () => {
    if (!publishModal || publishModal.type !== 'publish') return;
    const article = publishModal.article;
    const now = new Date();
    const formattedDate = now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    const formattedTime = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    const formattedPublishAt = `${formattedDate}, ${formattedTime}`;
    const formattedLastUpdated = `Last Updated ${formattedPublishAt}`;

    const updatedArticle: NewsArticle = {
      ...article,
      status: 'published',
      publishedAt: formattedPublishAt,
      lastUpdated: formattedLastUpdated,
    };

    const updatedList = articles.map((a) => (a.id === article.id ? updatedArticle : a));
    updateArticlesAndStore(updatedList);
    setPublishModal(null);
    setActiveTab('published');
  };

  // Handle Confirmed Unpublish
  const handleConfirmUnpublish = () => {
    if (!publishModal || publishModal.type !== 'unpublish') return;
    const article = publishModal.article;
    const now = new Date();
    const formattedDate = now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    const formattedTime = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    const formattedLastUpdated = `Last Updated ${formattedDate}, ${formattedTime}`;

    const updatedArticle: NewsArticle = {
      ...article,
      status: 'unpublished',
      lastUpdated: formattedLastUpdated,
    };

    const updatedList = articles.map((a) => (a.id === article.id ? updatedArticle : a));
    updateArticlesAndStore(updatedList);
    setPublishModal(null);
    setActiveTab('unpublished');
  };

  const handleSaveDraft = (data: { title: string; category: string; featuredImage: string; content: string }) => {
    const newArticle: NewsArticle = {
      id: `news-${Date.now().toString().slice(-4)}`,
      title: data.title,
      category: data.category,
      status: 'draft',
      featuredImage: data.featuredImage,
      date: `Created ${new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}`,
      summary: data.content.slice(0, 160) + (data.content.length > 160 ? '...' : ''),
    };

    updateArticlesAndStore([newArticle, ...articles]);
    setIsCreatingArticle(false);
    setActiveTab('draft');
  };

  const handlePublish = (data: { title: string; category: string; featuredImage: string; content: string }) => {
    const newArticle: NewsArticle = {
      id: `news-${Date.now().toString().slice(-4)}`,
      title: data.title,
      category: data.category,
      status: 'published',
      featuredImage: data.featuredImage,
      date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      summary: data.content.slice(0, 160) + (data.content.length > 160 ? '...' : ''),
    };

    updateArticlesAndStore([newArticle, ...articles]);
    setIsCreatingArticle(false);
    setActiveTab('published');
  };

  const handleEditArticleClick = (article: NewsArticle) => {
    setEditingArticle(article);
  };

  const handleSaveChanges = (updatedArticle: NewsArticle) => {
    const updatedList = articles.map((a) => (a.id === updatedArticle.id ? updatedArticle : a));
    updateArticlesAndStore(updatedList);
    setEditingArticle(null);
    setActiveTab(updatedArticle.status);
  };

  if (isCreatingArticle) {
    return (
      <ITCreateNewsArticleForm
        onCancel={() => setIsCreatingArticle(false)}
        onSaveDraft={handleSaveDraft}
        onPublish={handlePublish}
      />
    );
  }

  if (editingArticle) {
    return (
      <ITEditNewsArticleForm
        article={editingArticle}
        onCancel={() => setEditingArticle(null)}
        onSaveChanges={handleSaveChanges}
      />
    );
  }

  if (previewArticle) {
    return (
      <ITNewsArticlePreview
        article={previewArticle}
        onBack={() => setPreviewArticle(null)}
      />
    );
  }

  const selectedInCurrentView = filteredArticles.filter((a) => selectedArticleIds.includes(a.id)).length;
  const isAllSelectedInView =
    filteredArticles.length > 0 && selectedInCurrentView === filteredArticles.length;

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* BREADCRUMB & TOP HEADER */}
      <div className="space-y-4">
        <button
          onClick={() => onNavigate('/staff/it')}
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-sky-700 hover:text-sky-800 bg-sky-50 hover:bg-sky-100/80 px-3.5 py-1.5 rounded-lg border border-sky-200/80 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to IT Dashboard</span>
        </button>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 pb-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-sky-700">
              <Newspaper className="w-4 h-4 text-sky-600" />
              <span>Polymed SACCO Content Management</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 font-heading">
              News & Updates
            </h1>
            <p className="text-slate-600 text-sm font-normal">
              Manage Polymed SACCO news and announcements.
            </p>
          </div>

          {/* TOP ACTION: CREATE ARTICLE */}
          <div className="shrink-0">
            <button
              onClick={() => setIsCreatingArticle(true)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-sky-700 hover:bg-sky-800 text-white font-bold text-sm px-5 py-2.5 rounded-xl shadow-xs transition-colors cursor-pointer border border-sky-800"
            >
              <Plus className="w-4 h-4" />
              <span>+ Create Article</span>
            </button>
          </div>
        </div>
      </div>

      {/* FILTER & TABS TOOLBAR */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs">
        {/* THREE TABS: Published | Drafts | Unpublished */}
        <div className="flex items-center gap-1 sm:gap-2 bg-slate-100/80 p-1.5 rounded-xl border border-slate-200/80 overflow-x-auto">
          <button
            onClick={() => setActiveTab('published')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-extrabold transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'published'
                ? 'bg-white text-sky-900 shadow-2xs border border-slate-200/80'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>Published</span>
            <span
              className={`px-2 py-0.5 text-[11px] rounded-full font-bold ${
                activeTab === 'published'
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-slate-200 text-slate-700'
              }`}
            >
              {publishedCount}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('draft')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-extrabold transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'draft'
                ? 'bg-white text-sky-900 shadow-2xs border border-slate-200/80'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-amber-500" />
            <span>Drafts</span>
            <span
              className={`px-2 py-0.5 text-[11px] rounded-full font-bold ${
                activeTab === 'draft'
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-slate-200 text-slate-700'
              }`}
            >
              {draftCount}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('unpublished')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-extrabold transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 ${
              activeTab === 'unpublished'
                ? 'bg-white text-sky-900 shadow-2xs border border-slate-200/80'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-slate-400" />
            <span>Unpublished</span>
            <span
              className={`px-2 py-0.5 text-[11px] rounded-full font-bold ${
                activeTab === 'unpublished'
                  ? 'bg-slate-200 text-slate-800'
                  : 'bg-slate-200 text-slate-700'
              }`}
            >
              {unpublishedCount}
            </span>
          </button>
        </div>

        {/* SEARCH BAR */}
        <div className="relative flex-1 max-w-xs">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search news articles..."
            className="w-full pl-9 pr-4 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all"
          />
        </div>
      </div>

      {/* SELECTION & BATCH ACTIONS TOOLBAR */}
      {filteredArticles.length > 0 && (
        <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <button
              onClick={handleToggleSelectAll}
              className="inline-flex items-center gap-2 font-extrabold text-slate-700 hover:text-slate-900 cursor-pointer"
            >
              {isAllSelectedInView ? (
                <CheckSquare className="w-4 h-4 text-sky-700" />
              ) : (
                <Square className="w-4 h-4 text-slate-400" />
              )}
              <span>Select All in {activeTab} ({filteredArticles.length})</span>
            </button>

            {selectedArticleIds.length > 0 && (
              <span className="bg-sky-100 text-sky-800 font-bold px-2.5 py-0.5 rounded-full text-[11px]">
                {selectedArticleIds.length} Selected
              </span>
            )}
          </div>

          {/* DELETE SELECTED BUTTON */}
          {selectedArticleIds.length > 0 && (
            <button
              onClick={() => setDeleteModal({ type: 'multiple', count: selectedArticleIds.length })}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs rounded-lg transition-colors cursor-pointer shadow-2xs"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Selected ({selectedArticleIds.length})</span>
            </button>
          )}
        </div>
      )}

      {/* ARTICLES GRID */}
      {filteredArticles.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-3">
          <Newspaper className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-lg font-bold text-slate-800">No Articles Found</h3>
          <p className="text-sm text-slate-500 max-w-sm mx-auto">
            There are no news items matching your search criteria in the {activeTab} section.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredArticles.map((article) => {
            const isSelected = selectedArticleIds.includes(article.id);
            return (
              <div
                key={article.id}
                className={`bg-white border rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between group relative ${
                  isSelected ? 'border-sky-500 ring-2 ring-sky-500/20 bg-sky-50/10' : 'border-slate-200/90 hover:border-sky-300'
                }`}
              >
                <div className="space-y-4">
                  {/* FEATURED IMAGE & SELECTION CHECKBOX */}
                  <div className="relative h-48 w-full bg-slate-100 overflow-hidden border-b border-slate-100">
                    <img
                      src={article.featuredImage}
                      alt={article.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />

                    {/* Checkbox overlay in top right */}
                    <button
                      onClick={(e) => handleToggleSelectArticle(article.id, e)}
                      className={`absolute top-3 right-3 p-1.5 rounded-lg backdrop-blur-xs transition-all cursor-pointer shadow-xs ${
                        isSelected
                          ? 'bg-sky-600 text-white'
                          : 'bg-white/90 text-slate-400 hover:text-slate-800'
                      }`}
                      title={isSelected ? 'Deselect Article' : 'Select Article'}
                    >
                      {isSelected ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
                    </button>

                    {/* Category Badge overlay */}
                    <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-xs text-sky-800 border border-sky-200 text-[11px] font-extrabold px-3 py-1 rounded-full shadow-2xs">
                      {article.category}
                    </div>
                  </div>

                  {/* CONTENT AREA */}
                  <div className="px-5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      {/* STATUS BADGE */}
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-bold border ${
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
                        <span className="capitalize">{article.status}</span>
                      </span>

                      {/* PUBLISHED / CREATED DATE & LAST UPDATED */}
                      <div className="flex flex-col items-end text-[11px] font-medium text-slate-500">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          <span>{article.date}</span>
                        </div>
                        {article.lastUpdated && (
                          <span className="text-[10px] text-sky-700 font-semibold">{article.lastUpdated}</span>
                        )}
                      </div>
                    </div>

                    {/* TITLE */}
                    <h3 className="text-base font-bold text-slate-900 group-hover:text-sky-700 transition-colors line-clamp-2 font-heading leading-snug">
                      {article.title}
                    </h3>

                    {/* SUMMARY */}
                    <p className="text-xs sm:text-sm text-slate-600 line-clamp-2 leading-relaxed">
                      {article.summary}
                    </p>
                  </div>
                </div>

                {/* CARD FOOTER WITH EDIT, PUBLISH/UNPUBLISH, AND DELETE BUTTONS */}
                <div className="p-5 pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] font-mono text-slate-400">{article.id}</span>

                  <div className="flex items-center gap-1 sm:gap-1.5 flex-wrap justify-end">
                    <button
                      onClick={() => setPreviewArticle(article)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-sky-50 hover:bg-sky-100 text-sky-800 font-bold text-xs rounded-lg border border-sky-200 transition-colors cursor-pointer"
                      title="Preview Article"
                    >
                      <Eye className="w-3.5 h-3.5 text-sky-600" />
                      <span>Preview</span>
                    </button>

                    <button
                      onClick={() => handleEditArticleClick(article)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-lg border border-slate-200 transition-colors cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>

                    {article.status === 'published' ? (
                      <button
                        onClick={() => setPublishModal({ type: 'unpublish', article })}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold text-xs rounded-lg border border-amber-200 transition-colors cursor-pointer"
                        title="Unpublish Article"
                      >
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>Unpublish</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => setPublishModal({ type: 'publish', article })}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg transition-colors cursor-pointer shadow-2xs"
                        title="Publish Article"
                      >
                        <Globe className="w-3.5 h-3.5" />
                        <span>Publish</span>
                      </button>
                    )}

                    {/* INDIVIDUAL DELETE BUTTON */}
                    <button
                      onClick={() => setDeleteModal({ type: 'single', article })}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-slate-100 hover:bg-red-50 text-slate-600 hover:text-red-700 font-bold text-xs rounded-lg border border-slate-200 hover:border-red-300 transition-colors cursor-pointer"
                      title="Delete Article"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-red-500" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 4. PROTECTED DANGER ZONE: DELETE ALL PREVIOUS ARTICLES */}
      {filteredArticles.length > 0 && (
        <div className="mt-12 pt-6 border-t border-slate-200">
          <div className="bg-red-50/50 border border-red-200/80 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-red-800 font-extrabold text-xs uppercase tracking-wider">
                <ShieldAlert className="w-4 h-4 text-red-600" />
                <span>Historical Management & Cleanup</span>
              </div>
              <h4 className="text-sm font-bold text-slate-900">Delete All Previous Articles</h4>
              <p className="text-xs text-slate-600 max-w-xl">
                Permanently purge historical news entries in the current <span className="font-bold text-slate-800">{activeTab}</span> category. This protection requires explicit admin confirmation.
              </p>
            </div>

            <button
              onClick={() => setDeleteModal({ type: 'all_previous', count: filteredArticles.length })}
              className="shrink-0 inline-flex items-center justify-center gap-2 bg-red-700 hover:bg-red-800 text-white font-extrabold text-xs px-4 py-2.5 rounded-xl transition-colors cursor-pointer border border-red-800 shadow-2xs"
            >
              <AlertTriangle className="w-4 h-4 text-amber-300" />
              <span>Delete All Previous Articles</span>
            </button>
          </div>
        </div>
      )}

      {/* CONFIRMATION MODAL FOR DELETIONS */}
      {deleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-6 shadow-2xl border border-slate-200 relative">
            <button
              onClick={() => setDeleteModal(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-red-100 border border-red-200 flex items-center justify-center shrink-0 text-red-600">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-900 font-heading">
                  {deleteModal.type === 'single' && 'Delete Article?'}
                  {deleteModal.type === 'multiple' && 'Delete Selected Articles?'}
                  {deleteModal.type === 'all_previous' && 'Delete All Previous Articles?'}
                </h3>
                <p className="text-xs text-slate-500 font-medium">Confirmation Required</p>
              </div>
            </div>

            <div className="text-sm text-slate-600 space-y-2 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-200/80">
              {deleteModal.type === 'single' && (
                <p>
                  Are you sure you want to permanently delete this article?
                  <br />
                  <strong className="text-slate-900 font-bold block mt-1">
                    "{deleteModal.article.title}"
                  </strong>
                </p>
              )}

              {deleteModal.type === 'multiple' && (
                <p>
                  You are about to permanently delete{' '}
                  <strong className="text-red-700 font-bold">{deleteModal.count}</strong> selected
                  article(s).
                </p>
              )}

              {deleteModal.type === 'all_previous' && (
                <p>
                  This will permanently remove all selected historical articles from the News Management system.
                  <span className="block mt-1 text-red-600 font-bold text-xs">
                    This action cannot be undone.
                  </span>
                </p>
              )}
            </div>

            {/* MODAL ACTION BUTTONS */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteModal(null)}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm rounded-xl transition-colors cursor-pointer border border-slate-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs sm:text-sm rounded-xl transition-colors cursor-pointer border border-red-700 shadow-2xs"
              >
                {deleteModal.type === 'single' && 'Delete Article'}
                {deleteModal.type === 'multiple' && 'Delete Articles'}
                {deleteModal.type === 'all_previous' && 'Delete All Articles'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRMATION MODAL FOR PUBLISH & UNPUBLISH */}
      {publishModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-6 shadow-2xl border border-slate-200 relative">
            <button
              onClick={() => setPublishModal(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-4">
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border ${
                  publishModal.type === 'publish'
                    ? 'bg-emerald-100 border-emerald-200 text-emerald-700'
                    : 'bg-amber-100 border-amber-200 text-amber-700'
                }`}
              >
                {publishModal.type === 'publish' ? (
                  <Globe className="w-6 h-6" />
                ) : (
                  <EyeOff className="w-6 h-6" />
                )}
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-900 font-heading">
                  {publishModal.type === 'publish' ? 'Publish Article?' : 'Unpublish Article?'}
                </h3>
                <p className="text-xs text-slate-500 font-medium">Confirmation Required</p>
              </div>
            </div>

            <div className="text-sm text-slate-600 space-y-2 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-200/80">
              {publishModal.type === 'publish' ? (
                <p>
                  This article will become visible on the public News section.
                  <br />
                  <strong className="text-slate-900 font-bold block mt-1">
                    "{publishModal.article.title}"
                  </strong>
                </p>
              ) : (
                <p>
                  This article will no longer appear as a published news article.
                  <br />
                  <strong className="text-slate-900 font-bold block mt-1">
                    "{publishModal.article.title}"
                  </strong>
                </p>
              )}
            </div>

            {/* MODAL ACTION BUTTONS */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setPublishModal(null)}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm rounded-xl transition-colors cursor-pointer border border-slate-200"
              >
                Cancel
              </button>
              {publishModal.type === 'publish' ? (
                <button
                  type="button"
                  onClick={handleConfirmPublish}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm rounded-xl transition-colors cursor-pointer border border-emerald-700 shadow-2xs"
                >
                  Publish Article
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleConfirmUnpublish}
                  className="px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs sm:text-sm rounded-xl transition-colors cursor-pointer border border-amber-700 shadow-2xs"
                >
                  Unpublish Article
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* PLACEHOLDER MODAL FOR EDIT ACTIONS */}
      <ITPlaceholderModal
        isOpen={placeholderModal.isOpen}
        onClose={() => setPlaceholderModal((prev) => ({ ...prev, isOpen: false }))}
        title={placeholderModal.title}
        description={placeholderModal.description}
        phase={placeholderModal.phase}
        icon={<Newspaper className="w-6 h-6 text-sky-700" />}
      />
    </div>
  );
};
