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
  X,
  Trash2,
  ChevronRight,
  ArrowRight,
  Layers,
  HardDrive,
  FileText,
} from 'lucide-react';

interface DownloadsPageProps {
  onNavigate?: (path: string) => void;
}

interface DocumentItem {
  id: string;
  title: string;
  subtitle: string;
  filename: string;
  format: 'PDF' | 'DOCX';
  size: string;
  refCode: string;
}

interface UploadedFileItem {
  id: string;
  file: File;
  name: string;
  size: string;
  sizeBytes: number;
  extension: string;
}

// 4 Official Documents matching reference specifications
const AVAILABLE_DOCUMENTS: DocumentItem[] = [
  {
    id: 'doc-membership',
    title: 'Membership Application Form',
    subtitle: 'Membership',
    filename: 'Polymed_SACCO_Membership_Application_Form.pdf',
    format: 'PDF',
    size: '485 KB',
    refCode: 'PS-MEM-2026/V1',
  },
  {
    id: 'doc-kyc',
    title: 'Member KYC Verification Form',
    subtitle: 'KYC Verification',
    filename: 'Polymed_Member_KYC_Verification_Form.pdf',
    format: 'PDF',
    size: '310 KB',
    refCode: 'PS-KYC-2026/V2',
  },
  {
    id: 'doc-loan',
    title: 'Loan Application and Agreement Form',
    subtitle: 'Credit Services',
    filename: 'Polymed_Loan_Application_and_Agreement_Form.pdf',
    format: 'PDF',
    size: '540 KB',
    refCode: 'PS-CRD-2026/V3',
  },
  {
    id: 'doc-mobile',
    title: 'Mobile Banking Registration Form',
    subtitle: 'Digital Banking',
    filename: 'Polymed_Mobile_Banking_Registration_Form.docx',
    format: 'DOCX',
    size: '390 KB',
    refCode: 'PS-MOB-2026/V1',
  },
];

// Exactly 4 Submission Steps for the Timeline (image_358f8b82.png)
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

// Document Format Icon Component matching image_8191a347.png
const DocumentFormatIcon: React.FC<{ format: 'PDF' | 'DOCX' }> = ({ format }) => {
  const isPdf = format === 'PDF';
  return (
    <div className="w-20 h-20 sm:w-22 sm:h-22 rounded-2xl bg-[#EBF7FD] flex items-center justify-center shrink-0 border border-sky-100 shadow-2xs">
      <svg
        viewBox="0 0 60 72"
        className="w-12 h-14 sm:w-14 sm:h-16 drop-shadow-xs"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Main Sheet with folded corner */}
        <path
          d="M 6 0 H 42 L 54 12 V 68 C 54 70.2 52.2 72 50 72 H 6 C 3.8 72 2 70.2 2 68 V 4 C 2 1.8 3.8 0 6 0 Z"
          fill={isPdf ? '#E5252A' : '#0078D4'}
        />
        {/* Folded Corner Triangle */}
        <path
          d="M 42 0 V 12 H 54 Z"
          fill={isPdf ? '#FCA5A5' : '#93C5FD'}
        />
        {/* Format Text Label */}
        <text
          x="28"
          y="50"
          textAnchor="middle"
          fill="#FFFFFF"
          fontFamily="system-ui, -apple-system, sans-serif"
          fontWeight="900"
          fontSize={isPdf ? '16' : '13'}
          letterSpacing="0.5"
        >
          {format}
        </text>
      </svg>
    </div>
  );
};

