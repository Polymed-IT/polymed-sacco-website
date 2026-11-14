import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PageHeroImageSlider } from '../components/PageHeroImageSlider';
import {
  Download,
  Pencil,
  Paperclip,
  Send,
  UploadCloud,
  Folder,
  CheckCircle2,
  AlertCircle,
  Trash2,
  ChevronRight,
  ArrowRight,
  Layers,
  HardDrive,
  FileText,
  User,
  Mail,
  Phone,
  Loader2,
  X,
} from 'lucide-react';

interface DownloadsPageProps {
  onNavigate?: (path: string) => void;
}

interface DocumentItem {
  id: string;
  title: string;
  filename: string;
  fileUrl: string;
  format: 'PDF' | 'DOCX';
  size: string;
}

interface UploadedFileItem {
  id: string;
  file: File;
  name: string;
  size: string;
  sizeBytes: number;
  extension: string;
}

// 4 Official Documents matching approved layout & filenames
const AVAILABLE_DOCUMENTS: DocumentItem[] = [
  {
    id: 'doc-membership',
    title: 'Membership Application Form',
    filename: 'Membership_Application_Form.pdf',
    fileUrl: '/documents/Membership_Application_Form.pdf',
    format: 'PDF',
    size: '485 KB',
  },
  {
    id: 'doc-kyc',
    title: 'Member KYC Verification Form',
    filename: 'Member_KYC_Verification_Form.pdf',
    fileUrl: '/documents/Member_KYC_Verification_Form.pdf',
    format: 'PDF',
    size: '310 KB',
  },
  {
    id: 'doc-loan',
    title: 'Loan Application and Agreement Form',
    filename: 'Loan_Application_and_Agreement_Form.pdf',
    fileUrl: '/documents/Loan_Application_and_Agreement_Form.pdf',
    format: 'PDF',
    size: '540 KB',
  },
  {
    id: 'doc-mobile',
    title: 'Mobile Banking Registration Form',
    filename: 'Mobile_Banking_Registration_Form.docx',
    fileUrl: '/documents/Mobile_Banking_Registration_Form.docx',
    format: 'DOCX',
    size: '390 KB',
  },
];

// Exactly 4 Submission Steps for the Horizontal Timeline
const SUBMISSION_TIMELINE_STEPS = [
  {
    step: 1,
    title: 'Download',
    desc: 'Get the required form from our Downloads section.',
    icon: Download,
  },
  {
    step: 2,
    title: 'Complete',
    desc: 'Fill in all required information and sign the form.',
    icon: Pencil,
  },
  {
    step: 3,
    title: 'Attach',
    desc: 'Include the required supporting documents (e.g. ID, proof of residence, payslip).',
    icon: Paperclip,
  },
  {
    step: 4,
    title: 'Send Your Documents',
    desc: 'Upload your completed application for processing.',
    icon: Send,
  },
];

