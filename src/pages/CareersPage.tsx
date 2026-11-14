import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User,
  Mail,
  Phone,
  Briefcase,
  MapPin,
  ChevronDown,
  UploadCloud,
  Folder,
  Layers,
  HardDrive,
  Send,
  CheckCircle2,
  AlertCircle,
  Trash2,
  X,
  FileSearch,
  UserCheck,
  MessageSquare,
  CheckSquare,
  Handshake,
  Calendar,
  ArrowRight,
} from 'lucide-react';
import { VacancyItem, formatClosingDateDisplay } from '../data/mockVacancies';

interface CareersPageProps {
  onNavigate?: (path: string) => void;
  vacanciesEnabled?: boolean;
  publishedVacancies?: VacancyItem[];
}

interface UploadedFileItem {
  id: string;
  file: File;
  name: string;
  size: string;
  sizeBytes: number;
  extension: string;
}

const DEPARTMENT_OPTIONS = [
  'Information Technology Department',
  'Marketing Department',
  'Loans Department',
  'Credit Department',
  'Finance Department',
  'Member Relation Department',
] as const;

const LOCATION_OPTIONS = ['Blantyre', 'Lilongwe'] as const;

const RECRUITMENT_STEPS = [
  {
    step: '01',
    title: 'Apply Online',
    description: 'Submit your application, CV and supporting documents.',
    icon: FileSearch,
  },
  {
    step: '02',
    title: 'Review',
    description: 'Our team reviews applications and keeps suitable candidates on record.',
    icon: UserCheck,
  },
  {
    step: '03',
    title: 'Interview',
    description:
      'Shortlisted candidates may be contacted for an interview when a position becomes available.',
    icon: MessageSquare,
  },
  {
    step: '04',
    title: 'Selection',
    description: 'Candidates are evaluated fairly and transparently based on merit.',
    icon: CheckSquare,
  },
  {
    step: '05',
    title: 'Job Offer',
    description: 'A formal offer is extended to the successful candidate when a vacancy arises.',
    icon: Handshake,
  },
];

