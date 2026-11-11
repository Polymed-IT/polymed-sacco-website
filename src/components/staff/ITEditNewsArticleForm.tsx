import React, { useState } from 'react';
import { ArrowLeft, Image as ImageIcon, Upload, X, Check, AlertCircle, RefreshCw, Calendar, Tag, Hash } from 'lucide-react';
import { NewsArticle } from '../../data/mockNewsArticles';

interface ITEditNewsArticleFormProps {
  article: NewsArticle;
  onCancel: () => void;
  onSaveChanges: (updatedArticle: NewsArticle) => void;
}

const CATEGORIES = [
  'News',
  'Announcements',
  'Community',
  'Financial Education',
  'Events',
  'Other',
  'Financial Results',
  'Digital Services',
  'Member Notices',
  'Community & Outreach',
  'Governance & AGM',
];

export const ITEditNewsArticleForm: React.FC<ITEditNewsArticleFormProps> = ({
  article,
  onCancel,
  onSaveChanges,
}) => {
  const [title, setTitle] = useState(article.title);
  const [category, setCategory] = useState(article.category);
  const [featuredImage, setFeaturedImage] = useState(article.featuredImage);
  const [content, setContent] = useState(article.content || article.summary);

  // Image input mode: 'file' | 'url'
  const [imageInputMode, setImageInputMode] = useState<'file' | 'url'>('file');
  const [imageUrlInput, setImageUrlInput] = useState('');

  // Form Validation Errors
  const [errors, setErrors] = useState<{
    title?: string;
    category?: string;
    content?: string;
  }>({});

  // Confirmation Toast / Banner
  const [confirmation, setConfirmation] = useState<string | null>(null);

  const validate = (): boolean => {
    const newErrors: { title?: string; category?: string; content?: string } = {};

    if (!title.trim()) {
      newErrors.title = 'Article Title is required.';
    }

    if (!category) {
      newErrors.category = 'Category is required.';
    }

    if (!content.trim()) {
      newErrors.content = 'Article Content is required.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (reader.result) {
          setFeaturedImage(reader.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleApplyUrlImage = () => {
    if (imageUrlInput.trim()) {
      setFeaturedImage(imageUrlInput.trim());
    }
  };

  const handleClearImage = () => {
    setFeaturedImage('');
    setImageUrlInput('');
  };

  const handleSaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      const now = new Date();
      const formattedLastUpdated = `Last Updated ${now.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })}, ${now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`;

      const updatedArticle: NewsArticle = {
        ...article, // preserves id, status, and original date
        title: title.trim(),
        category,
        featuredImage: featuredImage || 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=800&q=80',
        summary: content.trim().slice(0, 160) + (content.trim().length > 160 ? '...' : ''),
        content: content.trim(),
        lastUpdated: formattedLastUpdated,
      };

      setConfirmation('Article changes saved successfully!');

      setTimeout(() => {
        onSaveChanges(updatedArticle);
      }, 1000);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* BREADCRUMB & HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 pb-5">
        <div className="space-y-1">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-2 text-xs font-bold text-sky-700 hover:text-sky-800 bg-sky-50 hover:bg-sky-100/80 px-3 py-1.5 rounded-lg border border-sky-200/80 transition-colors cursor-pointer mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Cancel & Discard Changes</span>
          </button>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 font-heading">
              Edit Article
            </h1>

            {/* STATUS BADGE - READ ONLY */}
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold border ${
                article.status === 'published'
                  ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                  : article.status === 'draft'
                  ? 'bg-amber-100 text-amber-800 border-amber-300'
                  : 'bg-slate-200 text-slate-800 border-slate-300'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  article.status === 'published'
                    ? 'bg-emerald-600'
                    : article.status === 'draft'
                    ? 'bg-amber-600'
                    : 'bg-slate-500'
                }`}
              />
              <span className="capitalize">{article.status}</span>
            </span>
          </div>

          {/* READ-ONLY METADATA: ID & CREATED DATE */}
          <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-500 pt-1">
            <div className="flex items-center gap-1">
              <Hash className="w-3.5 h-3.5 text-slate-400" />
              <span>Article ID: <strong className="text-slate-800 font-mono">{article.id}</strong></span>
            </div>
            <div className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <span>Created: <strong className="text-slate-800">{article.date}</strong></span>
            </div>
            {article.lastUpdated && (
              <div className="flex items-center gap-1 text-sky-700 font-semibold bg-sky-50 px-2 py-0.5 rounded-md">
                <RefreshCw className="w-3 h-3 text-sky-600" />
                <span>{article.lastUpdated}</span>
              </div>
            )}
          </div>
        </div>

        {/* TOP ACTION BUTTONS */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2.5 bg-white hover:bg-slate-100 text-slate-700 font-bold text-xs sm:text-sm rounded-xl border border-slate-300 shadow-2xs transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSaveSubmit}
            className="px-6 py-2.5 bg-sky-700 hover:bg-sky-800 text-white font-bold text-xs sm:text-sm rounded-xl shadow-xs transition-colors cursor-pointer border border-sky-800"
          >
            Save Changes
          </button>
        </div>
      </div>

      {/* CONFIRMATION BANNER */}
      {confirmation && (
        <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-900 flex items-center gap-3 shadow-sm animate-fadeIn">
          <div className="w-8 h-8 rounded-full bg-emerald-200 text-emerald-800 flex items-center justify-center shrink-0">
            <Check className="w-5 h-5" />
          </div>
          <div>
            <p className="font-extrabold text-sm">{confirmation}</p>
            <p className="text-xs opacity-80">
              Returning to the {article.status} news list with preserved ID ({article.id}).
            </p>
          </div>
        </div>
      )}

      {/* EDIT FORM */}
      <form onSubmit={handleSaveSubmit} className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 shadow-xs space-y-8">
        {/* 1. ARTICLE TITLE */}
        <div className="space-y-2">
          <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700">
            Article Title <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
            }}
            placeholder="e.g., Polymed SACCO Launches New Digital Savings Product"
            className={`w-full px-4 py-3 text-sm sm:text-base font-semibold text-slate-900 bg-slate-50 border rounded-xl focus:outline-none focus:ring-2 transition-all ${
              errors.title
                ? 'border-red-500 focus:ring-red-200 bg-red-50/20'
                : 'border-slate-300 focus:ring-sky-500/20 focus:border-sky-600'
            }`}
          />
          {errors.title && (
            <div className="flex items-center gap-1.5 text-xs text-red-600 font-bold mt-1">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errors.title}</span>
            </div>
          )}
        </div>

        {/* 2. CATEGORY & FEATURED IMAGE HEADER */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* CATEGORY SELECT */}
          <div className="space-y-2">
            <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700">
              Category <span className="text-red-500">*</span>
            </label>
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                if (errors.category) setErrors((prev) => ({ ...prev, category: undefined }));
              }}
              className={`w-full px-4 py-3 text-sm font-semibold text-slate-900 bg-slate-50 border rounded-xl focus:outline-none focus:ring-2 transition-all cursor-pointer ${
                errors.category
                  ? 'border-red-500 focus:ring-red-200 bg-red-50/20'
                  : 'border-slate-300 focus:ring-sky-500/20 focus:border-sky-600'
              }`}
            >
              <option value="">Select a Category...</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            {errors.category && (
              <div className="flex items-center gap-1.5 text-xs text-red-600 font-bold mt-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{errors.category}</span>
              </div>
            )}
          </div>

          {/* FEATURED IMAGE SELECTOR */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700">
                Replace / Update Image
              </label>
              <div className="flex items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setImageInputMode('file')}
                  className={`px-2.5 py-0.5 rounded-md font-bold transition-colors ${
                    imageInputMode === 'file' ? 'bg-sky-100 text-sky-800' : 'text-slate-500 hover:bg-slate-100'
                  }`}
                >
                  Upload File
                </button>
                <button
                  type="button"
                  onClick={() => setImageInputMode('url')}
                  className={`px-2.5 py-0.5 rounded-md font-bold transition-colors ${
                    imageInputMode === 'url' ? 'bg-sky-100 text-sky-800' : 'text-slate-500 hover:bg-slate-100'
                  }`}
                >
                  Paste URL
                </button>
              </div>
            </div>

            {imageInputMode === 'file' ? (
              <label className="border-2 border-dashed border-slate-300 hover:border-sky-500 rounded-xl p-4 flex items-center justify-center gap-3 cursor-pointer bg-slate-50 hover:bg-sky-50/50 transition-colors">
                <Upload className="w-5 h-5 text-sky-700" />
                <span className="text-xs font-bold text-slate-700">Replace Image File from Device</span>
                <input type="file" accept="image/*" onChange={handleImageFileChange} className="hidden" />
              </label>
            ) : (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={imageUrlInput}
                  onChange={(e) => setImageUrlInput(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="flex-1 px-3 py-2.5 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                />
                <button
                  type="button"
                  onClick={handleApplyUrlImage}
                  className="px-3 py-2.5 bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs rounded-xl transition-colors shrink-0"
                >
                  Apply
                </button>
              </div>
            )}
          </div>
        </div>

        {/* FEATURED IMAGE PREVIEW */}
        {featuredImage && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-slate-700">
              <span>Featured Image Preview</span>
              <button
                type="button"
                onClick={handleClearImage}
                className="text-red-600 hover:text-red-700 font-bold flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Remove Image</span>
              </button>
            </div>
            <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-900 max-h-64 flex items-center justify-center">
              <img src={featuredImage} alt="Featured Preview" className="max-h-64 w-full object-cover" />
            </div>
          </div>
        )}

        {/* 3. ARTICLE CONTENT */}
        <div className="space-y-2">
          <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700">
            Article Content <span className="text-red-500">*</span>
          </label>
          <textarea
            rows={10}
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              if (errors.content) setErrors((prev) => ({ ...prev, content: undefined }));
            }}
            placeholder="Write full article body content here..."
            className={`w-full px-4 py-3 text-sm font-medium text-slate-900 bg-slate-50 border rounded-xl focus:outline-none focus:ring-2 transition-all leading-relaxed ${
              errors.content
                ? 'border-red-500 focus:ring-red-200 bg-red-50/20'
                : 'border-slate-300 focus:ring-sky-500/20 focus:border-sky-600'
            }`}
          />
          {errors.content && (
            <div className="flex items-center gap-1.5 text-xs text-red-600 font-bold mt-1">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errors.content}</span>
            </div>
          )}
        </div>

        {/* BOTTOM FORM BUTTONS */}
        <div className="pt-4 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-4">
          <button
            type="button"
            onClick={onCancel}
            className="w-full sm:w-auto px-6 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm rounded-xl transition-colors cursor-pointer border border-slate-200"
          >
            Cancel
          </button>

          <button
            type="submit"
            className="w-full sm:w-auto px-8 py-2.5 bg-sky-700 hover:bg-sky-800 text-white font-bold text-xs sm:text-sm rounded-xl shadow-xs transition-colors cursor-pointer border border-sky-800 text-center"
          >
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
};
