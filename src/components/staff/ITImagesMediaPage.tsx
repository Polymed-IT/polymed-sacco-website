import React, { useState, useRef } from 'react';
import {
  ArrowLeft,
  Image as ImageIcon,
  Plus,
  Search,
  Eye,
  RefreshCw,
  Trash2,
  X,
  Check,
  Upload,
  AlertTriangle,
  Copy,
  Sparkles,
} from 'lucide-react';
import {
  INITIAL_MOCK_MEDIA_ITEMS,
  MediaItem,
  MediaSectionCategory,
} from '../../data/mockMediaLibrary';
import { optimizeImageFile, OptimizedImageResult } from '../../utils/imageOptimizer';

interface ITImagesMediaPageProps {
  onNavigate: (path: string) => void;
}

const CATEGORIES: ('All' | MediaSectionCategory)[] = [
  'All',
  'Homepage',
  'Management',
  'News',
  'Careers',
  'Services',
  'Other',
];

export const ITImagesMediaPage: React.FC<ITImagesMediaPageProps> = ({ onNavigate }) => {
  const [mediaItems, setMediaItems] = useState<MediaItem[]>(() => {
    try {
      const saved = sessionStorage.getItem('polymed_media_library');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error(e);
    }
    return INITIAL_MOCK_MEDIA_ITEMS;
  });

  const saveMedia = (updated: MediaItem[]) => {
    setMediaItems(updated);
    try {
      sessionStorage.setItem('polymed_media_library', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  };

  const [selectedCategory, setSelectedCategory] = useState<'All' | MediaSectionCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals
  const [previewingItem, setPreviewingItem] = useState<MediaItem | null>(null);
  const [replacingItem, setReplacingItem] = useState<MediaItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<MediaItem | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Form states for Add / Replace
  const [formName, setFormName] = useState('');
  const [formSection, setFormSection] = useState<MediaSectionCategory>('Homepage');
  const [formAltText, setFormAltText] = useState('');
  const [optimizedUpload, setOptimizedUpload] = useState<OptimizedImageResult | null>(null);
  const [isOptimizing, setIsOptimizing] = useState(false);

  // File input refs
  const addFileInputRef = useRef<HTMLInputElement>(null);
  const replaceFileInputRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const filteredItems = mediaItems.filter((item) => {
    const matchesCat =
      selectedCategory === 'All' ||
      item.section === selectedCategory ||
      (selectedCategory === 'Services' && (item.section as string) === 'Products & Services') ||
      (selectedCategory === 'Other' && (item.section as string) === 'About Us');
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.section.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.altText.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  // Open Add Image Modal
  const handleOpenAddModal = () => {
    setFormName('');
    setFormSection(selectedCategory === 'All' ? 'Homepage' : selectedCategory);
    setFormAltText('');
    setOptimizedUpload(null);
    setIsAddModalOpen(true);
  };

  // Handle Add Image File Selection from Computer
  const handleSelectAddFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsOptimizing(true);
    try {
      const result = await optimizeImageFile(file, {
        maxWidth: 1920,
        maxHeight: 1080,
        quality: 0.88,
      });

      setOptimizedUpload(result);
      if (!formName.trim()) {
        setFormName(file.name);
      }
      showToast(
        result.wasResized
          ? `Image auto-optimized to ${result.dimensions} (${result.fileSize})`
          : `Image loaded (${result.fileSize})`
      );
    } catch (err) {
      console.error(err);
      showToast('Failed to process image file.');
    } finally {
      setIsOptimizing(false);
    }
  };

  // Submit Add Image
  const handleSaveNewImage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!optimizedUpload && !formName.trim()) return;

    const newItem: MediaItem = {
      id: `med-${Date.now()}`,
      name: formName.trim() || optimizedUpload?.name || 'uploaded_image.jpg',
      section: formSection,
      url: optimizedUpload?.dataUrl || '/images/hero_slide1.jpg',
      dateAdded: new Date().toISOString().split('T')[0],
      fileSize: optimizedUpload?.fileSize || '450 KB',
      dimensions: optimizedUpload?.dimensions || '1920 × 1080',
      altText: formAltText.trim() || formName.trim(),
    };

    saveMedia([newItem, ...mediaItems]);
    setIsAddModalOpen(false);
    showToast(`Added "${newItem.name}" to ${newItem.section}`);
  };

  // Open Replace Modal
  const handleOpenReplaceModal = (item: MediaItem) => {
    setReplacingItem(item);
    setFormName(item.name);
    setFormSection(item.section);
    setFormAltText(item.altText);
    setOptimizedUpload(null);
  };

  // Handle Replace File Selection from Computer
  const handleSelectReplaceFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !replacingItem) return;

    setIsOptimizing(true);
    try {
      const result = await optimizeImageFile(file, {
        maxWidth: 1920,
        maxHeight: 1080,
        quality: 0.88,
      });

      setOptimizedUpload(result);
      setFormName(file.name);
      showToast(`Selected replacement: ${result.name} (${result.dimensions})`);
    } catch (err) {
      console.error(err);
      showToast('Failed to process image file.');
    } finally {
      setIsOptimizing(false);
    }
  };

  // Submit Replace Image
  const handleSaveReplaceImage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replacingItem) return;

    const updated = mediaItems.map((m) => {
      if (m.id === replacingItem.id) {
        return {
          ...m,
          name: formName.trim() || (optimizedUpload ? optimizedUpload.name : m.name),
          section: formSection,
          url: optimizedUpload ? optimizedUpload.dataUrl : m.url,
          dimensions: optimizedUpload ? optimizedUpload.dimensions : m.dimensions,
          fileSize: optimizedUpload ? optimizedUpload.fileSize : m.fileSize,
          altText: formAltText.trim() || m.altText,
          dateAdded: new Date().toISOString().split('T')[0],
        };
      }
      return m;
    });

    saveMedia(updated);
    setReplacingItem(null);
    showToast(`Replaced image "${replacingItem.name}"`);
  };

  // Submit Delete Image
  const handleConfirmDelete = () => {
    if (!deletingItem) return;
    const updated = mediaItems.filter((m) => m.id !== deletingItem.id);
    saveMedia(updated);
    showToast(`Deleted "${deletingItem.name}"`);
    setDeletingItem(null);
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-7xl mx-auto pb-12">
      {/* TOAST NOTIFICATION */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-3 border border-slate-700 animate-slideUp">
          <Check className="w-4 h-4 text-emerald-400" />
          <span className="text-xs sm:text-sm font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* TOP NAVIGATION & HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 pb-6">
        <div>
          <button
            onClick={() => onNavigate('/staff/it')}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#1a56db] hover:text-[#1545b5] bg-blue-50 hover:bg-blue-100/80 px-3.5 py-2 rounded-xl border border-blue-200/80 transition-colors cursor-pointer mb-3"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to IT Dashboard</span>
          </button>

          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-50 text-[#1a56db] rounded-xl border border-blue-200 shrink-0">
              <ImageIcon className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-heading">
                Images & Media
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 font-medium pt-0.5">
                Manage images used throughout the Polymed SACCO website.
              </p>
            </div>
          </div>
        </div>

        {/* TOP STATUS BADGE & ADD BUTTON */}
        <div className="flex items-center gap-3 self-start sm:self-auto">
          <button
            onClick={handleOpenAddModal}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#1a56db] hover:bg-[#1545b5] text-white font-bold text-xs sm:text-sm rounded-xl transition-all shadow-xs cursor-pointer active:scale-98"
          >
            <Plus className="w-4 h-4" />
            <span>+ Add Image</span>
          </button>
        </div>
      </div>

      {/* SEARCH AND CATEGORY FILTERS */}
      <div className="space-y-4">
        {/* Category Tabs: [ All ] [ Homepage ] [ Management ] [ News ] [ Careers ] [ Services ] [ Other ] */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin">
          {CATEGORIES.map((cat) => {
            const count =
              cat === 'All'
                ? mediaItems.length
                : mediaItems.filter((m) => {
                    if (cat === 'Services') return m.section === 'Services' || (m.section as string) === 'Products & Services';
                    if (cat === 'Other') return m.section === 'Other' || (m.section as string) === 'About Us';
                    return m.section === cat;
                  }).length;
            const isActive = selectedCategory === cat;

            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-colors flex items-center gap-2 cursor-pointer ${
                  isActive
                    ? 'bg-[#1a56db] text-white shadow-xs'
                    : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                <span>{cat}</span>
                <span
                  className={`px-1.5 py-0.2 rounded-md text-[10px] font-extrabold ${
                    isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search images by name, section, or description..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db]"
          />
        </div>
      </div>

      {/* MEDIA GRID */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-500">
            Showing {filteredItems.length} of {mediaItems.length} media assets
          </span>
        </div>

        {filteredItems.length === 0 ? (
          <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-blue-50 text-[#1a56db] mx-auto flex items-center justify-center">
              <ImageIcon className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-800">No images found</h3>
            <p className="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto">
              No media files matched your search query in "{selectedCategory}".
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs hover:shadow-md hover:border-[#1a56db]/40 transition-all flex flex-col justify-between group"
              >
                {/* Image Preview Container */}
                <div
                  onClick={() => setPreviewingItem(item)}
                  className="relative aspect-video w-full bg-slate-100 overflow-hidden cursor-pointer flex items-center justify-center"
                >
                  <img
                    src={item.url}
                    alt={item.altText}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = 'none';
                    }}
                  />
                  <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/30 transition-colors flex items-center justify-center">
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity bg-white/90 text-slate-900 text-xs font-bold px-3 py-1.5 rounded-lg shadow-sm flex items-center gap-1.5">
                      <Eye className="w-3.5 h-3.5 text-[#1a56db]" />
                      <span>Preview</span>
                    </span>
                  </div>

                  {/* Section Badge */}
                  <div className="absolute top-2.5 left-2.5">
                    <span className="bg-slate-900/80 backdrop-blur-xs text-white text-[10px] font-extrabold px-2.5 py-1 rounded-md uppercase tracking-wider">
                      {item.section}
                    </span>
                  </div>
                </div>

                {/* Info Container: Preview, Image name, Website section, Date added, Image dimensions, File size */}
                <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                  <div>
                    <h3
                      className="text-xs sm:text-sm font-bold text-slate-900 line-clamp-1 group-hover:text-[#1a56db] transition-colors"
                      title={item.name}
                    >
                      {item.name}
                    </h3>
                    <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                      <span>{item.dimensions}</span>
                      <span>{item.fileSize}</span>
                    </div>
                    <div className="text-[10px] text-slate-400 pt-0.5">
                      Added {item.dateAdded}
                    </div>
                  </div>

                  {/* Actions: [ Preview ] [ Replace ] [ Delete ] */}
                  <div className="pt-3 border-t border-slate-100 grid grid-cols-3 gap-1">
                    <button
                      type="button"
                      onClick={() => setPreviewingItem(item)}
                      className="py-1.5 px-2 rounded-lg bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-[#1a56db] text-xs font-bold border border-slate-200 hover:border-blue-200 transition-colors flex items-center justify-center gap-1 cursor-pointer"
                      title="Preview image"
                    >
                      <Eye className="w-3 h-3" />
                      <span>Preview</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenReplaceModal(item)}
                      className="py-1.5 px-2 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold border border-slate-200 transition-colors flex items-center justify-center gap-1 cursor-pointer"
                      title="Replace image from computer"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>Replace</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeletingItem(item)}
                      className="py-1.5 px-2 rounded-lg bg-slate-50 hover:bg-rose-50 text-slate-700 hover:text-rose-600 text-xs font-bold border border-slate-200 hover:border-rose-200 transition-colors flex items-center justify-center gap-1 cursor-pointer"
                      title="Delete image"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* PREVIEW MODAL */}
      {previewingItem && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-scaleUp">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#1a56db]">
                  {previewingItem.section}
                </span>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 truncate max-w-md">
                  {previewingItem.name}
                </h3>
              </div>
              <button
                onClick={() => setPreviewingItem(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-xl overflow-hidden bg-slate-100 border border-slate-200 max-h-96 flex items-center justify-center">
              <img
                src={previewingItem.url}
                alt={previewingItem.altText}
                className="max-w-full max-h-96 object-contain"
              />
            </div>

            <div className="bg-slate-50 rounded-xl p-3 text-xs space-y-1 text-slate-600 border border-slate-200">
              <div className="flex justify-between">
                <span className="font-semibold text-slate-500">Dimensions:</span>
                <span className="font-bold text-slate-800">{previewingItem.dimensions}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-slate-500">File Size:</span>
                <span className="font-bold text-slate-800">{previewingItem.fileSize}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-slate-500">Date Added:</span>
                <span className="font-bold text-slate-800">{previewingItem.dateAdded}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-slate-500">Alt Description:</span>
                <span className="font-bold text-slate-800 truncate max-w-xs">{previewingItem.altText}</span>
              </div>
            </div>

            <div className="flex items-center justify-end pt-2">
              <button
                type="button"
                onClick={() => setPreviewingItem(null)}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADD IMAGE MODAL (DIRECT FROM COMPUTER) */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-5 animate-scaleUp">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-blue-50 text-[#1a56db] rounded-lg">
                  <Plus className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 font-heading">
                  Add Image to Media Library
                </h3>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveNewImage} className="space-y-4">
              {/* COMPUTER FILE PICKER & AUTO-OPTIMIZATION */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">
                  Select Image File from Computer <span className="text-rose-500">*</span>
                </label>
                <input
                  type="file"
                  ref={addFileInputRef}
                  onChange={handleSelectAddFile}
                  accept="image/png, image/jpeg, image/webp, image/jpg"
                  className="hidden"
                />

                <div
                  onClick={() => addFileInputRef.current?.click()}
                  className="border-2 border-dashed border-blue-200 hover:border-[#1a56db] bg-blue-50/50 hover:bg-blue-50 rounded-2xl p-5 text-center cursor-pointer transition-colors space-y-2"
                >
                  <div className="w-10 h-10 rounded-full bg-blue-100 text-[#1a56db] mx-auto flex items-center justify-center">
                    <Upload className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-[#1a56db]">
                      Click to choose image from your computer
                    </span>
                    <p className="text-[11px] text-slate-500 pt-0.5">
                      JPEG, PNG, WebP. Automatically optimized & compressed maintaining aspect ratio.
                    </p>
                  </div>
                </div>

                {optimizedUpload && (
                  <div className="mt-3 p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-3">
                    <img
                      src={optimizedUpload.dataUrl}
                      alt="Preview"
                      className="w-12 h-12 rounded-lg object-cover bg-white"
                    />
                    <div className="text-xs space-y-0.5 flex-1 min-w-0">
                      <div className="font-bold text-slate-900 truncate">
                        {optimizedUpload.name}
                      </div>
                      <div className="text-[11px] text-emerald-700 font-medium">
                        Optimized: {optimizedUpload.dimensions} • {optimizedUpload.fileSize}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Image Label / Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. member_advisory_session.jpg"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Website Section Category <span className="text-rose-500">*</span>
                </label>
                <select
                  value={formSection}
                  onChange={(e) => setFormSection(e.target.value as MediaSectionCategory)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db] outline-none bg-white"
                >
                  <option value="Homepage">Homepage</option>
                  <option value="Management">Management</option>
                  <option value="News">News</option>
                  <option value="Careers">Careers</option>
                  <option value="Services">Services</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Alt Description (Accessibility)
                </label>
                <input
                  type="text"
                  value={formAltText}
                  onChange={(e) => setFormAltText(e.target.value)}
                  placeholder="Brief description of the image content"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db] outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!optimizedUpload && !formName.trim()}
                  className="px-5 py-2 bg-[#1a56db] hover:bg-[#1545b5] text-white font-bold text-xs sm:text-sm rounded-xl shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                >
                  Add to Library
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* REPLACE IMAGE MODAL */}
      {replacingItem && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-5 animate-scaleUp">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-blue-50 text-[#1a56db] rounded-lg">
                  <RefreshCw className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 font-heading">
                  Replace Image
                </h3>
              </div>
              <button
                onClick={() => setReplacingItem(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveReplaceImage} className="space-y-4">
              {/* CURRENT IMAGE PREVIEW */}
              <div className="aspect-video rounded-xl overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center">
                <img
                  src={optimizedUpload ? optimizedUpload.dataUrl : replacingItem.url}
                  alt={replacingItem.altText}
                  className="max-h-48 object-contain"
                />
              </div>

              {/* SELECT REPLACEMENT FROM COMPUTER */}
              <div>
                <input
                  type="file"
                  ref={replaceFileInputRef}
                  onChange={handleSelectReplaceFile}
                  accept="image/png, image/jpeg, image/webp, image/jpg"
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => replaceFileInputRef.current?.click()}
                  className="w-full py-2.5 px-4 bg-blue-50 hover:bg-blue-100 text-[#1a56db] font-bold text-xs sm:text-sm rounded-xl border border-blue-200 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                  <span>Choose Replacement from Computer</span>
                </button>
                {optimizedUpload && (
                  <p className="text-[11px] text-emerald-600 font-semibold text-center pt-1">
                    New file selected: {optimizedUpload.dimensions} ({optimizedUpload.fileSize})
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Image File Name
                </label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Website Section
                </label>
                <select
                  value={formSection}
                  onChange={(e) => setFormSection(e.target.value as MediaSectionCategory)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db] outline-none bg-white"
                >
                  <option value="Homepage">Homepage</option>
                  <option value="Management">Management</option>
                  <option value="News">News</option>
                  <option value="Careers">Careers</option>
                  <option value="Services">Services</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setReplacingItem(null)}
                  className="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#1a56db] hover:bg-[#1545b5] text-white font-bold text-xs sm:text-sm rounded-xl shadow-xs transition-colors cursor-pointer"
                >
                  Save Replacement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE MODAL */}
      {deletingItem && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-scaleUp">
            <div className="w-12 h-12 rounded-xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-900 font-heading">
                Delete Image from Media Library?
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 pt-1">
                Are you sure you want to remove <strong>{deletingItem.name}</strong> from the "{deletingItem.section}" media library?
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setDeletingItem(null)}
                className="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                Yes, Delete Image
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