export const CareersPage: React.FC<CareersPageProps> = ({
  vacanciesEnabled = false,
  publishedVacancies = [],
}) => {
  // Future Vacancy Management Compatibility:
  // OFF (default) -> General CV submission form for future employment consideration
  // ON -> Published job vacancies with descriptions, deadlines, View Details & Apply Now
  const [selectedVacancy, setSelectedVacancy] = useState<VacancyItem | null>(null);
  const [applyingForVacancy, setApplyingForVacancy] = useState<VacancyItem | null>(null);

  // Applicant Form State
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [department, setDepartment] = useState('');
  const [preferredLocation, setPreferredLocation] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{
    fullName?: string;
    email?: string;
    phone?: string;
    department?: string;
    preferredLocation?: string;
  }>({});

  // Single Multiple-File Upload State
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFileItem[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const applicationFormRef = useRef<HTMLElement>(null);

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 KB';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
  };

  const totalSizeBytes = uploadedFiles.reduce((acc, item) => acc + item.sizeBytes, 0);
  const totalSizeFormatted = formatBytes(totalSizeBytes);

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
        uploadedFiles.some(
          (existing) => existing.name === file.name && existing.sizeBytes === file.size
        ) ||
        newItems.some((added) => added.name === file.name && added.sizeBytes === file.size);

      if (isDuplicate) {
        errors.push(`"${file.name}" is already attached.`);
        return;
      }

      if (!allowedExtensions.includes(ext)) {
        errors.push(
          `"${file.name}": Unsupported format. Accepted formats: PDF, DOCX, JPG, PNG.`
        );
        return;
      }

      if (file.size === 0) {
        errors.push(`"${file.name}": File appears to be empty.`);
        return;
      }

      if (file.size > maxSizeBytes) {
        errors.push(
          `"${file.name}": File size exceeds 10 MB limit (${formatBytes(file.size)}).`
        );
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

  const validateForm = (): boolean => {
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();

    const nextErrors: {
      fullName?: string;
      email?: string;
      phone?: string;
      department?: string;
      preferredLocation?: string;
    } = {};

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
    } else if (
      !phoneFormatRegex.test(trimmedPhone) ||
      phoneDigits.length < 7 ||
      phoneDigits.length > 15
    ) {
      nextErrors.phone = 'Please enter a valid phone number.';
    }

    if (!department) {
      nextErrors.department = 'Please select a department.';
    }

    if (!preferredLocation) {
      nextErrors.preferredLocation = 'Please select a preferred location.';
    }

    setFieldErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      if (uploadedFiles.length === 0) {
        setUploadError('Please complete all required fields and attach your CV and supporting documents.');
      }
      return false;
    }

    if (uploadedFiles.length === 0) {
      setUploadError('Please attach your CV and supporting documents to submit your application.');
      return false;
    }

    return true;
  };

  const handleSubmitApplication = (e: React.FormEvent) => {
    e.preventDefault();
    setUploadError(null);

    if (!validateForm()) {
      return;
    }

    // Frontend phase only: confirm valid client-side application interaction cleanly
    setShowSuccessModal(true);
    setFullName('');
    setEmail('');
    setPhone('');
    setDepartment('');
    setPreferredLocation('');
    setFieldErrors({});
    setUploadedFiles([]);
    setApplyingForVacancy(null);
  };

  const handleApplyForVacancy = (vacancy: VacancyItem) => {
    setSelectedVacancy(null);
    setApplyingForVacancy(vacancy);
    applicationFormRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="w-full bg-[#ECF6FD] text-[#071B35] font-sans antialiased">
      {/* 1. CAREERS HERO SECTION */}
      <section className="relative w-full bg-gradient-to-b from-[#EDF6FD] to-[#E6F2FC] pt-10 sm:pt-14 pb-10 sm:pb-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Side: Heading & Supporting Text */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="lg:col-span-6 text-left space-y-5 lg:pr-4"
            >
              <div>
                <h1 className="text-3xl sm:text-4xl lg:text-[46px] font-black leading-[1.12] font-heading tracking-tight text-[#071B35]">
                  Careers at{' '}
                  <span className="block text-[#00B1F0]">Polymed SACCO</span>
                </h1>
                <div className="w-16 h-1.5 bg-[#00B1F0] rounded-full mt-3.5" />
              </div>

              <div className="space-y-4 text-slate-700 text-sm sm:text-base leading-relaxed max-w-xl">
                <p>
                  Join our team and be part of a mission that empowers healthcare professionals and
                  community members through innovative and trustworthy financial solutions.
                </p>
                <p>
                  At Polymed SACCO, we value learning, professional growth, teamwork and dedicated
                  service to our members across Malawi.
                </p>
              </div>
            </motion.div>

            {/* Right Side: Team Meeting Photograph */}
            <motion.div
              initial={{ opacity: 0, scale: 0.99 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35 }}
              className="lg:col-span-6 flex items-center justify-center lg:justify-end"
            >
              <div className="w-full max-w-xl rounded-2xl overflow-hidden bg-white p-1.5 shadow-lg shadow-sky-950/10 border border-slate-200/80">
                {!heroImgFailed ? (
                  <img
                    src="/images/careers-a.png"
                    alt="Diverse Polymed SACCO team members working together in a meeting"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-auto aspect-[16/10] object-cover rounded-xl select-none"
                  />
                ) : (
                  <div className="w-full aspect-[16/10] rounded-xl bg-gradient-to-br from-[#E3F3FC] to-[#CDEAF9] flex flex-col items-center justify-center p-6 text-center">
                    <Briefcase className="w-12 h-12 text-[#00B1F0] mb-3" />
                    <p className="text-base font-bold text-[#071B35]">Polymed SACCO Careers</p>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. DYNAMIC VACANCIES (Shown ONLY when future IT Dashboard setting is ON) */}
      {vacanciesEnabled && publishedVacancies.length > 0 && (
        <section className="pb-12 sm:pb-14">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-8">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#071B35] font-heading tracking-tight">
                Current Job Vacancies
              </h2>
              <div className="w-16 h-1 bg-[#00B1F0] mx-auto rounded-full mt-2.5" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {publishedVacancies.map((vacancy) => (
                <div
                  key={vacancy.id}
                  className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-3 text-left">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#00B1F0]">
                      {vacancy.department}
                    </p>
                    <h3 className="text-xl font-bold text-[#071B35] font-heading">
                      {vacancy.title}
                    </h3>
                    <p className="text-xs text-slate-600 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#00B1F0] shrink-0" />
                      <span>{vacancy.location}</span>
                      <span aria-hidden="true">·</span>
                      <span>{vacancy.employmentType}</span>
                    </p>
                    <p className="text-xs text-slate-700 font-semibold flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#00B1F0] shrink-0" />
                      <span>Deadline: {formatClosingDateDisplay(vacancy.closingDate)}</span>
                    </p>
                    <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                      {vacancy.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setSelectedVacancy(vacancy)}
                      className="flex-1 py-2.5 px-4 rounded-xl border border-slate-300 text-xs font-bold text-[#071B35] hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      View Details
                    </button>
                    <button
                      type="button"
                      onClick={() => handleApplyForVacancy(vacancy)}
                      className="flex-1 py-2.5 px-4 rounded-xl bg-[#00B1F0] hover:bg-[#009cd6] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <span>Apply Now</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 3. SUBMIT YOUR APPLICATION SECTION (Shown when Vacancies is OFF, or when applying to a selected vacancy) */}
      {(!vacanciesEnabled || applyingForVacancy) && (
        <section ref={applicationFormRef} className="pb-14 sm:pb-16">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <form
              onSubmit={handleSubmitApplication}
              noValidate
              className="bg-white rounded-3xl p-6 sm:p-10 shadow-lg shadow-sky-950/5 border border-slate-200/80"
            >
              {/* Centred Main Heading + Short Sky-Blue Underline ONLY */}
              <div className="text-center">
                <h2 className="text-2xl sm:text-3xl md:text-[34px] font-extrabold text-[#071B35] font-heading tracking-tight">
                  Submit Your Application
                </h2>
                <div className="w-16 h-1 bg-[#00B1F0] mx-auto rounded-full mt-2.5" />
              </div>

              {/* Left-Aligned Supporting Description */}
              <p className="text-left text-sm sm:text-[15px] text-slate-600 leading-relaxed mt-6 mb-7">
                {applyingForVacancy
                  ? `Applying for ${applyingForVacancy.title} (${applyingForVacancy.location}). Submit your CV and supporting documents below.`
                  : 'Interested in a future career with Polymed SACCO? Submit your CV and supporting documents, and we will keep your application on record for consideration when suitable opportunities arise.'}
              </p>

              {/* 4. Applicant Information Fields (Stacked Vertically) */}
              <div className="space-y-4 text-left">
                {/* Full Name */}
                <div>
                  <label
                    htmlFor="careers-full-name"
                    className="block text-xs sm:text-sm font-bold text-[#071B35] mb-1.5"
                  >
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="careers-full-name"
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
                      className={`w-full h-11 bg-white border rounded-xl pl-10 pr-4 text-sm text-[#071B35] placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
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
                    htmlFor="careers-email"
                    className="block text-xs sm:text-sm font-bold text-[#071B35] mb-1.5"
                  >
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="careers-email"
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
                      className={`w-full h-11 bg-white border rounded-xl pl-10 pr-4 text-sm text-[#071B35] placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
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
                    htmlFor="careers-phone"
                    className="block text-xs sm:text-sm font-bold text-[#071B35] mb-1.5"
                  >
                    Phone Number <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="careers-phone"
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
                      className={`w-full h-11 bg-white border rounded-xl pl-10 pr-4 text-sm text-[#071B35] placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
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

                {/* Department */}
                <div>
                  <label
                    htmlFor="careers-department"
                    className="block text-xs sm:text-sm font-bold text-[#071B35] mb-1.5"
                  >
                    Department <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Briefcase className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <select
                      id="careers-department"
                      required
                      value={department}
                      onChange={(e) => {
                        setDepartment(e.target.value);
                        if (fieldErrors.department) {
                          setFieldErrors((prev) => ({ ...prev, department: undefined }));
                        }
                      }}
                      className={`w-full h-11 appearance-none bg-white border rounded-xl pl-10 pr-10 text-sm transition-colors focus:outline-none focus:ring-2 cursor-pointer ${
                        department ? 'text-[#071B35]' : 'text-slate-400'
                      } ${
                        fieldErrors.department
                          ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15'
                          : 'border-slate-300 focus:border-[#00B1F0] focus:ring-[#00B1F0]/20'
                      }`}
                    >
                      <option value="" disabled>
                        Select a department
                      </option>
                      {DEPARTMENT_OPTIONS.map((dept) => (
                        <option key={dept} value={dept} className="text-[#071B35]">
                          {dept}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-4 h-4 text-slate-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                  {fieldErrors.department && (
                    <p className="mt-1 text-xs text-rose-600 font-medium">
                      {fieldErrors.department}
                    </p>
                  )}
                </div>

                {/* Preferred Location */}
                <div>
                  <label
                    htmlFor="careers-location"
                    className="block text-xs sm:text-sm font-bold text-[#071B35] mb-1.5"
                  >
                    Preferred Location <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <select
                      id="careers-location"
                      required
                      value={preferredLocation}
                      onChange={(e) => {
                        setPreferredLocation(e.target.value);
                        if (fieldErrors.preferredLocation) {
                          setFieldErrors((prev) => ({ ...prev, preferredLocation: undefined }));
                        }
                      }}
                      className={`w-full h-11 appearance-none bg-white border rounded-xl pl-10 pr-10 text-sm transition-colors focus:outline-none focus:ring-2 cursor-pointer ${
                        preferredLocation ? 'text-[#071B35]' : 'text-slate-400'
                      } ${
                        fieldErrors.preferredLocation
                          ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15'
                          : 'border-slate-300 focus:border-[#00B1F0] focus:ring-[#00B1F0]/20'
                      }`}
                    >
                      <option value="" disabled>
                        Select preferred location
                      </option>
                      {LOCATION_OPTIONS.map((loc) => (
                        <option key={loc} value={loc} className="text-[#071B35]">
                          {loc}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-4 h-4 text-slate-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                  {fieldErrors.preferredLocation && (
                    <p className="mt-1 text-xs text-rose-600 font-medium">
                      {fieldErrors.preferredLocation}
                    </p>
                  )}
                </div>
              </div>

              {/* 5. Single Multiple-File Upload Area */}
              <div className="mt-7">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  multiple
                  accept=".pdf,.docx,.jpg,.jpeg,.png"
                  className="hidden"
                />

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
                    Attach your CV and supporting documents.
                  </p>

                  {/* Accepted Formats */}
                  <p className="text-xs sm:text-sm text-slate-700 font-medium mt-1">
                    <span className="text-[#00B1F0] font-bold">Accepted formats:</span> PDF, DOCX,
                    JPG, PNG
                  </p>

                  {/* Selected Files List */}
                  {uploadedFiles.length > 0 && (
                    <div className="mt-5 space-y-2 text-left max-w-2xl mx-auto">
                      {uploadedFiles.map((fileItem) => (
                        <div
                          key={fileItem.id}
                          onClick={(e) => e.stopPropagation()}
                          className="p-3 bg-slate-50/70 border border-slate-200 rounded-xl flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="font-bold text-[#071B35] text-xs sm:text-sm truncate">
                              {fileItem.name}
                            </p>
                            <p className="text-[11px] text-slate-500 font-medium">
                              {fileItem.extension} · {fileItem.size}
                            </p>
                          </div>

                          <div className="flex items-center gap-2.5 shrink-0">
                            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRemoveFile(fileItem.id);
                              }}
                              aria-label={`Remove ${fileItem.name}`}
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

                  {/* Sky-Blue Choose Files Button */}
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
                        {uploadedFiles.length} file{uploadedFiles.length > 1 ? 's' : ''} selected (
                        {totalSizeFormatted})
                      </span>
                    )}
                  </div>

                  {/* Upload Hints Row Directly Underneath Choose Files Button */}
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
              </div>

              {/* Validation Error Message */}
              {uploadError && (
                <div className="mt-4 p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-3 text-rose-700 text-xs sm:text-sm font-medium text-left">
                  <AlertCircle className="w-5 h-5 shrink-0 text-rose-500" />
                  <span>{uploadError}</span>
                </div>
              )}

              {/* 6. Full-Width Submit Your Application Button */}
              <div className="mt-6">
                <button
                  type="submit"
                  className="w-full py-3.5 sm:py-4 px-6 rounded-full bg-[#00B1F0] hover:bg-[#009cd6] text-white font-extrabold text-sm sm:text-base flex items-center justify-center gap-2.5 shadow-md shadow-sky-500/20 transition-all active:scale-[0.99] cursor-pointer"
                >
                  <Send className="w-5 h-5 text-white stroke-[2.2]" />
                  <span>Submit Your Application</span>
                </button>
              </div>
            </form>
          </div>
        </section>
      )}

      {/* 7. OUR RECRUITMENT PROCESS */}
      <section className="py-14 sm:py-18 bg-white border-t border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Centred Main Heading */}
          <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-14">
            <h2 className="text-2xl sm:text-3xl md:text-[34px] font-extrabold text-[#071B35] font-heading tracking-tight">
              Our Recruitment Process
            </h2>
            <div className="w-16 h-1 bg-[#00B1F0] mx-auto rounded-full mt-2.5" />
          </div>

          {/* 5 Horizontally Arranged Steps on Desktop Connected by Dashed Sky-Blue Line */}
          <div className="relative">
            <div
              aria-hidden="true"
              className="hidden lg:block absolute top-9 left-[10%] right-[10%] border-t-2 border-dashed border-[#00B1F0] z-0 pointer-events-none"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 relative z-10">
              {RECRUITMENT_STEPS.map((item) => {
                const StepIcon = item.icon;
                return (
                  <div
                    key={item.step}
                    className="flex flex-col items-center text-center"
                  >
                    {/* Pale-Blue Icon Container with Sky-Blue Outline Icon */}
                    <div className="w-18 h-18 sm:w-[74px] sm:h-[74px] rounded-2xl bg-[#EBF7FD] border-2 border-[#BDE3F8] shadow-xs flex items-center justify-center text-[#00B1F0] shrink-0">
                      <StepIcon className="w-8 h-8 stroke-[1.8]" />
                    </div>

                    <h3 className="text-lg font-extrabold text-[#071B35] font-heading mt-4 mb-1.5">
                      {item.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-[230px]">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* FUTURE VACANCY DETAILS MODAL (Active when Vacancies ON is integrated) */}
      {selectedVacancy && (
        <div
          onClick={() => setSelectedVacancy(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-100 p-6 sm:p-8 space-y-5 text-left"
          >
            <div className="flex items-start justify-between pb-4 border-b border-slate-100">
              <div className="space-y-1.5 pr-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#00B1F0]">
                  {selectedVacancy.department}
                </p>
                <h3 className="font-extrabold text-2xl text-[#071B35] font-heading">
                  {selectedVacancy.title}
                </h3>
                <p className="text-xs text-slate-600">
                  {selectedVacancy.location} · {selectedVacancy.employmentType} · Deadline:{' '}
                  {formatClosingDateDisplay(selectedVacancy.closingDate)}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close vacancy details"
                onClick={() => setSelectedVacancy(null)}
                className="p-2 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-sm text-slate-700">
              <div>
                <h4 className="text-xs font-bold text-[#071B35] uppercase tracking-wider mb-1">
                  Job Description
                </h4>
                <p className="leading-relaxed text-slate-600">{selectedVacancy.description}</p>
              </div>

              {selectedVacancy.responsibilities.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-[#071B35] uppercase tracking-wider mb-1.5">
                    Responsibilities
                  </h4>
                  <ul className="list-disc pl-5 space-y-1 text-slate-600">
                    {selectedVacancy.responsibilities.map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>
                </div>
              )}

              {selectedVacancy.requirements.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-[#071B35] uppercase tracking-wider mb-1.5">
                    Requirements
                  </h4>
                  <ul className="list-disc pl-5 space-y-1 text-slate-600">
                    {selectedVacancy.requirements.map((q, i) => (
                      <li key={i}>{q}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelectedVacancy(null)}
                className="px-5 py-2.5 rounded-full border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => handleApplyForVacancy(selectedVacancy)}
                className="px-6 py-2.5 rounded-full bg-[#00B1F0] hover:bg-[#009cd6] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>Apply Now</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CLIENT-SIDE APPLICATION CONFIRMATION MODAL */}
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
              className="relative bg-white rounded-3xl max-w-md w-full p-8 shadow-2xl border border-slate-100 text-center space-y-4"
            >
              <button
                type="button"
                aria-label="Close confirmation"
                onClick={() => setShowSuccessModal(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 rounded-full transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-9 h-9 stroke-[2.2]" />
              </div>

              <h3 className="text-xl sm:text-2xl font-extrabold text-[#071B35] font-heading">
                Application Submitted Successfully!
              </h3>

              <p className="text-sm text-slate-600 leading-relaxed">
                Thank you for submitting your CV and supporting documents to Polymed SACCO. Your
                application has been recorded for consideration when suitable opportunities arise.
              </p>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setShowSuccessModal(false)}
                  className="w-full py-3 rounded-full bg-[#00B1F0] hover:bg-[#009cd6] text-white font-bold text-sm transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
export default CareersPage;
