import React, { useState, useRef } from 'react';
import {
  ArrowLeft,
  FileText,
  Plus,
  Search,
  Eye,
  RefreshCw,
  Trash2,
  X,
  Check,
  Upload,
  AlertTriangle,
  MoveUp,
  MoveDown,
  Download,
  Edit2,
  FileCheck,
  Sparkles,
} from 'lucide-react';
import {
  INITIAL_MOCK_FORM_DOCUMENTS,
  FormDocumentItem,
  FormDocumentCategory,
  FormDocumentStatus,
} from '../../data/mockFormsDownloads';
import { formatBytes } from '../../utils/imageOptimizer';

interface ITFormsDownloadsPageProps {
  onNavigate: (path: string) => void;
}

const CATEGORIES: ('All' | FormDocumentCategory)[] = [
  'All',
  'Membership',
  'KYC',
  'Loans',
  'Mobile Banking',
  'Other',
];

export const ITFormsDownloadsPage: React.FC<ITFormsDownloadsPageProps> = ({ onNavigate }) => {
  const [documents, setDocuments] = useState<FormDocumentItem[]>(() => {
    try {
      const saved = sessionStorage.getItem('polymed_forms_downloads');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error(e);
    }
    return INITIAL_MOCK_FORM_DOCUMENTS;
  });

  const saveDocuments = (updated: FormDocumentItem[]) => {
    setDocuments(updated);
    try {
      sessionStorage.setItem('polymed_forms_downloads', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  };

  const [selectedCategory, setSelectedCategory] = useState<'All' | FormDocumentCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modals
  const [previewingDoc, setPreviewingDoc] = useState<FormDocumentItem | null>(null);
  const [editingDoc, setEditingDoc] = useState<FormDocumentItem | null>(null);
  const [replacingDoc, setReplacingDoc] = useState<FormDocumentItem | null>(null);
  const [deletingDoc, setDeletingDoc] = useState<FormDocumentItem | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Form states for Add / Edit
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState<FormDocumentCategory>('Membership');
  const [formStatus, setFormStatus] = useState<FormDocumentStatus>('Active');
  const [formDescription, setFormDescription] = useState('');
  const [formDisplayOrder, setFormDisplayOrder] = useState<number>(1);
  const [selectedFileObj, setSelectedFileObj] = useState<{
    file: File;
    name: string;
    size: string;
    type: 'PDF' | 'DOCX' | 'XLSX' | 'ZIP';
    dataUrl?: string;
  } | null>(null);

  // File input refs
  const addFileInputRef = useRef<HTMLInputElement>(null);
  const replaceFileInputRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const filteredDocs = documents
    .filter((doc) => {
      const matchesCat =
        selectedCategory === 'All' ||
        doc.category === selectedCategory ||
        (selectedCategory === 'Membership' && (doc.category as string) === 'Membership Forms') ||
        (selectedCategory === 'KYC' && (doc.category as string) === 'KYC Forms') ||
        (selectedCategory === 'Loans' && (doc.category as string) === 'Loan Forms') ||
        (selectedCategory === 'Mobile Banking' && (doc.category as string) === 'Mobile Banking Forms') ||
        (selectedCategory === 'Other' && (doc.category as string) === 'Other Documents');
      const matchesSearch =
        doc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doc.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doc.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCat && matchesSearch;
    })
    .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));

  // Determine file type from extension
  const parseFileType = (fileName: string): 'PDF' | 'DOCX' | 'XLSX' | 'ZIP' => {
    const ext = fileName.split('.').pop()?.toUpperCase();
    if (ext === 'DOC' || ext === 'DOCX') return 'DOCX';
    if (ext === 'XLS' || ext === 'XLSX' || ext === 'CSV') return 'XLSX';
    if (ext === 'ZIP' || ext === 'RAR') return 'ZIP';
    return 'PDF';
  };

  // Open Add Document Modal
  const handleOpenAddModal = () => {
    setFormName('');
    setFormCategory(selectedCategory === 'All' ? 'Membership' : selectedCategory);
    setFormStatus('Active');
    setFormDescription('');
    setSelectedFileObj(null);
    const maxOrder = documents.length > 0 ? Math.max(...documents.map((d) => d.displayOrder || 0)) : 0;
    setFormDisplayOrder(maxOrder + 1);
    setIsAddModalOpen(true);
  };

  // Handle Add Document File Selection from Computer
  const handleSelectAddFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileType = parseFileType(file.name);
    const sizeStr = formatBytes(file.size);

    setSelectedFileObj({
      file,
      name: file.name,
      size: sizeStr,
      type: fileType,
    });

    if (!formName.trim()) {
      setFormName(file.name);
    }
    showToast(`Loaded "${file.name}" (${sizeStr})`);
  };

  // Submit Add Document
  const handleSaveNewDocument = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;

    const newDoc: FormDocumentItem = {
      id: `doc-${Date.now()}`,
      name: formName.trim(),
      category: formCategory,
      fileType: selectedFileObj ? selectedFileObj.type : parseFileType(formName),
      dateUpdated: new Date().toISOString().split('T')[0],
      status: formStatus,
      fileSize: selectedFileObj ? selectedFileObj.size : '450 KB',
      downloadsCount: 0,
      displayOrder: formDisplayOrder || documents.length + 1,
      description: formDescription.trim() || 'Official Polymed SACCO downloadable form.',
    };

    saveDocuments([...documents, newDoc]);
    setIsAddModalOpen(false);
    showToast(`Added document "${newDoc.name}" to ${newDoc.category}`);
  };

  // Open Edit Document Modal
  const handleOpenEditModal = (doc: FormDocumentItem) => {
    setEditingDoc(doc);
    setFormName(doc.name);
    setFormCategory(
      (doc.category.startsWith('Membership') ? 'Membership' :
       doc.category.startsWith('KYC') ? 'KYC' :
       doc.category.startsWith('Loan') ? 'Loans' :
       doc.category.startsWith('Mobile') ? 'Mobile Banking' :
       'Other') as FormDocumentCategory
    );
    setFormStatus(doc.status);
    setFormDescription(doc.description);
    setFormDisplayOrder(doc.displayOrder || 1);
  };

  // Submit Edit Document
  const handleSaveEditDocument = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDoc) return;

    const updated = documents.map((d) => {
      if (d.id === editingDoc.id) {
        return {
          ...d,
          name: formName.trim() || d.name,
          category: formCategory,
          status: formStatus,
          description: formDescription.trim() || d.description,
          displayOrder: formDisplayOrder,
          fileType: parseFileType(formName.trim() || d.name),
          dateUpdated: new Date().toISOString().split('T')[0],
        };
      }
      return d;
    });

    saveDocuments(updated);
    setEditingDoc(null);
    showToast(`Updated document details for "${formName}"`);
  };

  // Open Replace Modal
  const handleOpenReplaceModal = (doc: FormDocumentItem) => {
    setReplacingDoc(doc);
    setSelectedFileObj(null);
  };

  // Handle Replace File Selection from Computer
  const handleSelectReplaceFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !replacingDoc) return;

    const fileType = parseFileType(file.name);
    const sizeStr = formatBytes(file.size);

    setSelectedFileObj({
      file,
      name: file.name,
      size: sizeStr,
      type: fileType,
    });
    showToast(`Selected replacement file: "${file.name}" (${sizeStr})`);
  };

  // Submit Replace Document
  const handleSaveReplaceDocument = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replacingDoc || !selectedFileObj) return;

    const updated = documents.map((d) => {
      if (d.id === replacingDoc.id) {
        return {
          ...d,
          name: selectedFileObj.name,
          fileType: selectedFileObj.type,
          fileSize: selectedFileObj.size,
          dateUpdated: new Date().toISOString().split('T')[0],
        };
      }
      return d;
    });

    saveDocuments(updated);
    setReplacingDoc(null);
    showToast(`Replaced PDF/document for "${replacingDoc.name}" with "${selectedFileObj.name}"`);
  };

  // Submit Delete Document
  const handleConfirmDelete = () => {
    if (!deletingDoc) return;
    const updated = documents.filter((d) => d.id !== deletingDoc.id);
    saveDocuments(updated);
    showToast(`Deleted "${deletingDoc.name}"`);
    setDeletingDoc(null);
  };

  // Move Display Order Up (in current filtered list or global)
  const handleMoveUp = (doc: FormDocumentItem) => {
    const sorted = [...documents].sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
    const currentIndex = sorted.findIndex((d) => d.id === doc.id);
    if (currentIndex <= 0) return;

    const prevDoc = sorted[currentIndex - 1];
    const tempOrder = doc.displayOrder || currentIndex + 1;
    doc.displayOrder = prevDoc.displayOrder || currentIndex;
    prevDoc.displayOrder = tempOrder;

    saveDocuments([...sorted]);
    showToast(`Moved "${doc.name}" up to position #${doc.displayOrder}`);
  };

  // Move Display Order Down
  const handleMoveDown = (doc: FormDocumentItem) => {
    const sorted = [...documents].sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
    const currentIndex = sorted.findIndex((d) => d.id === doc.id);
    if (currentIndex >= sorted.length - 1) return;

    const nextDoc = sorted[currentIndex + 1];
    const tempOrder = doc.displayOrder || currentIndex + 1;
    doc.displayOrder = nextDoc.displayOrder || currentIndex + 2;
    nextDoc.displayOrder = tempOrder;

    saveDocuments([...sorted]);
    showToast(`Moved "${doc.name}" down to position #${doc.displayOrder}`);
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
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-heading">
                Forms & Downloads
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 font-medium pt-0.5">
                Upload and manage downloadable member PDF documents and application forms.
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
            <span>+ Add Document</span>
          </button>
        </div>
      </div>

      {/* SEARCH AND CATEGORY FILTERS */}
      <div className="space-y-4">
        {/* Category Tabs: [ All ] [ Membership ] [ KYC ] [ Loans ] [ Mobile Banking ] [ Other ] */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin">
          {CATEGORIES.map((cat) => {
            const count =
              cat === 'All'
                ? documents.length
                : documents.filter((d) => {
                    if (cat === 'Membership') return d.category === 'Membership' || (d.category as string) === 'Membership Forms';
                    if (cat === 'KYC') return d.category === 'KYC' || (d.category as string) === 'KYC Forms';
                    if (cat === 'Loans') return d.category === 'Loans' || (d.category as string) === 'Loan Forms';
                    if (cat === 'Mobile Banking') return d.category === 'Mobile Banking' || (d.category as string) === 'Mobile Banking Forms';
                    if (cat === 'Other') return d.category === 'Other' || (d.category as string) === 'Other Documents';
                    return d.category === cat;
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
            placeholder="Search documents by name, category, or description..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db]"
          />
        </div>
      </div>

      {/* DOCUMENT LIST CARDS */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-500">
            Showing {filteredDocs.length} of {documents.length} downloadable documents
          </span>
          <span className="text-[11px] text-slate-400 font-medium">
            Use Display Order controls to position items on the public download portal
          </span>
        </div>

        {filteredDocs.length === 0 ? (
          <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-blue-50 text-[#1a56db] mx-auto flex items-center justify-center">
              <FileText className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-800">No documents found</h3>
            <p className="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto">
              No files match your search query in "{selectedCategory}".
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredDocs.map((doc, idx) => (
              <div
                key={doc.id}
                className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-2xs hover:shadow-xs hover:border-[#1a56db]/30 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                {/* Left: Display Order Badge, File Icon & Info */}
                <div className="flex items-start gap-3.5 flex-1 min-w-0">
                  {/* Display Order Controls */}
                  <div className="flex flex-col items-center justify-center bg-slate-50 border border-slate-200 rounded-xl p-1.5 shrink-0">
                    <span className="text-[10px] font-black text-[#1a56db] uppercase">
                      #{doc.displayOrder || idx + 1}
                    </span>
                    <div className="flex items-center gap-0.5 mt-1">
                      <button
                        type="button"
                        onClick={() => handleMoveUp(doc)}
                        title="Move Up in Download Order"
                        className="p-1 text-slate-500 hover:text-[#1a56db] hover:bg-slate-200 rounded cursor-pointer"
                      >
                        <MoveUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveDown(doc)}
                        title="Move Down in Download Order"
                        className="p-1 text-slate-500 hover:text-[#1a56db] hover:bg-slate-200 rounded cursor-pointer"
                      >
                        <MoveDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* File Type Icon */}
                  <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-[#1a56db] font-black text-xs shrink-0">
                    {doc.fileType || 'PDF'}
                  </div>

                  {/* Document Attributes: Name, Category, Date Added, File Size, Status, Description */}
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3
                        className="text-sm sm:text-base font-bold text-slate-900 truncate"
                        title={doc.name}
                      >
                        {doc.name}
                      </h3>
                      <span className="bg-blue-50 text-[#1a56db] text-[10px] font-extrabold px-2 py-0.5 rounded-md border border-blue-100">
                        {doc.category}
                      </span>
                      <span
                        className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md ${
                          doc.status === 'Active'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-slate-100 text-slate-600 border border-slate-200'
                        }`}
                      >
                        {doc.status}
                      </span>
                    </div>

                    <p className="text-xs text-slate-500 line-clamp-1">
                      {doc.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400 font-medium pt-0.5">
                      <span>Size: {doc.fileSize}</span>
                      <span>•</span>
                      <span>Date Added: {doc.dateUpdated}</span>
                      <span>•</span>
                      <span>Downloads: {doc.downloadsCount}</span>
                    </div>
                  </div>
                </div>

                {/* Right: Actions [ View ] [ Replace ] [ Edit ] [ Delete ] */}
                <div className="flex items-center gap-1.5 self-end md:self-center shrink-0 border-t md:border-t-0 pt-3 md:pt-0 border-slate-100">
                  <button
                    type="button"
                    onClick={() => setPreviewingDoc(doc)}
                    className="py-1.5 px-2.5 rounded-xl bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-[#1a56db] text-xs font-bold border border-slate-200 hover:border-blue-200 transition-colors flex items-center gap-1.5 cursor-pointer"
                    title="View Document Details"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenReplaceModal(doc)}
                    className="py-1.5 px-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold border border-slate-200 transition-colors flex items-center gap-1.5 cursor-pointer"
                    title="Replace PDF/File directly from computer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Replace</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenEditModal(doc)}
                    className="py-1.5 px-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold border border-slate-200 transition-colors flex items-center gap-1.5 cursor-pointer"
                    title="Edit Title & Category"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeletingDoc(doc)}
                    className="py-1.5 px-2.5 rounded-xl bg-slate-50 hover:bg-rose-50 text-slate-700 hover:text-rose-600 text-xs font-bold border border-slate-200 hover:border-rose-200 transition-colors flex items-center gap-1.5 cursor-pointer"
                    title="Delete document"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* VIEW MODAL */}
      {previewingDoc && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-scaleUp">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#1a56db] flex items-center justify-center font-bold text-xs">
                  {previewingDoc.fileType}
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#1a56db]">
                    {previewingDoc.category} • Display Order #{previewingDoc.displayOrder}
                  </span>
                  <h3 className="text-base font-bold text-slate-900 truncate max-w-xs sm:max-w-sm">
                    {previewingDoc.name}
                  </h3>
                </div>
              </div>
              <button
                onClick={() => setPreviewingDoc(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500 font-medium">Document Name:</span>
                  <span className="font-bold text-slate-900 text-right max-w-xs">{previewingDoc.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-medium">Category:</span>
                  <span className="font-bold text-slate-900">{previewingDoc.category}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-medium">File Size:</span>
                  <span className="font-bold text-slate-900">{previewingDoc.fileSize}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-medium">Date Updated:</span>
                  <span className="font-bold text-slate-900">{previewingDoc.dateUpdated}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-medium">Status:</span>
                  <span className="font-bold text-emerald-600">{previewingDoc.status}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-medium">Total Downloads:</span>
                  <span className="font-bold text-slate-900">{previewingDoc.downloadsCount}</span>
                </div>
              </div>

              <div>
                <span className="text-xs font-bold text-slate-700 block mb-1">Description:</span>
                <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200 leading-relaxed">
                  {previewingDoc.description}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setPreviewingDoc(null)}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADD DOCUMENT MODAL (DIRECT FROM COMPUTER) */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-5 animate-scaleUp">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-blue-50 text-[#1a56db] rounded-lg">
                  <Plus className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 font-heading">
                  Upload New Document
                </h3>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveNewDocument} className="space-y-4">
              {/* SELECT FILE FROM COMPUTER */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">
                  Select Document / PDF from Computer <span className="text-rose-500">*</span>
                </label>
                <input
                  type="file"
                  ref={addFileInputRef}
                  onChange={handleSelectAddFile}
                  accept=".pdf,.docx,.doc,.xlsx,.xls,.zip"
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
                      Click to choose document file from your computer
                    </span>
                    <p className="text-[11px] text-slate-500 pt-0.5">
                      PDF, DOCX, XLSX, or ZIP. File size & format detected automatically.
                    </p>
                  </div>
                </div>

                {selectedFileObj && (
                  <div className="mt-3 p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-black text-xs">
                      {selectedFileObj.type}
                    </div>
                    <div className="text-xs space-y-0.5 flex-1 min-w-0">
                      <div className="font-bold text-slate-900 truncate">
                        {selectedFileObj.name}
                      </div>
                      <div className="text-[11px] text-emerald-700 font-medium">
                        Size: {selectedFileObj.size}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Document Title / File Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. Polymed_Member_Application_Form_2026.pdf"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db] outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Category <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as FormDocumentCategory)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db] outline-none bg-white"
                  >
                    <option value="Membership">Membership</option>
                    <option value="KYC">KYC</option>
                    <option value="Loans">Loans</option>
                    <option value="Mobile Banking">Mobile Banking</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Status
                  </label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as FormDocumentStatus)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db] outline-none bg-white"
                  >
                    <option value="Active">Active</option>
                    <option value="Draft">Draft</option>
                    <option value="Archived">Archived</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Description / Member Instructions
                </label>
                <textarea
                  rows={2}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Brief note describing purpose or submission guidelines"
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
                  disabled={!formName.trim()}
                  className="px-5 py-2 bg-[#1a56db] hover:bg-[#1545b5] text-white font-bold text-xs sm:text-sm rounded-xl shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                >
                  Save & Publish Form
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT DOCUMENT MODAL */}
      {editingDoc && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-5 animate-scaleUp">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-blue-50 text-[#1a56db] rounded-lg">
                  <Edit2 className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 font-heading">
                  Edit Document Metadata
                </h3>
              </div>
              <button
                onClick={() => setEditingDoc(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditDocument} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Document Title / File Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db] outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Category (Editable) <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as FormDocumentCategory)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db] outline-none bg-white"
                  >
                    <option value="Membership">Membership</option>
                    <option value="KYC">KYC</option>
                    <option value="Loans">Loans</option>
                    <option value="Mobile Banking">Mobile Banking</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Status
                  </label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as FormDocumentStatus)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db] outline-none bg-white"
                  >
                    <option value="Active">Active</option>
                    <option value="Draft">Draft</option>
                    <option value="Archived">Archived</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Display Order (#)
                </label>
                <input
                  type="number"
                  min="1"
                  value={formDisplayOrder}
                  onChange={(e) => setFormDisplayOrder(parseInt(e.target.value) || 1)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Description / Purpose
                </label>
                <textarea
                  rows={2}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db] outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setEditingDoc(null)}
                  className="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#1a56db] hover:bg-[#1545b5] text-white font-bold text-xs sm:text-sm rounded-xl shadow-xs transition-colors cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* REPLACE DOCUMENT FILE MODAL */}
      {replacingDoc && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-5 animate-scaleUp">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-blue-50 text-[#1a56db] rounded-lg">
                  <RefreshCw className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 font-heading">
                  Replace Document File
                </h3>
              </div>
              <button
                onClick={() => setReplacingDoc(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveReplaceDocument} className="space-y-4">
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
                <span className="font-semibold text-slate-500">Currently published file:</span>
                <div className="font-bold text-slate-900 truncate">{replacingDoc.name}</div>
                <div className="text-[11px] text-slate-500">{replacingDoc.fileSize} • {replacingDoc.category}</div>
              </div>

              {/* SELECT REPLACEMENT FROM COMPUTER */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1.5">
                  Select Replacement File from Computer
                </label>
                <input
                  type="file"
                  ref={replaceFileInputRef}
                  onChange={handleSelectReplaceFile}
                  accept=".pdf,.docx,.doc,.xlsx,.xls,.zip"
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={() => replaceFileInputRef.current?.click()}
                  className="w-full py-3 px-4 bg-blue-50 hover:bg-blue-100 text-[#1a56db] font-bold text-xs sm:text-sm rounded-xl border border-blue-200 flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <Upload className="w-4 h-4" />
                  <span>Choose Replacement Document from Computer</span>
                </button>

                {selectedFileObj && (
                  <div className="mt-3 p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-black text-xs">
                      {selectedFileObj.type}
                    </div>
                    <div className="text-xs space-y-0.5 flex-1 min-w-0">
                      <div className="font-bold text-slate-900 truncate">
                        {selectedFileObj.name}
                      </div>
                      <div className="text-[11px] text-emerald-700 font-medium">
                        New size: {selectedFileObj.size}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setReplacingDoc(null)}
                  className="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!selectedFileObj}
                  className="px-5 py-2 bg-[#1a56db] hover:bg-[#1545b5] text-white font-bold text-xs sm:text-sm rounded-xl shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                >
                  Confirm File Replacement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE MODAL */}
      {deletingDoc && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-scaleUp">
            <div className="w-12 h-12 rounded-xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-900 font-heading">
                Delete Downloadable Document?
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 pt-1">
                Are you sure you want to remove <strong>{deletingDoc.name}</strong> from the "{deletingDoc.category}" downloads?
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setDeletingDoc(null)}
                className="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                Yes, Delete Document
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
