import React, { useState } from 'react';
import { ArrowLeft, Image as ImageIcon, Upload, X, Check, AlertCircle, FileText, Sparkles } from 'lucide-react';

interface ITCreateNewsArticleFormProps {
  onCancel: () => void;
  onSaveDraft: (data: { title: string; category: string; featuredImage: string; content: string }) => void;
  onPublish: (data: { title: string; category: string; featuredImage: string; content: string }) => void;
}

const CATEGORIES = [
  'News',
  'Announcements',
  'Community',
  'Financial Education',
  'Events',
  'Other',
];

export const ITCreateNewsArticleForm: React.FC<ITCreateNewsArticleFormProps> = ({
  onCancel,
  onSaveDraft,
  onPublish,
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [featuredImage, setFeaturedImage] = useState('');
  const [content, setContent] = useState('');

  // Image upload mode: 'file' | 'url'
  const [imageInputMode, setImageInputMode] = useState<'file' | 'url'>('file');
  const [imageUrlInput, setImageUrlInput] = useState('');

  // Form Validation Errors
  const [errors, setErrors] = useState<{
    title?: string;
    category?: string;
    content?: string;
  }>({});

  // Confirmation Toast / Banner
  const [confirmation, setConfirmation] = useState<{
    type: 'draft' | 'publish';
    message: string;
  } | null>(null);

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

  const handleSaveDraftClick = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      setConfirmation({
        type: 'draft',
        message: 'Article draft saved successfully!',
      });
      setTimeout(() => {
        onSaveDraft({
          title,
          category,
          featuredImage: featuredImage || 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=800&q=80',
          content,
        });
      }, 1200);
    }
  };

  const handlePublishClick = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      setConfirmation({
        type: 'publish',
        message: 'Article published successfully!',
      });
      setTimeout(() => {
        onPublish({
          title,
          category,
          featuredImage: featuredImage || 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=800&q=80',
          content,
        });
      }, 1200);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* BREADCRUMB / TOP HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 pb-5">
        <div className="space-y-1">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-2 text-xs font-bold text-sky-700 hover:text-sky-800 bg-sky-50 hover:bg-sky-100/80 px-3 py-1.5 rounded-lg border border-sky-200/80 transition-colors cursor-pointer mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Cancel & Back to News</span>
          </button>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 font-heading">
            Create News Article
          </h1>
          <p className="text-slate-600 text-sm">
            Publish a new official announcement or news story for Polymed SACCO members.
          </p>
        </div>

        {/* HEADER ACTIONS */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2.5 bg-white hover:bg-slate-100 text-slate-700 font-bold text-xs sm:text-sm rounded-xl border border-slate-300 shadow-2xs transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSaveDraftClick}
            className="px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-2xs transition-colors cursor-pointer border border-amber-700"
          >
            Save Draft
          </button>
          <button
            type="button"
            onClick={handlePublishClick}
            className="px-5 py-2.5 bg-sky-700 hover:bg-sky-800 text-white font-bold text-xs sm:text-sm rounded-xl shadow-xs transition-colors cursor-pointer border border-sky-800"
          >
            Publish
          </button>
        </div>
      </div>

      {/* CONFIRMATION BANNER */}
      {confirmation && (
        <div
          className={`p-4 rounded-xl border flex items-center justify-between gap-3 shadow-sm animate-fadeIn ${
            confirmation.type === 'publish'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-amber-50 border-amber-200 text-amber-900'
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                confirmation.type === 'publish' ? 'bg-emerald-200 text-emerald-800' : 'bg-amber-200 text-amber-800'
              }`}
            >
              <Check className="w-5 h-5" />
            </div>
            <div>
              <p className="font-extrabold text-sm">{confirmation.message}</p>
              <p className="text-xs opacity-80">
                {confirmation.type === 'publish'
                  ? 'The article has been marked as published for demo display.'
                  : 'The article draft has been stored in temporary memory.'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* FORM CONTAINER */}
      <form className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 shadow-xs space-y-8">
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

          {/* FEATURED IMAGE MODE TOGGLE */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700">
                Featured Image <span className="text-slate-400 font-normal">(Optional)</span>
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
                <span className="text-xs font-bold text-slate-700">Choose Image File from Device</span>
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

        {/* FEATURED IMAGE PREVIEW CONTAINER */}
        {featuredImage && (
          <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-900 group max-h-64 flex items-center justify-center">
            <img src={featuredImage} alt="Featured Preview" className="max-h-64 w-full object-cover" />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
              <span className="text-white text-xs font-bold bg-black/60 px-3 py-1.5 rounded-lg border border-white/20">
                Featured Image Preview
              </span>
              <button
                type="button"
                onClick={handleClearImage}
                className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-lg border border-red-400 transition-colors flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Remove</span>
              </button>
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

          <div className="w-full sm:w-auto flex items-center gap-3">
            <button
              type="button"
              onClick={handleSaveDraftClick}
              className="flex-1 sm:flex-none px-6 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-2xs transition-colors cursor-pointer border border-amber-700 text-center"
            >
              Save Draft
            </button>
            <button
              type="button"
              onClick={handlePublishClick}
              className="flex-1 sm:flex-none px-6 py-2.5 bg-sky-700 hover:bg-sky-800 text-white font-bold text-xs sm:text-sm rounded-xl shadow-xs transition-colors cursor-pointer border border-sky-800 text-center"
            >
              Publish
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