// Recognisable Adobe-style Red PDF and Microsoft Word-style Blue DOCX icons inside light-blue container
const DocumentFormatIcon: React.FC<{ format: 'PDF' | 'DOCX' }> = ({ format }) => {
  const isPdf = format === 'PDF';
  return (
    <div className="w-[72px] h-[72px] sm:w-20 sm:h-20 rounded-2xl bg-[#EBF7FD] flex items-center justify-center shrink-0">
      {isPdf ? (
        <svg
          viewBox="0 0 64 76"
          className="w-12 h-14 sm:w-14 sm:h-16 drop-shadow-xs"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="pdfRedGrad" x1="0" y1="0" x2="64" y2="76" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F42B2B" />
              <stop offset="100%" stopColor="#CC0E0E" />
            </linearGradient>
          </defs>
          {/* Sheet Body */}
          <path
            d="M 8 2 H 44 L 58 16 V 70 C 58 72.2 56.2 74 54 74 H 8 C 5.8 74 4 72.2 4 70 V 6 C 4 3.8 5.8 2 8 2 Z"
            fill="url(#pdfRedGrad)"
          />
          {/* Folded Corner */}
          <path d="M 44 2 V 16 H 58 Z" fill="#FCA5A5" />
          {/* Recognisable PDF Ribbon Loop */}
          <path
            d="M 30 17 C 28 24 25 36 18 43 C 15 46 18 48 22 45 C 27 41 37 36 44 37 C 47 38 46 42 42 42 C 35 42 29 31 30 17 Z"
            stroke="#FFFFFF"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          {/* Bold PDF Text */}
          <text
            x="31"
            y="64"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="system-ui, -apple-system, sans-serif"
            fontWeight="900"
            fontSize="15"
            letterSpacing="0.5"
          >
            PDF
          </text>
        </svg>
      ) : (
        <svg
          viewBox="0 0 68 76"
          className="w-12 h-14 sm:w-14 sm:h-16 drop-shadow-xs"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="wordBlueGrad" x1="10" y1="2" x2="62" y2="74" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#3B82F6" />
              <stop offset="100%" stopColor="#1D4ED8" />
            </linearGradient>
          </defs>
          {/* Main Document Body */}
          <path
            d="M 16 2 H 48 L 62 16 V 70 C 62 72.2 60.2 74 58 74 H 16 C 13.8 74 12 72.2 12 70 V 6 C 12 3.8 13.8 2 16 2 Z"
            fill="url(#wordBlueGrad)"
          />
          {/* Folded Corner */}
          <path d="M 48 2 V 16 H 62 Z" fill="#93C5FD" />
          {/* Document Lines on Right */}
          <rect x="36" y="28" width="18" height="3.5" rx="1.75" fill="#DBEAFE" />
          <rect x="36" y="37" width="18" height="3.5" rx="1.75" fill="#DBEAFE" />
          <rect x="36" y="46" width="18" height="3.5" rx="1.75" fill="#DBEAFE" />
          <rect x="36" y="55" width="13" height="3.5" rx="1.75" fill="#DBEAFE" />
          {/* Front Microsoft Word W Tile */}
          <rect x="4" y="22" width="28" height="32" rx="5" fill="#1E40AF" stroke="#60A5FA" strokeWidth="1.2" />
          <text
            x="18"
            y="44"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="system-ui, -apple-system, sans-serif"
            fontWeight="900"
            fontSize="18"
          >
            W
          </text>
        </svg>
      )}
    </div>
  );
};

// Helper to convert File to base64 string for secure server upload
function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => reject(new Error(`Failed to read ${file.name}`));
    reader.readAsDataURL(file);
  });
}

