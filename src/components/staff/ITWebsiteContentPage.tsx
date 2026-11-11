import React, { useState, useRef } from 'react';
import {
  ArrowLeft,
  Globe,
  ArrowRight,
  Edit3,
  Check,
  RotateCcw,
  Save,
  Clock,
  FileText,
  Eye,
  Plus,
  Trash2,
  RefreshCw,
  MoveUp,
  MoveDown,
  Upload,
  Image as ImageIcon,
  Sparkles,
  Sliders,
  X,
  AlertTriangle,
} from 'lucide-react';
import {
  INITIAL_MOCK_WEBSITE_SECTIONS,
  WebsiteSectionContent,
  SectionImage,
} from '../../data/mockWebsiteContent';
import { optimizeImageFile, OptimizedImageResult } from '../../utils/imageOptimizer';

interface ITWebsiteContentPageProps {
  onNavigate: (path: string) => void;
}

export const ITWebsiteContentPage: React.FC<ITWebsiteContentPageProps> = ({ onNavigate }) => {
  const [sections, setSections] = useState<WebsiteSectionContent[]>(() => {
    try {
      const saved = sessionStorage.getItem('polymed_website_sections');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error(e);
    }
    return INITIAL_MOCK_WEBSITE_SECTIONS;
  });

  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);
  const [editingData, setEditingData] = useState<WebsiteSectionContent | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Image modals & file input refs
  const [previewingImage, setPreviewingImage] = useState<SectionImage | null>(null);
  const [replacingImageIndex, setReplacingImageIndex] = useState<number | null>(null);
  const [isOptimizing, setIsOptimizing] = useState(false);

  // Hidden file inputs
  const attachImageInputRef = useRef<HTMLInputElement>(null);
  const replaceImageInputRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const handleManageClick = (section: WebsiteSectionContent) => {
    setActiveSectionId(section.id);
    setEditingData(JSON.parse(JSON.stringify(section)));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToList = () => {
    setActiveSectionId(null);
    setEditingData(null);
  };

  const handleSaveSection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingData) return;

    const updated = sections.map((s) => {
      if (s.id === editingData.id) {
        return {
          ...editingData,
          lastUpdated: new Date().toISOString().split('T')[0],
        };
      }
      return s;
    });

    setSections(updated);
    try {
      sessionStorage.setItem('polymed_website_sections', JSON.stringify(updated));
    } catch (err) {
      console.error(err);
    }

    showToast(`Content & images for "${editingData.name}" saved successfully`);
    handleBackToList();
  };

  const handleResetToDefault = (sectionId: string) => {
    const original = INITIAL_MOCK_WEBSITE_SECTIONS.find((s) => s.id === sectionId);
    if (!original) return;

    if (editingData && editingData.id === sectionId) {
      setEditingData(JSON.parse(JSON.stringify(original)));
    }

    const updated = sections.map((s) => (s.id === sectionId ? JSON.parse(JSON.stringify(original)) : s));
    setSections(updated);
    try {
      sessionStorage.setItem('polymed_website_sections', JSON.stringify(updated));
    } catch (err) {
      console.error(err);
    }
    showToast(`Reset "${original.name}" to default settings`);
  };

  // Image Upload / Attach from Computer
  const handleAttachImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingData) return;

    setIsOptimizing(true);
    try {
      // Auto-detect and optimize image client-side maintaining aspect ratio
      const result: OptimizedImageResult = await optimizeImageFile(file, {
        maxWidth: editingData.id === 'home' ? 1920 : 1600,
        maxHeight: editingData.id === 'home' ? 1080 : 1200,
        quality: 0.88,
      });

      const currentImages = editingData.images || [];
      const newDisplayOrder = currentImages.length > 0
        ? Math.max(...currentImages.map((img) => img.displayOrder)) + 1
        : 1;

      const newImage: SectionImage = {
        id: `img-${Date.now()}`,
        name: result.name,
        url: result.dataUrl,
        altText: `${editingData.name} visual graphic`,
        displayOrder: newDisplayOrder,
        dimensions: result.dimensions,
        fileSize: result.fileSize,
        dateAdded: new Date().toISOString().split('T')[0],
      };

      setEditingData({
        ...editingData,
        images: [...currentImages, newImage],
      });

      showToast(
        result.wasResized
          ? `Image "${file.name}" attached & automatically optimized (${result.dimensions})`
          : `Image "${file.name}" attached successfully (${result.dimensions})`
      );
    } catch (err) {
      console.error(err);
      showToast('Failed to optimize image. Please select a valid JPEG/PNG file.');
    } finally {
      setIsOptimizing(false);
      if (attachImageInputRef.current) {
        attachImageInputRef.current.value = '';
      }
    }
  };

  // Image Replace from Computer
  const handleTriggerReplaceImage = (index: number) => {
    setReplacingImageIndex(index);
    if (replaceImageInputRef.current) {
      replaceImageInputRef.current.click();
    }
  };

  const handleReplaceImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingData || replacingImageIndex === null) return;

    setIsOptimizing(true);
    try {
      const result = await optimizeImageFile(file, {
        maxWidth: editingData.id === 'home' ? 1920 : 1600,
        maxHeight: editingData.id === 'home' ? 1080 : 1200,
        quality: 0.88,
      });

      const updatedImages = [...(editingData.images || [])];
      const existing = updatedImages[replacingImageIndex];

      if (existing) {
        updatedImages[replacingImageIndex] = {
          ...existing,
          name: result.name,
          url: result.dataUrl,
          dimensions: result.dimensions,
          fileSize: result.fileSize,
          dateAdded: new Date().toISOString().split('T')[0],
        };

        setEditingData({
          ...editingData,
          images: updatedImages,
        });

        showToast(`Image replaced with "${file.name}" (${result.dimensions})`);
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to replace image. Please check image format.');
    } finally {
      setIsOptimizing(false);
      setReplacingImageIndex(null);
      if (replaceImageInputRef.current) {
        replaceImageInputRef.current.value = '';
      }
    }
  };

  // Remove Image
  const handleRemoveImage = (index: number) => {
    if (!editingData || !editingData.images) return;
    const updated = editingData.images.filter((_, i) => i !== index);
    // Recalculate display order
    const reordered = updated.map((img, i) => ({
      ...img,
      displayOrder: i + 1,
    }));
    setEditingData({
      ...editingData,
      images: reordered,
    });
    showToast('Image removed from section');
  };

  // Move Image Order Up
  const handleMoveImageUp = (index: number) => {
    if (!editingData || !editingData.images || index === 0) return;
    const current = [...editingData.images];
    const temp = current[index];
    current[index] = current[index - 1];
    current[index - 1] = temp;

    // Reset display orders to sequence 1, 2, 3...
    const normalized = current.map((img, i) => ({
      ...img,
      displayOrder: i + 1,
    }));

    setEditingData({
      ...editingData,
      images: normalized,
    });
    showToast(`Reordered image to position #${index}`);
  };

  // Move Image Order Down
  const handleMoveImageDown = (index: number) => {
    if (!editingData || !editingData.images || index === editingData.images.length - 1) return;
    const current = [...editingData.images];
    const temp = current[index];
    current[index] = current[index + 1];
    current[index + 1] = temp;

    const normalized = current.map((img, i) => ({
      ...img,
      displayOrder: i + 1,
    }));

    setEditingData({
      ...editingData,
      images: normalized,
    });
    showToast(`Reordered image to position #${index + 2}`);
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-7xl mx-auto pb-12">
      {/* HIDDEN FILE INPUTS */}
      <input
        type="file"
        ref={attachImageInputRef}
        onChange={handleAttachImageFile}
        accept="image/png, image/jpeg, image/webp, image/jpg"
        className="hidden"
      />
      <input
        type="file"
        ref={replaceImageInputRef}
        onChange={handleReplaceImageFile}
        accept="image/png, image/jpeg, image/webp, image/jpg"
        className="hidden"
      />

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
            onClick={() => {
              if (activeSectionId) {
                handleBackToList();
              } else {
                onNavigate('/staff/it');
              }
            }}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#1a56db] hover:text-[#1545b5] bg-blue-50 hover:bg-blue-100/80 px-3.5 py-2 rounded-xl border border-blue-200/80 transition-colors cursor-pointer mb-3"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{activeSectionId ? 'Back to All Sections' : 'Back to IT Dashboard'}</span>
          </button>

          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-50 text-[#1a56db] rounded-xl border border-blue-200 shrink-0">
              <Globe className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-heading">
                Website Content
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 font-medium pt-0.5">
                Manage editable text and images across the Polymed SACCO website.
              </p>
            </div>
          </div>
        </div>

        {/* TOP STATUS BADGE */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="bg-white border border-slate-200 px-4 py-2.5 rounded-xl shadow-2xs flex items-center gap-3">
            <Edit3 className="w-5 h-5 text-[#1a56db]" />
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                Editable Pages
              </span>
              <span className="text-sm font-black text-slate-900">
                {sections.length} Managed Sections
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* VIEW 1: SECTION LIST CARDS */}
      {!activeSectionId && (
        <div className="space-y-6">
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900 font-heading">
                Website Sections
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Select a section to customize headers, text content, hero slider banners, and attached images.
              </p>
            </div>
            <span className="text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1 rounded-lg self-start sm:self-auto">
              {sections.length} Sections
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {sections.map((section) => (
              <div
                key={section.id}
                onClick={() => handleManageClick(section)}
                className="bg-white border border-slate-200 hover:border-[#1a56db]/50 rounded-2xl p-6 shadow-xs hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-[#1a56db] group-hover:scale-105 transition-transform">
                      {section.id === 'home' ? (
                        <Sliders className="w-5 h-5" />
                      ) : (
                        <FileText className="w-5 h-5" />
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-400 font-medium">
                      <Clock className="w-3.5 h-3.5" />
                      <span>Updated {section.lastUpdated}</span>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-bold text-slate-900 group-hover:text-[#1a56db] transition-colors font-heading">
                        {section.name}
                      </h3>
                      {section.id === 'home' && (
                        <span className="text-[10px] font-extrabold px-2 py-0.5 bg-blue-100 text-[#1a56db] rounded-full">
                          Hero Slider
                        </span>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pt-1">
                      {section.shortDescription}
                    </p>
                  </div>

                  {/* Thumbnail / Image count preview */}
                  <div className="pt-2 flex items-center gap-2">
                    <div className="flex -space-x-2 overflow-hidden py-1">
                      {(section.images || []).slice(0, 3).map((img, i) => (
                        <img
                          key={img.id || i}
                          src={img.url}
                          alt=""
                          className="inline-block h-7 w-7 rounded-lg ring-2 ring-white object-cover bg-slate-100"
                        />
                      ))}
                    </div>
                    <span className="text-[11px] font-bold text-slate-500">
                      {section.images?.length || 0} {section.images?.length === 1 ? 'image' : 'images'}
                    </span>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-[#1a56db]">
                  <span>Manage</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VIEW 2: SECTION EDITOR (TEXT & IMAGES) */}
      {activeSectionId && editingData && (
        <div className="space-y-6">
          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-md bg-blue-50 text-[#1a56db] text-xs font-black uppercase">
                  Section Editor
                </span>
                <span className="text-slate-400">•</span>
                <span className="text-xs text-slate-500 font-medium">
                  Last saved: {editingData.lastUpdated}
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 font-heading pt-1">
                Editing: {editingData.name} Section
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleResetToDefault(editingData.id)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
                title="Reset to default content"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset to Default</span>
              </button>
            </div>
          </div>

          <form onSubmit={handleSaveSection} className="space-y-6">
            
            {/* ========================================================================= */}
            {/* SECTION A: IMAGE MANAGEMENT AREA (HERO SLIDER OR ATTACHED IMAGES) */}
            {/* ========================================================================= */}
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <ImageIcon className="w-5 h-5 text-[#1a56db]" />
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 font-heading">
                      {editingData.id === 'home' ? 'Hero / Slider Images' : 'Attached Section Images'}
                    </h3>
                  </div>
                  <p className="text-xs text-slate-500 font-medium pt-0.5">
                    {editingData.id === 'home'
                      ? 'Manage images for the homepage hero carousel. Set display sequence to control slider appearance order.'
                      : 'Attach photos from your computer. Oversized images are automatically resized and compressed.'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => attachImageInputRef.current?.click()}
                  disabled={isOptimizing}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-50 hover:bg-blue-100 text-[#1a56db] font-bold text-xs sm:text-sm rounded-xl border border-blue-200/80 transition-all cursor-pointer active:scale-98 disabled:opacity-50 shrink-0"
                >
                  <Upload className="w-4 h-4" />
                  <span>{isOptimizing ? 'Optimizing...' : '[ Attach Image ]'}</span>
                </button>
              </div>

              {/* IMAGE LIST / SLIDER CARDS */}
              {(!editingData.images || editingData.images.length === 0) ? (
                <div className="border border-dashed border-slate-300 rounded-2xl p-8 text-center space-y-3 bg-slate-50/50">
                  <div className="w-10 h-10 rounded-full bg-blue-50 text-[#1a56db] mx-auto flex items-center justify-center">
                    <ImageIcon className="w-5 h-5" />
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 font-medium">
                    No images attached to this section yet.
                  </p>
                  <button
                    type="button"
                    onClick={() => attachImageInputRef.current?.click()}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-[#1a56db] text-white text-xs font-bold rounded-xl shadow-xs hover:bg-[#1545b5] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Select Image from Computer</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-600">
                      {editingData.images.length} {editingData.images.length === 1 ? 'image' : 'images'} configured
                    </span>
                    <span className="text-[11px] text-slate-400 font-medium">
                      Display Order controls public presentation sequence
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {editingData.images.map((img, index) => (
                      <div
                        key={img.id || index}
                        className="bg-slate-50/80 border border-slate-200 rounded-2xl p-4 space-y-3 flex flex-col justify-between relative group hover:border-[#1a56db]/40 transition-all"
                      >
                        {/* Display Order Badge (#1, #2, #3...) and Up/Down controls */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-lg px-2 py-1 shadow-2xs">
                            <span className="text-[11px] font-extrabold text-[#1a56db]">
                              Display Order: #{img.displayOrder || index + 1}
                            </span>
                          </div>

                          {/* Move up / down */}
                          <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-lg p-0.5">
                            <button
                              type="button"
                              onClick={() => handleMoveImageUp(index)}
                              disabled={index === 0}
                              title="Move Up in Slider Order"
                              className="p-1 text-slate-500 hover:text-[#1a56db] disabled:opacity-20 cursor-pointer"
                            >
                              <MoveUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMoveImageDown(index)}
                              disabled={index === editingData.images.length - 1}
                              title="Move Down in Slider Order"
                              className="p-1 text-slate-500 hover:text-[#1a56db] disabled:opacity-20 cursor-pointer"
                            >
                              <MoveDown className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Image Preview Thumbnail */}
                        <div
                          onClick={() => setPreviewingImage(img)}
                          className="aspect-video w-full rounded-xl overflow-hidden bg-slate-200 border border-slate-200 relative cursor-pointer group/thumb"
                        >
                          <img
                            src={img.url}
                            alt={img.altText || ''}
                            className="w-full h-full object-cover group-hover/thumb:scale-105 transition-transform duration-300"
                            onError={(e) => {
                              (e.target as HTMLElement).style.display = 'none';
                            }}
                          />
                          <div className="absolute inset-0 bg-slate-900/0 group-hover/thumb:bg-slate-900/30 transition-colors flex items-center justify-center">
                            <span className="opacity-0 group-hover/thumb:opacity-100 transition-opacity bg-white/90 text-slate-900 text-xs font-bold px-2.5 py-1 rounded-md shadow-xs flex items-center gap-1">
                              <Eye className="w-3 h-3 text-[#1a56db]" />
                              <span>Preview</span>
                            </span>
                          </div>
                        </div>

                        {/* Image Metadata */}
                        <div className="space-y-1">
                          <div className="text-xs font-bold text-slate-900 truncate" title={img.name}>
                            {img.name}
                          </div>
                          <div className="flex items-center justify-between text-[11px] text-slate-500">
                            <span>{img.dimensions || 'Fitted'}</span>
                            <span>{img.fileSize || 'Optimized'}</span>
                          </div>
                        </div>

                        {/* Actions: [ Preview ] [ Replace ] [ Remove ] */}
                        <div className="pt-2 border-t border-slate-200/80 grid grid-cols-3 gap-1">
                          <button
                            type="button"
                            onClick={() => setPreviewingImage(img)}
                            className="py-1.5 px-2 rounded-lg bg-white hover:bg-blue-50 text-slate-700 hover:text-[#1a56db] text-xs font-bold border border-slate-200 transition-colors flex items-center justify-center gap-1 cursor-pointer"
                            title="Preview image"
                          >
                            <Eye className="w-3 h-3" />
                            <span>Preview</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleTriggerReplaceImage(index)}
                            className="py-1.5 px-2 rounded-lg bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold border border-slate-200 transition-colors flex items-center justify-center gap-1 cursor-pointer"
                            title="Replace image from computer"
                          >
                            <RefreshCw className="w-3 h-3" />
                            <span>Replace</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleRemoveImage(index)}
                            className="py-1.5 px-2 rounded-lg bg-white hover:bg-rose-50 text-slate-700 hover:text-rose-600 text-xs font-bold border border-slate-200 hover:border-rose-200 transition-colors flex items-center justify-center gap-1 cursor-pointer"
                            title="Remove image"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* ========================================================================= */}
            {/* SECTION B: TEXT FIELDS */}
            {/* ========================================================================= */}
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-6">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-base sm:text-lg font-bold text-slate-900 font-heading">
                  Text Content & Call-to-Actions
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  Update primary headlines, paragraph copy, and button labels for the public website.
                </p>
              </div>

              {/* HEADING FIELD */}
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1.5">
                  Heading <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={editingData.heading}
                  onChange={(e) => setEditingData({ ...editingData, heading: e.target.value })}
                  placeholder="Main page or section heading"
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db] outline-none"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  Primary title displayed prominently at the top of the {editingData.name} section.
                </p>
              </div>

              {/* DESCRIPTION FIELD */}
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1.5">
                  Description <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={3}
                  required
                  value={editingData.description}
                  onChange={(e) => setEditingData({ ...editingData, description: e.target.value })}
                  placeholder="Brief introductory summary"
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm text-slate-800 focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db] outline-none leading-relaxed"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  Supporting descriptive paragraph directly beneath the main heading.
                </p>
              </div>

              {/* BUTTON TEXT FIELD */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1.5">
                    Button Text <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editingData.buttonText}
                    onChange={(e) => setEditingData({ ...editingData, buttonText: e.target.value })}
                    placeholder="e.g. Join Polymed SACCO"
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm font-medium text-slate-800 focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db] outline-none"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">
                    Call-to-action button label.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1.5">
                    Secondary Sub-Heading (Optional)
                  </label>
                  <input
                    type="text"
                    value={editingData.secondaryHeading || ''}
                    onChange={(e) => setEditingData({ ...editingData, secondaryHeading: e.target.value })}
                    placeholder="e.g. Key Features & Benefits"
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm font-medium text-slate-800 focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db] outline-none"
                  />
                </div>
              </div>

              {/* SECTION TEXT FIELD */}
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1.5">
                  Section Text (Body Content) <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={4}
                  required
                  value={editingData.sectionText}
                  onChange={(e) => setEditingData({ ...editingData, sectionText: e.target.value })}
                  placeholder="Detailed body text for this section"
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm text-slate-800 focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db] outline-none leading-relaxed"
                />
              </div>

              {/* SECONDARY TEXT */}
              {editingData.secondaryText !== undefined && (
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1.5">
                    Secondary Body Text (Sub-Feature Details)
                  </label>
                  <textarea
                    rows={3}
                    value={editingData.secondaryText || ''}
                    onChange={(e) => setEditingData({ ...editingData, secondaryText: e.target.value })}
                    placeholder="Supporting details or notes"
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm text-slate-800 focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db] outline-none leading-relaxed"
                  />
                </div>
              )}

              {/* EDITING CONTROLS */}
              <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={handleBackToList}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Cancel / Discard Changes
                </button>

                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <button
                    type="submit"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-[#1a56db] hover:bg-[#1545b5] text-white font-bold text-xs sm:text-sm rounded-xl shadow-xs transition-colors cursor-pointer active:scale-98"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save Changes</span>
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* PREVIEW IMAGE MODAL */}
      {previewingImage && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-scaleUp">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#1a56db]">
                  Display Order #{previewingImage.displayOrder}
                </span>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 truncate max-w-md">
                  {previewingImage.name}
                </h3>
              </div>
              <button
                onClick={() => setPreviewingImage(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-xl overflow-hidden bg-slate-100 border border-slate-200 max-h-96 flex items-center justify-center">
              <img
                src={previewingImage.url}
                alt={previewingImage.altText || ''}
                className="max-w-full max-h-96 object-contain"
              />
            </div>

            <div className="bg-slate-50 rounded-xl p-3 text-xs space-y-1 text-slate-600 border border-slate-200">
              <div className="flex justify-between">
                <span className="font-semibold text-slate-500">Dimensions:</span>
                <span className="font-bold text-slate-800">{previewingImage.dimensions || 'Fitted'}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-slate-500">File Size:</span>
                <span className="font-bold text-slate-800">{previewingImage.fileSize || 'Optimized'}</span>
              </div>
              {previewingImage.dateAdded && (
                <div className="flex justify-between">
                  <span className="font-semibold text-slate-500">Date Added:</span>
                  <span className="font-bold text-slate-800">{previewingImage.dateAdded}</span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end pt-2">
              <button
                type="button"
                onClick={() => setPreviewingImage(null)}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