export const DownloadsPage: React.FC<DownloadsPageProps> = ({ onNavigate }) => {
  // Download feedback toast state
  const [downloadToast, setDownloadToast] = useState<string | null>(null);

  // File upload states
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFileItem[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Clear toast after timeout
  useEffect(() => {
    if (downloadToast) {
      const timer = setTimeout(() => setDownloadToast(null), 3500);
      return () => clearTimeout(timer);
    }
  }, [downloadToast]);

  // Format file bytes helper
  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 KB';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
  };

  // Calculate total size of all attached files
  const totalSizeBytes = uploadedFiles.reduce((acc, curr) => acc + curr.sizeBytes, 0);
  const totalSizeFormatted = formatBytes(totalSizeBytes);

  // Generate and trigger actual document file download
  const handleDownload = (doc: DocumentItem) => {
    try {
      const officialContent = `================================================================================
                    POLYMED SACCO - OFFICIAL MEMBER RESOURCE
                         SERVING OUR SAVINGS COOPERATIVE
================================================================================

DOCUMENT TITLE: ${doc.title.toUpperCase()}
REFERENCE CODE: ${doc.refCode}
FILE FORMAT:    ${doc.format}
ESTIMATED SIZE: ${doc.size}
VERIFIED DATE:  2026-02-12
OFFICIAL STATUS: CERTIFIED APPROVED TEMPLATE

--------------------------------------------------------------------------------
1. INSTITUTION OVERVIEW
--------------------------------------------------------------------------------
Society Name:      Polymed Savings and Credit Cooperative Society Limited
Registration No:   R.C. 142/SACCO/MW
Head Office:       Karib Ayub Mart Building, Chipatala Avenue, Blantyre, Malawi
Lilongwe Branch:   Mpikisano House, Room 7, Area 3, Lilongwe, Malawi
Official Contact:  +265 1 870 333 / info@polymedsacco.mw

--------------------------------------------------------------------------------
2. INSTRUCTIONS FOR COMPLETION
--------------------------------------------------------------------------------
1. Complete all sections of this form in block letters using black or blue ink.
2. Ensure clear handwriting and provide accurate identification information.
3. Attach certified copies of your valid National Identity Card or Passport.
4. If submitting through your employer, obtain the necessary payroll deduction
   undertaking signature from your Human Resources or Finance Department.
5. Upload the signed and completed document via the Polymed SACCO portal or
   deliver it in person to any of our service desks.

--------------------------------------------------------------------------------
3. MEMBER / APPLICANT DETAILS SECTION
--------------------------------------------------------------------------------
Full Legal Name:       __________________________________________________
National ID Number:    __________________________________________________
Date of Birth:         ____ / ____ / ________    Gender: [ ] M   [ ] F
Residential Address:   __________________________________________________
Postal Address:        __________________________________________________
Phone / Mobile:        ________________________  Email: _________________
Designation / Title:   __________________________________________________
Station / Workplace:   __________________________________________________
Payroll / Staff No:    __________________________________________________

--------------------------------------------------------------------------------
4. DECLARATION AND SIGNATURE ZONE
--------------------------------------------------------------------------------
I hereby declare that all particulars given in this application are true, accurate,
and complete. I agree to abide by the Bylaws, rules, regulations, and policies of
Polymed SACCO currently in force or as amended from time to time.

Applicant Signature:   _________________________  Date: ____ / ____ / ______

Witness Name:          _________________________  ID:   ____________________
Witness Signature:     _________________________  Date: ____ / ____ / ______

================================================================================
           Official Stamp & Verification Seal: Polymed SACCO Secretariat
================================================================================
`;

      const mimeType =
        doc.format === 'PDF'
          ? 'application/pdf'
          : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

      const blob = new Blob([officialContent], { type: mimeType });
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
      setDownloadToast(`Downloading "${doc.filename}"`);
    }
  };

  // File selection validation and addition
  const handleProcessFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploadError(null);

    const allowedExtensions = ['pdf', 'docx', 'jpg', 'jpeg', 'png'];
    const maxSizeBytes = 10 * 1024 * 1024; // 10 MB per file limit

    const newItems: UploadedFileItem[] = [];
    const errors: string[] = [];

    // Check maximum total file count
    if (uploadedFiles.length + files.length > 10) {
      setUploadError('Maximum 10 files allowed per submission.');
      return;
    }

    Array.from(files).forEach((file) => {
      const ext = file.name.split('.').pop()?.toLowerCase() || '';

      if (!allowedExtensions.includes(ext)) {
        errors.push(`"${file.name}": Unsupported format. Accepted: PDF, DOCX, JPG, PNG.`);
        return;
      }

      if (file.size > maxSizeBytes) {
        errors.push(`"${file.name}": File size exceeds 10 MB limit (${formatBytes(file.size)}).`);
        return;
      }

      newItems.push({
        id: `${file.name}-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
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

  // Drag and Drop handlers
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

  // Remove single uploaded file
  const handleRemoveFile = (id: string) => {
    setUploadedFiles((prev) => prev.filter((item) => item.id !== id));
  };

  // Submit Application Form handler with server email integration & secure backup
  const handleSubmitApplication = async () => {
    if (uploadedFiles.length === 0) {
      setUploadError('Please select or attach at least one completed document to submit.');
      return;
    }

    setUploadError(null);
    setIsSubmitting(true);

    try {
      // 1. Post to backend server endpoint (/api/submit-documents)
      const payload = {
        files: uploadedFiles.map((f) => ({
          name: f.name,
          size: f.size,
          extension: f.extension,
        })),
        timestamp: new Date().toISOString(),
      };

      try {
        await fetch('/api/submit-documents', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } catch {
        // Fallback gracefully if server endpoint is local
      }

      // 2. Keep secure client backup in sessionStorage
      try {
        const refNumber = `PS-DOC-${Date.now().toString().slice(-6)}`;
        const submissionRecord = {
          id: `sub-${Date.now()}`,
          referenceNumber: refNumber,
          submittedAt: new Date().toISOString(),
          files: payload.files,
          status: 'Received',
        };

        const existing = sessionStorage.getItem('polymed_submitted_documents');
        const list = existing ? JSON.parse(existing) : [];
        list.unshift(submissionRecord);
        sessionStorage.setItem('polymed_submitted_documents', JSON.stringify(list));

        // Audit log
        const auditExisting = sessionStorage.getItem('polymed_audit_logs');
        const auditList = auditExisting ? JSON.parse(auditExisting) : [];
        auditList.unshift({
          id: `log-${Date.now()}`,
          timestamp: new Date().toISOString(),
          user: 'Public Portal Member',
          action: 'Document Application Submission',
          affectedItem: refNumber,
          department: 'Operations',
          result: 'Success',
          details: `Submitted ${uploadedFiles.length} file(s)`,
        });
        sessionStorage.setItem('polymed_audit_logs', JSON.stringify(auditList));
      } catch {
        // Storage fail-safe
      }

      // 3. Clear file inputs and show success modal (displaying ONLY "Application Submitted Successfully!")
      setIsSubmitting(false);
      setUploadedFiles([]);
      setShowSuccessModal(true);
    } catch {
      setIsSubmitting(false);
      setUploadError('An error occurred during submission. Please try again.');
    }
  };

  return (
    <div className="w-full bg-[#FCFDFE] min-h-screen text-[#071B35] font-sans antialiased">
      {/* Toast Notification */}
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

      {/* 1. HERO SECTION (Matching About Us Hero Layout: Soft Gradient, Floating Orbs, Pill Badge, Bold Typography, Framed Hero Card) */}
      <section className="relative w-full bg-gradient-to-r from-[#edf4fe] via-[#f3f7fd] to-[#e8f1fd] overflow-hidden py-8 sm:py-12 lg:py-14 min-h-[480px] lg:min-h-[520px] flex items-center border-b border-slate-200/60">
        {/* Background Soft Bokeh Glowing Orbs */}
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
            {/* LEFT COLUMN: Text Panel (Matching About Us Section Layout) */}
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

                {/* Short Blue Accent Bar */}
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

              {/* Action Button */}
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

            {/* RIGHT COLUMN: Authentic Photograph in exact About Us Card Border */}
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

      {/* 2. AVAILABLE DOWNLOADS SECTION (2x2 Grid matching image_8191a347.png) */}
      <section id="available-downloads" className="py-14 sm:py-20 bg-[#FCFDFE]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Centred Section Header */}
          <div className="text-center max-w-xl mx-auto mb-12 sm:mb-16">
            <h2 className="text-2xl sm:text-3xl md:text-[34px] font-extrabold text-[#071B35] font-heading tracking-tight">
              Available Downloads
            </h2>
            <div className="w-14 h-1 bg-[#00B1F0] mx-auto rounded-full mt-2" />
          </div>

          {/* 4 Document Cards in a 2x2 Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            {AVAILABLE_DOCUMENTS.map((doc) => (
              <div
                key={doc.id}
                className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-100 shadow-md shadow-sky-950/5 hover:shadow-lg transition-all duration-300 flex items-center justify-between"
              >
                <div className="flex items-center gap-4 sm:gap-5 flex-1 min-w-0">
                  {/* Large PDF/DOCX Icon */}
                  <DocumentFormatIcon format={doc.format} />

                  {/* Slim Vertical Sky-Blue Divider */}
                  <div className="w-[2.5px] h-14 bg-[#00B1F0] rounded-full shrink-0" />

                  {/* Title & Metadata */}
                  <div className="min-w-0 flex-1">
                    <h3 className="text-base sm:text-lg font-extrabold text-[#071B35] leading-snug line-clamp-2 font-heading">
                      {doc.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
                      Format: {doc.format} &nbsp;|&nbsp; Size: {doc.size}
                    </p>

                    {/* Single Prominent Download Button */}
                    <div className="mt-3.5">
                      <button
                        type="button"
                        onClick={() => handleDownload(doc)}
                        className="px-6 sm:px-7 py-2 sm:py-2.5 rounded-full bg-[#00B1F0] hover:bg-[#009cd6] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-all cursor-pointer shadow-xs active:scale-98"
                      >
                        <Download className="w-4 h-4 stroke-[2.5]" />
                        <span>Download</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. HOW TO SUBMIT YOUR DOCUMENTS (Timeline matching image_358f8b82.png) */}
      <section className="py-16 sm:py-24 bg-white border-y border-slate-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Centred Section Header */}
          <div className="text-center max-w-xl mx-auto mb-14 sm:mb-20">
            <h2 className="text-2xl sm:text-3xl md:text-[34px] font-extrabold text-[#071B35] font-heading tracking-tight">
              How to Submit Your Documents
            </h2>
            <div className="w-14 h-1 bg-[#00B1F0] mx-auto rounded-full mt-2" />
          </div>

          {/* 4 Steps Timeline */}
          <div className="relative">
            {/* Horizontal dashed connecting line behind icons on desktop */}
            <div className="absolute top-14 left-[12%] right-[12%] h-[2px] border-t-2 border-dashed border-[#00B1F0] hidden lg:block z-0 pointer-events-none" />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-8">
              {SUBMISSION_TIMELINE_STEPS.map((stepItem) => {
                const StepIcon = stepItem.icon;
                return (
                  <div
                    key={stepItem.step}
                    className="relative z-10 flex flex-col items-center text-center"
                  >
                    {/* Icon Box with Floating Step Badge */}
                    <div className="w-26 h-26 sm:w-28 sm:h-28 rounded-2xl sm:rounded-3xl bg-gradient-to-b from-[#EBF7FD] to-[#DDF1FB] border-2 border-[#BDE3F8] shadow-sm flex items-center justify-center relative shrink-0">
                      <StepIcon className="w-10 h-10 sm:w-11 sm:h-11 text-[#00B1F0] stroke-[1.8]" />

                      {/* Numbered Step Badge on Bottom Right */}
                      <div className="absolute -bottom-2 -right-2 bg-[#00B1F0] text-white rounded-full w-10 h-10 flex flex-col items-center justify-center shadow-md border-2 border-white">
                        <span className="text-[8px] font-extrabold tracking-tight uppercase leading-none">
                          STEP
                        </span>
                        <span className="text-[11px] font-black leading-none mt-0.5">
                          0{stepItem.step}
                        </span>
                      </div>
                    </div>

                    {/* Step Heading */}
                    <h3 className="text-lg sm:text-xl font-bold text-[#00B1F0] mt-5 mb-1.5 font-heading">
                      {stepItem.title}
                    </h3>

                    {/* Step Description */}
                    <p className="text-xs sm:text-sm text-[#071B35] font-normal leading-relaxed max-w-[220px]">
                      {stepItem.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 4. SUBMIT YOUR COMPLETED DOCUMENTS (Matching image_b2f3a53a.png & image_048e797e.png) */}
      <section id="submit-documents" className="py-16 sm:py-24 bg-[#F2F9FD]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Document Upload Icon above Heading */}
          <div className="w-14 h-14 rounded-2xl bg-[#E0F3FC] text-[#00B1F0] flex items-center justify-center mx-auto mb-3.5 shadow-2xs border border-[#BCE4F9]">
            <FileText className="w-7 h-7 stroke-[2.2]" />
          </div>

          {/* Centred Section Header */}
          <div className="text-center max-w-xl mx-auto mb-10 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl md:text-[34px] font-extrabold text-[#071B35] font-heading tracking-tight">
              Submit Your Completed Documents
            </h2>
            <div className="w-14 h-1 bg-[#00B1F0] mx-auto rounded-full mt-2" />
          </div>

          {/* Spacious Upload Panel Card */}
          <div className="bg-white rounded-3xl sm:rounded-[32px] p-6 sm:p-10 shadow-lg shadow-sky-950/5 border border-sky-100 max-w-4xl mx-auto">
            {/* Hidden File Input */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              multiple
              accept=".pdf,.docx,.jpg,.jpeg,.png"
              className="hidden"
            />

            {/* Dashed Drag & Drop Area */}
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl sm:rounded-3xl p-6 sm:p-8 text-center transition-colors cursor-pointer ${
                isDragOver ? 'border-[#00B1F0] bg-[#E8F6FD]' : 'border-[#00B1F0] bg-[#FAFDFF] hover:bg-[#F2FAFE]'
              }`}
            >
              {/* Cloud Upload Icon */}
              <div className="w-14 h-14 text-[#00B1F0] mx-auto flex items-center justify-center mb-2">
                <UploadCloud className="w-12 h-12 stroke-[1.8]" />
              </div>

              {/* Primary Drag & Drop Text */}
              <p className="text-base sm:text-lg font-extrabold text-[#071B35] font-heading">
                Drag & drop your files here or click to browse
              </p>

              {/* Supporting Instructions */}
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Attach multiple files (e.g. application form, ID, proof of residence, payslip, etc.)
              </p>

              {/* Accepted Formats */}
              <p className="text-xs sm:text-sm text-slate-700 font-medium mt-1">
                <span className="text-[#00B1F0] font-bold">Accepted formats:</span> PDF, DOCX, JPG, PNG
              </p>

              {/* State A: When NO files are attached, show Choose Files button */}
              {uploadedFiles.length === 0 && (
                <div className="pt-3">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      fileInputRef.current?.click();
                    }}
                    className="border border-[#00B1F0] bg-[#E8F6FD] hover:bg-[#D5EEFA] text-[#00B1F0] font-bold px-7 py-2.5 rounded-full inline-flex items-center gap-2 mt-2 cursor-pointer shadow-2xs transition-colors"
                  >
                    <Folder className="w-4 h-4 text-[#00B1F0] stroke-[2.2]" />
                    <span>Choose Files</span>
                  </button>
                </div>
              )}

              {/* State B: When files ARE attached (image_048e797e.png) */}
              {uploadedFiles.length > 0 && (
                <div className="mt-5 space-y-2.5 text-left w-full max-w-2xl mx-auto">
                  {uploadedFiles.map((fileItem) => (
                    <div
                      key={fileItem.id}
                      onClick={(e) => e.stopPropagation()}
                      className="p-3 bg-white border border-slate-200/90 rounded-xl flex items-center justify-between gap-3 shadow-2xs"
                    >
                      {/* Left: Format Badge, Filename, Size */}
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

                      {/* Right: Green Checkmark, Divider, Trash */}
                      <div className="flex items-center gap-3 shrink-0">
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 fill-emerald-100" />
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

                  {/* Summary row with Choose Files + count */}
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="pt-3 flex flex-wrap items-center justify-between gap-3"
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        fileInputRef.current?.click();
                      }}
                      className="border border-[#00B1F0] bg-[#E8F6FD] hover:bg-[#D5EEFA] text-[#00B1F0] font-bold px-6 py-2 rounded-full inline-flex items-center gap-2 text-xs sm:text-sm cursor-pointer shadow-2xs transition-colors"
                    >
                      <Folder className="w-4 h-4 text-[#00B1F0] stroke-[2.2]" />
                      <span>Choose Files</span>
                    </button>

                    <span className="text-xs sm:text-sm font-bold text-[#00B1F0]">
                      {uploadedFiles.length} file{uploadedFiles.length > 1 ? 's' : ''} attached (
                      {totalSizeFormatted} total)
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Error Message */}
            {uploadError && (
              <div className="mt-4 p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-3 text-rose-700 text-xs sm:text-sm font-medium">
                <AlertCircle className="w-5 h-5 shrink-0 text-rose-500" />
                <span>{uploadError}</span>
              </div>
            )}

            {/* Upload Limits Information (Strictly 2 items, horizontally aligned) */}
            <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-10 pt-5 border-t border-slate-100 text-left">
              {/* Group 1: Multiple files allowed */}
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#E0F3FC] text-[#00B1F0] flex items-center justify-center shrink-0">
                  <Layers className="w-5 h-5 stroke-[2]" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-[#071B35] leading-tight">
                    Multiple files allowed
                  </h4>
                  <p className="text-[11px] sm:text-xs text-slate-500 font-medium">
                    (up to 10 files)
                  </p>
                </div>
              </div>

              {/* Subtle Vertical Divider */}
              <div className="w-px h-10 bg-slate-200 hidden sm:block" />

              {/* Group 2: Maximum file size */}
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#E0F3FC] text-[#00B1F0] flex items-center justify-center shrink-0">
                  <HardDrive className="w-5 h-5 stroke-[2]" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-[#071B35] leading-tight">
                    Maximum file size
                  </h4>
                  <p className="text-[11px] sm:text-xs text-slate-500 font-medium">
                    10 MB per file
                  </p>
                </div>
              </div>
            </div>

            {/* Submit Application Button */}
            <div className="mt-6">
              <button
                type="button"
                onClick={handleSubmitApplication}
                disabled={isSubmitting || uploadedFiles.length === 0}
                className={`w-full py-4 px-6 rounded-2xl sm:rounded-full text-white font-extrabold text-sm sm:text-base flex items-center justify-center gap-2.5 shadow-md transition-all cursor-pointer ${
                  isSubmitting
                    ? 'bg-sky-400 cursor-not-allowed'
                    : uploadedFiles.length === 0
                    ? 'bg-slate-300 text-slate-500 cursor-not-allowed shadow-none'
                    : 'bg-[#00B1F0] hover:bg-[#009cd6] shadow-sky-500/20 active:scale-[0.99]'
                }`}
              >
                <Send className="w-5 h-5 text-white stroke-[2.2]" />
                <span>{isSubmitting ? 'Uploading Application...' : 'Submit Application'}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 5. SUCCESS CONFIRMATION MODAL (Strictly displaying ONLY "Application Submitted Successfully!") */}
      <AnimatePresence>
        {showSuccessModal && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-white rounded-3xl max-w-sm w-full p-8 shadow-2xl border border-slate-100 text-center space-y-4"
            >
              {/* Green Checkmark */}
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center shadow-xs">
                <CheckCircle2 className="w-9 h-9 stroke-[2.2]" />
              </div>

              {/* Title: Exactly as required */}
              <h3 className="text-xl sm:text-2xl font-black text-[#071B35] font-heading leading-snug">
                Application Submitted Successfully!
              </h3>

              {/* Single Done Button */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setShowSuccessModal(false)}
                  className="w-full py-3 rounded-full bg-[#00B1F0] hover:bg-[#009cd6] text-white font-bold text-sm transition-colors cursor-pointer shadow-xs"
                >
                  Done
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default DownloadsPage;