export const DownloadsPage: React.FC<DownloadsPageProps> = ({ onNavigate }) => {
  const [downloadToast, setDownloadToast] = useState<string | null>(null);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{
    fullName?: string;
    email?: string;
    phone?: string;
  }>({});
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFileItem[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (downloadToast) {
      const timer = setTimeout(() => setDownloadToast(null), 3500);
      return () => clearTimeout(timer);
    }
  }, [downloadToast]);

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 KB';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
  };

  const totalSizeBytes = uploadedFiles.reduce((acc, curr) => acc + curr.sizeBytes, 0);
  const totalSizeFormatted = formatBytes(totalSizeBytes);

  // Trigger real download of actual static PDF/DOCX document preserving filename
  const handleDownload = async (doc: DocumentItem) => {
    try {
      const response = await fetch(doc.fileUrl);
      if (!response.ok) {
        throw new Error('Download failed');
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = doc.filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setDownloadToast(`Downloaded "${doc.filename}"`);
    } catch {
      // Direct fallback link if fetch blob fails in restricted context
      const link = document.createElement('a');
      link.href = doc.fileUrl;
      link.download = doc.filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setDownloadToast(`Downloading "${doc.filename}"`);
    }
  };

  // Validate and add selected files (with duplicate prevention, format, and size validation)
  const handleProcessFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploadError(null);

    const allowedExtensions = ['pdf', 'docx', 'jpg', 'jpeg', 'png'];
    const maxSizeBytes = 10 * 1024 * 1024; // 10 MB per file

    const newItems: UploadedFileItem[] = [];
    const errors: string[] = [];

    Array.from(files).forEach((file) => {
      const ext = file.name.split('.').pop()?.toLowerCase() || '';

      const isDuplicate =
        uploadedFiles.some((existing) => existing.name === file.name && existing.sizeBytes === file.size) ||
        newItems.some((added) => added.name === file.name && added.sizeBytes === file.size);

      if (isDuplicate) {
        errors.push(`"${file.name}" is already attached.`);
        return;
      }

      if (!allowedExtensions.includes(ext)) {
        errors.push(`"${file.name}": Unsupported format. Accepted formats: PDF, DOCX, JPG, PNG.`);
        return;
      }

      if (file.size === 0) {
        errors.push(`"${file.name}": File appears to be empty.`);
        return;
      }

      if (file.size > maxSizeBytes) {
        errors.push(`"${file.name}": File size exceeds 10 MB limit (${formatBytes(file.size)}).`);
        return;
      }

      if (uploadedFiles.length + newItems.length >= 10) {
        errors.push('Maximum 10 files allowed per submission.');
        return;
      }

      newItems.push({
        id: `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        file,
        name: file.name,
        size: formatBytes(file.size),
        sizeBytes: file.size,
        extension: ext.toUpperCase(),
      });
    });

    if (errors.length > 0) {
      setUploadError(errors[0]);
    }

    if (newItems.length > 0) {
      setUploadedFiles((prev) => [...prev, ...newItems]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    handleProcessFiles(e.dataTransfer.files);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleProcessFiles(e.target.files);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRemoveFile = (id: string) => {
    setUploadedFiles((prev) => prev.filter((item) => item.id !== id));
    setUploadError(null);
  };

  const validateApplicantDetails = (): boolean => {
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();
    const nextErrors: { fullName?: string; email?: string; phone?: string } = {};

    if (trimmedName.length < 2) {
      nextErrors.fullName = 'Please enter your full name.';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!trimmedEmail) {
      nextErrors.email = 'Please enter your email address.';
    } else if (!emailRegex.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    const phoneDigits = trimmedPhone.replace(/\D/g, '');
    const phoneFormatRegex = /^[+]?[\d\s\-()]{7,20}$/;
    if (!trimmedPhone) {
      nextErrors.phone = 'Please enter your phone number.';
    } else if (!phoneFormatRegex.test(trimmedPhone) || phoneDigits.length < 7 || phoneDigits.length > 15) {
      nextErrors.phone = 'Please enter a valid phone number.';
    }

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  // Submit Application handler: validates applicant details & files, posts to server, confirms ONLY on real email delivery success
  const handleSubmitApplication = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setUploadError(null);

    const isDetailsValid = validateApplicantDetails();
    if (!isDetailsValid) {
      if (uploadedFiles.length === 0) {
        setUploadError('Please complete your applicant details and attach at least one completed document.');
      }
      return;
    }

    if (uploadedFiles.length === 0) {
      setUploadError('Please select or attach at least one completed document to submit.');
      return;
    }

    setIsSubmitting(true);

    try {
      const filesWithContent = await Promise.all(
        uploadedFiles.map(async (item) => ({
          name: item.name,
          size: item.size,
          sizeBytes: item.sizeBytes,
          extension: item.extension,
          contentBase64: await readFileAsBase64(item.file),
        }))
      );

      const response = await fetch('/api/submit-documents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicant: {
            fullName: fullName.trim(),
            email: email.trim(),
            phone: phone.trim(),
          },
          files: filesWithContent,
          timestamp: new Date().toISOString(),
        }),
      });

      const result = await response.json().catch(() => null);

      if (!response.ok || !result?.success) {
        throw new Error(result?.error || 'Submission failed. Please try again.');
      }

      setIsSubmitting(false);
      setFullName('');
      setEmail('');
      setPhone('');
      setFieldErrors({});
      setUploadedFiles([]);
      setUploadError(null);
      setShowSuccessModal(true);
    } catch (err) {
      setIsSubmitting(false);
      setUploadError(
        err instanceof Error ? err.message : 'Unable to submit documents right now. Please try again.'
      );
    }
  };

  return (
    <div className="w-full bg-[#FCFDFE] min-h-screen text-[#071B35] font-sans antialiased">
      {/* Download Feedback Toast */}
      <AnimatePresence>
        {downloadToast && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-20 right-4 sm:right-8 z-50 bg-[#071B35] text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 border border-[#00B1F0]/40"
          >
            <CheckCircle2 className="w-5 h-5 text-[#00B1F0] shrink-0" />
            <span className="text-sm font-semibold">{downloadToast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 1. HERO SECTION (Preserved Approved Layout Matching About Us Tab) */}
      <section className="relative w-full bg-gradient-to-r from-[#edf4fe] via-[#f3f7fd] to-[#e8f1fd] overflow-hidden py-8 sm:py-12 lg:py-14 min-h-[480px] lg:min-h-[520px] flex items-center border-b border-slate-200/60">
        <div className="absolute top-6 left-1/4 w-72 h-72 bg-blue-200/40 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/3 left-10 w-96 h-96 bg-white/60 rounded-full blur-2xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative w-full z-10">
          {/* Breadcrumb Navigation */}
          <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-500 mb-5 font-medium">
            <button
              onClick={() => onNavigate && onNavigate('/')}
              className="hover:text-[#1a56db] transition-colors cursor-pointer"
            >
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-[#1a56db] font-semibold">Downloads</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-stretch">
            {/* LEFT COLUMN: Text Panel */}
            <div className="lg:col-span-6 flex flex-col justify-center space-y-4 sm:space-y-5 text-left py-2 lg:pr-4">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
              >
                <span className="text-xs font-bold uppercase tracking-widest text-[#1a56db] bg-blue-50/80 border border-blue-200/80 px-3.5 py-1.5 rounded-full inline-block mb-2 shadow-2xs">
                  Downloads
                </span>

                <h1 className="text-2xl sm:text-3xl md:text-[34px] lg:text-[42px] font-black text-[#0f172a] leading-[1.12] font-heading tracking-tight">
                  FORMS, POLICIES & <br />
                  <span className="text-[#1a56db]">RESOURCE DOWNLOADS</span>
                </h1>

                <div className="w-12 h-[3.5px] bg-[#1a56db] rounded-full mt-3 mb-2" />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1 }}
                className="space-y-3 text-slate-700 text-xs sm:text-sm md:text-[14px] lg:text-[15px] leading-relaxed font-normal"
              >
                <p>
                  Find official Polymed SACCO forms, policies, agreements and member resources in one
                  place, ready for convenient printing or digital submission.
                </p>
                <p>
                  Download, complete and submit your applications conveniently by following our simple
                  document submission process.
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.2 }}
                className="pt-1"
              >
                <button
                  type="button"
                  onClick={() => {
                    const el = document.getElementById('available-downloads');
                    el?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#1a56db] hover:bg-[#1242b3] text-white text-xs sm:text-sm font-bold shadow-sm transition-all duration-200 transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
                >
                  <span>Explore Downloads</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </motion.div>
            </div>

            {/* RIGHT COLUMN: Framed Hero Slider */}
            <div className="lg:col-span-6 relative flex items-center justify-center lg:justify-end">
              <motion.div
                initial={{ opacity: 0, scale: 0.99 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.35 }}
                className="w-fit max-w-full inline-flex items-center justify-center bg-white p-1 sm:p-1.5 rounded-xl sm:rounded-2xl border border-slate-200/80 shadow-md shadow-blue-950/5"
              >
                <PageHeroImageSlider
                  id="downloads-hero-photo"
                  imageA="/images/downloads-a.png"
                  imageB="/images/downloads-b.png"
                  altTextA="Polymed SACCO Downloads Centre"
                  altTextB="Polymed SACCO Resource Downloads"
                  className="block w-auto h-auto max-h-[320px] sm:max-h-[380px] lg:max-h-[420px] max-w-full object-contain rounded-lg sm:rounded-xl select-none"
                />
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. AVAILABLE DOWNLOADS SECTION (3-Column Grid: 3 in Row 1, 4th on LEFT in Row 2) */}
      <section id="available-downloads" className="py-14 sm:py-20 bg-[#F0F7FC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Centred Section Heading */}
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
            <h2 className="text-2xl sm:text-3xl md:text-[34px] font-extrabold text-[#0f172a] font-heading tracking-tight">
              Available Downloads
            </h2>
            <div className="w-20 h-1 bg-[#00B1F0] mx-auto rounded-full mt-2.5" />
            <p className="text-sm sm:text-base text-slate-600 font-medium mt-3">
              Access and download the required Polymed SACCO forms
            </p>
          </div>

          {/* 3-Column Grid: First row 3 cards, Second row 4th card aligned LEFT under first card */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
            {AVAILABLE_DOCUMENTS.map((doc) => (
              <div
                key={doc.id}
                className="bg-white rounded-2xl sm:rounded-[22px] p-5 sm:p-6 border border-slate-200/80 shadow-md shadow-sky-950/5 hover:shadow-lg transition-all duration-300 flex flex-col justify-between h-full"
              >
                {/* Upper Info Row */}
                <div className="flex items-center gap-4">
                  {/* Recognisable PDF / Word Icon inside Light-Blue Container */}
                  <DocumentFormatIcon format={doc.format} />

                  {/* Slim Vertical Sky-Blue Divider */}
                  <div className="w-[2px] h-16 bg-[#00B1F0] rounded-full shrink-0" />

                  {/* Title & Format/Size Metadata */}
                  <div className="min-w-0 flex-1 text-left">
                    <h3 className="text-[17px] sm:text-[18px] font-extrabold text-[#071B35] leading-snug font-heading">
                      {doc.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-[13px] text-slate-600 font-medium mt-2">
                      <span className="inline-flex items-center gap-1">
                        <FileText className="w-3.5 h-3.5 text-slate-500" />
                        <span>Format: {doc.format}</span>
                      </span>
                      <span className="text-slate-300">|</span>
                      <span className="inline-flex items-center gap-1">
                        <Layers className="w-3.5 h-3.5 text-slate-500" />
                        <span>Size: {doc.size}</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Full-Width Sky-Blue Download Document Button */}
                <div className="mt-5">
                  <button
                    type="button"
                    onClick={() => handleDownload(doc)}
                    className="w-full py-2.5 sm:py-3 px-5 rounded-full bg-[#00B1F0] hover:bg-[#009cd6] text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs active:scale-[0.99]"
                  >
                    <Download className="w-4 h-4 stroke-[2.5]" />
                    <span>Download Document</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. HOW TO SUBMIT YOUR DOCUMENTS (4-Step Horizontal Timeline) */}
      <section className="py-16 sm:py-20 bg-white border-y border-slate-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Centred Section Header */}
          <div className="text-center max-w-xl mx-auto mb-14 sm:mb-16">
            <h2 className="text-2xl sm:text-3xl md:text-[34px] font-extrabold text-[#0f172a] font-heading tracking-tight">
              How to Submit Your Documents
            </h2>
            <div className="w-16 h-1 bg-[#00B1F0] mx-auto rounded-full mt-2.5" />
          </div>

          {/* 4 Steps Horizontal Timeline */}
          <div className="relative">
            {/* Dashed connecting line behind icons on desktop */}
            <div className="absolute top-14 left-[12%] right-[12%] h-[2px] border-t-2 border-dashed border-[#00B1F0] hidden lg:block z-0 pointer-events-none" />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {SUBMISSION_TIMELINE_STEPS.map((stepItem) => {
                const StepIcon = stepItem.icon;
                return (
                  <div
                    key={stepItem.step}
                    className="relative z-10 flex flex-col items-center text-center"
                  >
                    {/* Light-Blue Icon Box with Numbered Step Badge */}
                    <div className="w-26 h-26 sm:w-28 sm:h-28 rounded-2xl sm:rounded-3xl bg-gradient-to-b from-[#EBF7FD] to-[#DDF1FB] border-2 border-[#BDE3F8] shadow-sm flex items-center justify-center relative shrink-0">
                      <StepIcon className="w-10 h-10 sm:w-11 sm:h-11 text-[#00B1F0] stroke-[1.8]" />

                      <div className="absolute -bottom-2 -right-2 bg-[#00B1F0] text-white rounded-full w-10 h-10 flex flex-col items-center justify-center shadow-md border-2 border-white">
                        <span className="text-[8px] font-extrabold tracking-tight uppercase leading-none">
                          STEP
                        </span>
                        <span className="text-[11px] font-black leading-none mt-0.5">
                          0{stepItem.step}
                        </span>
                      </div>
                    </div>

                    <h3 className="text-lg sm:text-xl font-bold text-[#00B1F0] mt-5 mb-1.5 font-heading">
                      {stepItem.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-[#071B35] font-normal leading-relaxed max-w-[230px]">
                      {stepItem.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 4. SUBMIT YOUR COMPLETED DOCUMENTS */}
      <section id="submit-documents" className="py-16 sm:py-20 bg-[#ECF6FD]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Centred Heading (No decorative icon above heading) */}
          <div className="text-center max-w-xl mx-auto mb-8 sm:mb-10">
            <h2 className="text-2xl sm:text-3xl md:text-[34px] font-extrabold text-[#0f172a] font-heading tracking-tight">
              Submit Your Completed Documents
            </h2>
            <div className="w-16 h-1 bg-[#00B1F0] mx-auto rounded-full mt-2.5" />
          </div>

          {/* Main White Form Container */}
          <form
            onSubmit={handleSubmitApplication}
            noValidate
            className="bg-white rounded-3xl p-6 sm:p-8 shadow-lg shadow-sky-950/5 border border-slate-200/80 max-w-3xl mx-auto"
          >
            {/* Applicant Details Light-Blue Banner */}
            <div className="bg-[#E3F3FC] rounded-2xl px-5 py-4 flex items-center gap-3.5">
              <div className="shrink-0 text-[#00B1F0] flex items-center justify-center">
                <User className="w-8 h-8 stroke-[2]" />
              </div>
              <div className="text-left">
                <h3 className="text-base sm:text-[17px] font-extrabold text-[#071B35] font-heading leading-tight">
                  Applicant Details
                </h3>
                <p className="text-xs sm:text-[13px] text-slate-600 mt-0.5">
                  Please provide your contact information before submitting your documents.
                </p>
              </div>
            </div>

            {/* Compulsory Applicant Input Fields */}
            <div className="mt-5 space-y-4">
              {/* Full Name */}
              <div>
                <label
                  htmlFor="applicant-full-name"
                  className="block text-xs sm:text-sm font-bold text-[#071B35] mb-1.5"
                >
                  Full Name <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="applicant-full-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (fieldErrors.fullName) {
                        setFieldErrors((prev) => ({ ...prev, fullName: undefined }));
                      }
                    }}
                    placeholder="Enter your full name"
                    className={`w-full bg-white border rounded-xl pl-10 pr-4 py-2.5 text-sm text-[#071B35] placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                      fieldErrors.fullName
                        ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15'
                        : 'border-slate-300 focus:border-[#00B1F0] focus:ring-[#00B1F0]/20'
                    }`}
                  />
                </div>
                {fieldErrors.fullName && (
                  <p className="mt-1 text-xs text-rose-600 font-medium">{fieldErrors.fullName}</p>
                )}
              </div>

              {/* Email Address */}
              <div>
                <label
                  htmlFor="applicant-email"
                  className="block text-xs sm:text-sm font-bold text-[#071B35] mb-1.5"
                >
                  Email Address <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="applicant-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (fieldErrors.email) {
                        setFieldErrors((prev) => ({ ...prev, email: undefined }));
                      }
                    }}
                    placeholder="Enter your email address"
                    className={`w-full bg-white border rounded-xl pl-10 pr-4 py-2.5 text-sm text-[#071B35] placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                      fieldErrors.email
                        ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15'
                        : 'border-slate-300 focus:border-[#00B1F0] focus:ring-[#00B1F0]/20'
                    }`}
                  />
                </div>
                {fieldErrors.email && (
                  <p className="mt-1 text-xs text-rose-600 font-medium">{fieldErrors.email}</p>
                )}
              </div>

              {/* Phone Number */}
              <div>
                <label
                  htmlFor="applicant-phone"
                  className="block text-xs sm:text-sm font-bold text-[#071B35] mb-1.5"
                >
                  Phone Number <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="applicant-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (fieldErrors.phone) {
                        setFieldErrors((prev) => ({ ...prev, phone: undefined }));
                      }
                    }}
                    placeholder="e.g. +265 999 123 456"
                    className={`w-full bg-white border rounded-xl pl-10 pr-4 py-2.5 text-sm text-[#071B35] placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                      fieldErrors.phone
                        ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15'
                        : 'border-slate-300 focus:border-[#00B1F0] focus:ring-[#00B1F0]/20'
                    }`}
                  />
                </div>
                {fieldErrors.phone && (
                  <p className="mt-1 text-xs text-rose-600 font-medium">{fieldErrors.phone}</p>
                )}
              </div>
            </div>

            {/* Subtle Horizontal Divider */}
            <hr className="my-6 border-slate-200/80" />

            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              multiple
              accept=".pdf,.docx,.jpg,.jpeg,.png"
              className="hidden"
            />

            {/* Large Dashed Sky-Blue Upload Area (White Background) */}
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed border-[#00B1F0] rounded-2xl p-6 sm:p-8 text-center transition-colors cursor-pointer ${
                isDragOver ? 'bg-[#F2FAFE]' : 'bg-white hover:bg-[#FAFDFF]'
              }`}
            >
              {/* Cloud Upload Icon */}
              <div className="w-12 h-12 text-[#00B1F0] mx-auto flex items-center justify-center mb-2">
                <UploadCloud className="w-11 h-11 stroke-[1.8]" />
              </div>

              {/* Primary Prompt */}
              <p className="text-base sm:text-lg font-extrabold text-[#071B35] font-heading">
                Drag &amp; drop your files here or click to browse
              </p>

              {/* Supporting Text */}
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Attach your application form and supporting documents.
              </p>

              {/* Accepted Formats */}
              <p className="text-xs sm:text-sm text-slate-700 font-medium mt-1">
                <span className="text-[#00B1F0] font-bold">Accepted formats:</span> PDF, DOCX, JPG, PNG
              </p>

              {/* Attached Files List (when files are selected) */}
              {uploadedFiles.length > 0 && (
                <div className="mt-5 space-y-2.5 text-left w-full max-w-xl mx-auto">
                  {uploadedFiles.map((fileItem) => (
                    <div
                      key={fileItem.id}
                      onClick={(e) => e.stopPropagation()}
                      className="p-3 bg-white border border-slate-200/90 rounded-xl flex items-center justify-between gap-3 shadow-2xs"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <span
                          className={`w-9 h-10 rounded-lg flex items-center justify-center font-black text-[9px] text-white shrink-0 shadow-2xs ${
                            fileItem.extension === 'PDF'
                              ? 'bg-[#E5252A]'
                              : fileItem.extension === 'DOCX'
                              ? 'bg-[#0078D4]'
                              : 'bg-emerald-600'
                          }`}
                        >
                          {fileItem.extension}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="font-bold text-[#071B35] text-xs sm:text-sm truncate">
                            {fileItem.name}
                          </p>
                          <p className="text-[11px] text-slate-500 font-medium">{fileItem.size}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                        <div className="w-px h-5 bg-slate-200" />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveFile(fileItem.id);
                          }}
                          className="text-slate-400 hover:text-rose-600 p-1 rounded-md transition-colors cursor-pointer"
                          title="Remove file"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Sky-Blue Choose Files Button (always available to add/select files) */}
              <div
                onClick={(e) => e.stopPropagation()}
                className="mt-5 flex flex-wrap items-center justify-center gap-4"
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    fileInputRef.current?.click();
                  }}
                  className="bg-[#00B1F0] hover:bg-[#009cd6] text-white font-bold px-8 py-2.5 rounded-full inline-flex items-center gap-2.5 text-sm cursor-pointer shadow-xs transition-colors"
                >
                  <Folder className="w-4 h-4 text-white stroke-[2.2]" />
                  <span>Choose Files</span>
                </button>

                {uploadedFiles.length > 0 && (
                  <span className="text-xs sm:text-sm font-bold text-[#00B1F0]">
                    {uploadedFiles.length} file{uploadedFiles.length > 1 ? 's' : ''} attached (
                    {totalSizeFormatted} total)
                  </span>
                )}
              </div>

              {/* Upload Info Items Directly Underneath Choose Files Button, Inside Dashed Area */}
              <div className="mt-5 flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-xs sm:text-sm text-slate-600 font-medium">
                <div className="inline-flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[#00B1F0] stroke-[2]" />
                  <span>Multiple files allowed</span>
                </div>
                <span className="hidden sm:inline-block w-px h-4 bg-slate-300" />
                <div className="inline-flex items-center gap-2">
                  <HardDrive className="w-4 h-4 text-[#00B1F0] stroke-[2]" />
                  <span>
                    Max. file size: <strong className="text-[#00B1F0]">10 MB</strong>
                  </span>
                </div>
              </div>
            </div>

            {/* Validation / Submission Error Message */}
            {uploadError && (
              <div className="mt-4 p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-3 text-rose-700 text-xs sm:text-sm font-medium">
                <AlertCircle className="w-5 h-5 shrink-0 text-rose-500" />
                <span>{uploadError}</span>
              </div>
            )}

            {/* Full-Width Submit Application Button Below Upload Area */}
            <div className="mt-6">
              <button
                type="submit"
                disabled={isSubmitting}
                className={`w-full py-3.5 sm:py-4 px-6 rounded-full text-white font-extrabold text-sm sm:text-base flex items-center justify-center gap-2.5 shadow-md transition-all cursor-pointer ${
                  isSubmitting
                    ? 'bg-sky-400 cursor-not-allowed'
                    : 'bg-[#00B1F0] hover:bg-[#009cd6] shadow-sky-500/20 active:scale-[0.99]'
                }`}
              >
                {isSubmitting ? (
                  <Loader2 className="w-5 h-5 text-white animate-spin stroke-[2.2]" />
                ) : (
                  <Send className="w-5 h-5 text-white stroke-[2.2]" />
                )}
                <span>{isSubmitting ? 'Submitting Application...' : 'Submit Application'}</span>
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* 5. SUCCESS CONFIRMATION MODAL (Displays ONLY "Application Submitted Successfully!") */}
      <AnimatePresence>
        {showSuccessModal && (
          <div
            onClick={() => setShowSuccessModal(false)}
            className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <motion.div
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative bg-white rounded-3xl max-w-sm w-full p-8 shadow-2xl border border-slate-100 text-center space-y-5"
            >
              <button
                type="button"
                aria-label="Close confirmation"
                onClick={() => setShowSuccessModal(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 rounded-full transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center shadow-xs">
                <CheckCircle2 className="w-9 h-9 stroke-[2.2]" />
              </div>

              <h3 className="text-xl sm:text-2xl font-black text-[#071B35] font-heading leading-snug">
                Application Submitted Successfully!
              </h3>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default DownloadsPage;
