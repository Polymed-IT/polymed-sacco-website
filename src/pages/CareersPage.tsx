import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  User,
  Mail,
  Phone,
  Briefcase,
  MapPin,
  ChevronDown,
  ChevronRight,
  UploadCloud,
  Folder,
  Layers,
  HardDrive,
  Send,
  CheckCircle2,
  AlertCircle,
  Trash2,
  X,
  Calendar,
  ArrowRight,
  Lock,
  Check,
  ArrowLeft,
  Home,
} from 'lucide-react';
import { VacancyItem, formatClosingDateDisplay } from '../data/mockVacancies';

type ApplicationPhase = 'phase1' | 'phase2' | 'phase3' | 'phase4';

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => reject(new Error(`Failed to read "${file.name}". Please re-attach and try again.`));
    reader.readAsDataURL(file);
  });
}

function generateSubmissionToken(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `app_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

const CareersNoVacanciesIllustration: React.FC = () => (
  <svg
    viewBox="0 0 320 220"
    className="w-full max-w-[330px] sm:max-w-[360px] h-auto mx-auto select-none"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="envBackGrad" x1="68" y1="42" x2="246" y2="196" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0284C7" />
        <stop offset="100%" stopColor="#0369A1" />
      </linearGradient>
      <linearGradient id="envFrontGrad" x1="68" y1="98" x2="246" y2="196" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0095F6" />
        <stop offset="100%" stopColor="#0066CC" />
      </linearGradient>
      <linearGradient id="envBottomGrad" x1="76" y1="140" x2="238" y2="196" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#38BDF8" />
        <stop offset="100%" stopColor="#0284C7" />
      </linearGradient>
    </defs>

    {/* Soft organic backdrop shape */}
    <path
      d="M46 132C38 92 74 50 130 44C188 38 248 64 256 114C264 164 214 202 150 200C86 198 54 172 46 132Z"
      fill="#E6F4FE"
    />

    {/* Soft floor shadow */}
    <ellipse cx="154" cy="198" rx="92" ry="8" fill="#CBD5E1" opacity="0.55" />

    {/* Dashed flight trail + paper airplane */}
    <path
      d="M232 76C252 86 262 110 246 130"
      stroke="#38BDF8"
      strokeWidth="2.2"
      strokeDasharray="4 4"
      strokeLinecap="round"
    />
    <path d="M246 56L282 44L262 78L256 64L246 56Z" fill="#0284C7" />
    <path d="M282 44L256 64L262 78L268 65L282 44Z" fill="#38BDF8" />

    {/* Envelope Back & Top Open Flap */}
    <path d="M68 96L154 38L240 96V184C240 190.627 234.627 196 228 196H80C73.373 196 68 190.627 68 184V96Z" fill="url(#envBackGrad)" />

    {/* Emerging White CV Document */}
    <g>
      <rect
        x="96"
        y="26"
        width="116"
        height="140"
        rx="10"
        fill="#FFFFFF"
        stroke="#DBEAFE"
        strokeWidth="1.8"
      />
      {/* Folded top-right document corner */}
      <path d="M192 26L212 46H198C194.686 46 192 43.314 192 40V26Z" fill="#E0F2FE" />

      {/* Bold CV Title */}
      <text
        x="114"
        y="53"
        fill="#0066CC"
        fontFamily="system-ui, -apple-system, sans-serif"
        fontWeight="900"
        fontSize="20"
        letterSpacing="0.5"
      >
        CV
      </text>

      {/* Blue Circle Checkmarks & Resume Lines */}
      <circle cx="120" cy="72" r="7" fill="#00AEEF" />
      <path d="M116.5 72L119 74.5L123.5 69.5" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="134" y="67" width="60" height="4" rx="2" fill="#60A5FA" />
      <rect x="134" y="74" width="44" height="3.5" rx="1.75" fill="#BFDBFE" />

      <circle cx="120" cy="94" r="7" fill="#00AEEF" />
      <path d="M116.5 94L119 96.5L123.5 91.5" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="134" y="89" width="56" height="4" rx="2" fill="#60A5FA" />
      <rect x="134" y="96" width="48" height="3.5" rx="1.75" fill="#BFDBFE" />

      <circle cx="120" cy="116" r="7" fill="#00AEEF" />
      <path d="M116.5 116L119 118.5L123.5 113.5" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="134" y="111" width="62" height="4" rx="2" fill="#60A5FA" />
      <rect x="134" y="118" width="40" height="3.5" rx="1.75" fill="#BFDBFE" />
    </g>

    {/* Envelope Front Left/Right Flaps */}
    <path
      d="M68 96L154 150L240 96V184C240 190.627 234.627 196 228 196H80C73.373 196 68 190.627 68 184V96Z"
      fill="url(#envFrontGrad)"
    />
    {/* Envelope Bottom Triangle Flap */}
    <path
      d="M72 193L146 138C150.7 134.5 157.3 134.5 162 138L236 193C233.8 194.9 231 196 228 196H80C77 196 74.2 194.9 72 193Z"
      fill="url(#envBottomGrad)"
    />
  </svg>
);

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
    stepNumber: '01',
    id: 'apply',
    title: 'Apply Online',
    description: 'Submit your application, CV and supporting documents.',
  },
  {
    stepNumber: '02',
    id: 'review',
    title: 'Review',
    description: 'Our team reviews applications and keeps suitable candidates on record.',
  },
  {
    stepNumber: '03',
    id: 'interview',
    title: 'Interview',
    description:
      'Shortlisted candidates may be contacted for an interview when a position becomes available.',
  },
  {
    stepNumber: '04',
    id: 'offer',
    title: 'Job Offer',
    description: 'A formal offer is extended to the successful candidate when a vacancy arises.',
  },
] as const;

const STEP_DURATION_MS = 2200;

const RecruitmentStepIcon: React.FC<{
  stepId: 'apply' | 'review' | 'interview' | 'offer';
}> = ({ stepId }) => {
  if (stepId === 'apply') {
    return (
      <svg
        viewBox="0 0 64 64"
        className="w-14 h-14 text-white"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M17 10H38L49 21V52C49 53.6569 47.6569 55 46 55H17C15.3431 55 14 53.6569 14 52V13C14 11.3431 15.3431 10 17 10Z"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path
          d="M38 10V21H49"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="25.5" cy="24" r="3.6" fill="currentColor" />
        <path
          d="M19.5 33.5C19.5 30.6 22.1 28.8 25.5 28.8C28.9 28.8 31.5 30.6 31.5 33.5"
          fill="currentColor"
        />
        <line x1="35.5" y1="26" x2="42.5" y2="26" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="35.5" y1="32" x2="42.5" y2="32" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="20.5" y1="40.5" x2="42.5" y2="40.5" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="20.5" y1="47" x2="36.5" y2="47" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
      </svg>
    );
  }

  if (stepId === 'review') {
    return (
      <svg
        viewBox="0 0 64 64"
        className="w-14 h-14 text-white"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect
          x="15"
          y="13"
          width="30"
          height="39"
          rx="4.5"
          stroke="currentColor"
          strokeWidth="3.4"
        />
        <path
          d="M23.5 13V10.5C23.5 9.39543 24.3954 8.5 25.5 8.5H34.5C35.6046 8.5 36.5 9.39543 36.5 10.5V13"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <circle cx="30" cy="8.5" r="2.2" fill="currentColor" />
        <path
          d="M21 24.5L23.5 27L28 22.5"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <line x1="31.5" y1="25" x2="39" y2="25" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        <path
          d="M21 34.5L23.5 37L28 32.5"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <line x1="31.5" y1="35" x2="37.5" y2="35" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        <path
          d="M21 44.5L23.5 47L28 42.5"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="43.5" cy="41.5" r="8.5" fill="#00B1F0" stroke="currentColor" strokeWidth="3.4" />
        <line x1="50" y1="48" x2="55.5" y2="53.5" stroke="currentColor" strokeWidth="3.8" strokeLinecap="round" />
      </svg>
    );
  }

  if (stepId === 'interview') {
    return (
      <svg
        viewBox="0 0 64 64"
        className="w-14 h-14 text-white"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect x="21" y="10" width="22" height="14" rx="5" fill="currentColor" />
        <path d="M29 24L32 28.5L35 24" fill="currentColor" />
        <circle cx="27" cy="17" r="1.7" fill="#00B1F0" />
        <circle cx="32" cy="17" r="1.7" fill="#00B1F0" />
        <circle cx="37" cy="17" r="1.7" fill="#00B1F0" />
        <circle cx="19.5" cy="36" r="4.8" fill="currentColor" />
        <path
          d="M11 51.5C11 46.5 14.8 43 19.5 43C24.2 43 28 46.5 28 51.5H11Z"
          fill="currentColor"
        />
        <circle cx="44.5" cy="36" r="4.8" fill="currentColor" />
        <path
          d="M36 51.5C36 46.5 39.8 43 44.5 43C49.2 43 53 46.5 53 51.5H36Z"
          fill="currentColor"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 64 64"
      className="w-14 h-14 text-white"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <line x1="32" y1="10.5" x2="32" y2="16.5" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
      <line x1="21" y1="13" x2="24.8" y2="18.2" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
      <line x1="43" y1="13" x2="39.2" y2="18.2" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M9 28L16 25L20 39L13 42L9 28Z" fill="currentColor" />
      <path d="M55 28L48 25L44 39L51 42L55 28Z" fill="currentColor" />
      <path
        d="M18 28L26.5 23.5C28.2 22.6 30.3 22.8 31.8 24L35.5 27L31 31.5C29.6 32.9 27.4 32.9 26 31.5L25 30.5"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M46 28L37.5 23.5C35.8 22.6 33.7 22.8 32.2 24"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M19 37.5L27 44.5C28.6 45.9 31 45.9 32.6 44.5L44.5 34.5"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <line x1="29" y1="36" x2="35" y2="41.5" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <line x1="33.5" y1="32.5" x2="39" y2="37.5" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
};

const RecruitmentProcessSection: React.FC = () => {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const [activeStepIndex, setActiveStepIndex] = useState(0);

  useEffect(() => {
    if (shouldReduceMotion) return;
    const timer = window.setInterval(() => {
      setActiveStepIndex((prev) => (prev + 1) % RECRUITMENT_STEPS.length);
    }, STEP_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [shouldReduceMotion]);

  return (
    <section className="py-14 sm:py-18 lg:py-20 bg-[#FCFDFE] border-t border-slate-200/70">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Centered Heading */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <h2 className="text-2xl sm:text-3xl md:text-[36px] font-extrabold text-[#071B35] font-heading tracking-tight">
            Our Recruitment Process
          </h2>
          <div className="w-16 h-1.5 bg-[#00B1F0] mx-auto rounded-full mt-3" />
        </div>

        {/* Sequential Recruitment Steps Connected by Dashed Sky-Blue Line */}
        <div className="relative">
          {/* Desktop Horizontal Dashed Connector Line (centered on 116px icon square) */}
          <svg
            aria-hidden="true"
            className="hidden lg:block absolute top-[58px] left-[12.5%] w-[75%] h-[4px] -translate-y-1/2 z-0 pointer-events-none"
            preserveAspectRatio="none"
            viewBox="0 0 900 4"
            fill="none"
          >
            <line
              x1="0"
              y1="2"
              x2="900"
              y2="2"
              stroke="#00B1F0"
              strokeWidth="2.5"
              strokeDasharray="7 7"
              strokeLinecap="round"
            />
          </svg>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8 relative z-10">
            {RECRUITMENT_STEPS.map((item, idx) => {
              const isActive = !shouldReduceMotion && activeStepIndex === idx;

              return (
                <div
                  key={item.id}
                  className="flex flex-col items-center text-center"
                >
                  {/* Completely Stationary Solid Sky-Blue Rounded Square, White Icon & STEP Badge */}
                  <div className="relative mb-5">
                    {/* Sequential Smooth Sky-Blue Outline Ring Following the Rounded-Square Shape */}
                    <AnimatePresence>
                      {isActive && (
                        <motion.svg
                          key={`step-outline-${item.id}`}
                          aria-hidden="true"
                          viewBox="0 0 132 132"
                          fill="none"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.28, ease: 'easeOut' }}
                          className="pointer-events-none absolute -inset-[8px] w-[132px] h-[132px] z-10"
                        >
                          {/* Subtle Rounded-Square Base Outline */}
                          <rect
                            x="3"
                            y="3"
                            width="126"
                            height="126"
                            rx="31"
                            stroke="#BAE6FD"
                            strokeWidth="2.5"
                            strokeOpacity="0.65"
                          />
                          {/* Smooth Animated Highlight Arc Gliding Around the Rounded-Square Container */}
                          <motion.rect
                            x="3"
                            y="3"
                            width="126"
                            height="126"
                            rx="31"
                            pathLength={100}
                            stroke="#00B1F0"
                            strokeWidth="3.5"
                            strokeLinecap="round"
                            strokeDasharray="36 64"
                            initial={{ strokeDashoffset: 0 }}
                            animate={{ strokeDashoffset: -100 }}
                            transition={{
                              duration: STEP_DURATION_MS / 1000,
                              ease: 'easeInOut',
                            }}
                            style={{
                              filter: 'drop-shadow(0 0 5px rgba(0, 177, 240, 0.45))',
                            }}
                          />
                        </motion.svg>
                      )}
                    </AnimatePresence>

                    <div className="relative z-10 w-[116px] h-[116px] rounded-[26px] bg-[#00B1F0] flex items-center justify-center shadow-[0_8px_20px_-6px_rgba(7,27,53,0.12)]">
                      <RecruitmentStepIcon stepId={item.id} />

                      {/* Static Bottom-Right Circular STEP Badge (No Animation) */}
                      <span
                        aria-hidden="true"
                        className="absolute -bottom-2 -right-2 z-20 w-[46px] h-[46px] rounded-full bg-[#00B1F0] border-[3px] border-white text-white flex flex-col items-center justify-center shadow-md shadow-sky-950/15 select-none"
                      >
                        <span className="text-[8px] font-bold uppercase tracking-wider leading-none opacity-95">
                          STEP
                        </span>
                        <span className="text-sm font-black leading-tight tabular-nums">
                          {item.stepNumber}
                        </span>
                      </span>
                    </div>
                  </div>

                  {/* Step Title & Description */}
                  <h3 className="text-lg sm:text-xl font-extrabold text-[#00B1F0] font-heading mb-2">
                    <span className="sr-only">Step {item.stepNumber}: </span>
                    {item.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-[#071B35]/85 leading-relaxed max-w-[235px] mx-auto">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export const CareersPage: React.FC<CareersPageProps> = ({
  onNavigate,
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

  // Four-Phase Application Flow: phase1 (No Vacancies) -> phase2 (Form) -> phase3 (Submitting) -> phase4 (Success)
  const [phase, setPhase] = useState<ApplicationPhase>('phase1');
  const [submitProgress, setSubmitProgress] = useState(0);

  // Single Multiple-File Upload & Submission State
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFileItem[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const applicationFormRef = useRef<HTMLElement>(null);
  const submissionTokenRef = useRef<string>(generateSubmissionToken());
  const isSubmitting = phase === 'phase3';

  useEffect(() => {
    if (phase !== 'phase3') return;
    setSubmitProgress(18);
    const interval = setInterval(() => {
      setSubmitProgress((prev) => {
        if (prev >= 90) return prev;
        const step = prev < 55 ? 14 : prev < 78 ? 7 : 3;
        return Math.min(90, prev + step);
      });
    }, 180);
    return () => clearInterval(interval);
  }, [phase]);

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
    if (!isSubmitting) {
      setIsDragOver(true);
    }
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
    if (isSubmitting) return;
    handleProcessFiles(e.dataTransfer.files);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!isSubmitting) {
      handleProcessFiles(e.target.files);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRemoveFile = (id: string) => {
    if (isSubmitting) return;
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

  const handleEnterPhase2 = () => {
    setUploadError(null);
    setPhase('phase2');
    applicationFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleBackToPhase1 = () => {
    // Preserve all entered applicant details and uploaded files; never submit on Back
    setUploadError(null);
    setPhase('phase1');
  };

  const handleSubmitApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (phase === 'phase3') return;

    setUploadError(null);

    if (!validateForm()) {
      return;
    }

    setPhase('phase3');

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

      const response = await fetch('/api/careers-application', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          submissionToken: submissionTokenRef.current,
          applicant: {
            fullName: fullName.trim(),
            email: email.trim(),
            phone: phone.trim(),
            department,
            preferredLocation,
            vacancyTitle: applyingForVacancy?.title || '',
          },
          files: filesWithContent,
          timestamp: new Date().toISOString(),
        }),
      });

      const result = await response.json().catch(() => null);

      if (!response.ok || !result?.success) {
        throw new Error(
          result?.error ||
            'We could not submit your application right now. Please try again.'
        );
      }

      setSubmitProgress(100);
      await new Promise((resolve) => setTimeout(resolve, 220));

      // Clear form state & rotate idempotency token ONLY after confirmed backend receipt
      setFullName('');
      setEmail('');
      setPhone('');
      setDepartment('');
      setPreferredLocation('');
      setFieldErrors({});
      setUploadedFiles([]);
      setApplyingForVacancy(null);
      setUploadError(null);
      submissionTokenRef.current = generateSubmissionToken();
      setPhase('phase4');
    } catch (err) {
      // Return to Phase 2 preserving all entered fields, files, and submissionToken for safe retry
      const message =
        err instanceof Error && err.message
          ? err.message
          : 'Network error while submitting your application. Please check your connection and try again.';
      setSubmitProgress(0);
      setUploadError(message);
      setPhase('phase2');
    }
  };

  const handleBackToCareers = () => {
    setUploadError(null);
    setPhase('phase1');
    onNavigate?.('/careers');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleApplyForVacancy = (vacancy: VacancyItem) => {
    setSelectedVacancy(null);
    setUploadError(null);
    setApplyingForVacancy(vacancy);
    setPhase('phase2');
    applicationFormRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="w-full bg-[#FCFDFE] text-[#071B35] font-sans antialiased">
      {/* 1. CAREERS INTRODUCTION SECTION (Two elements only: Left intro text, Right photograph) */}
      <section className="relative w-full bg-gradient-to-r from-[#edf4fe] via-[#f3f7fd] to-[#e8f1fd] overflow-hidden py-6 sm:py-9 lg:py-11 border-b border-slate-200/60">
        <div className="absolute top-6 left-1/4 w-72 h-72 bg-blue-200/40 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/3 left-10 w-96 h-96 bg-white/60 rounded-full blur-2xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative w-full z-10">
          {/* Breadcrumb Navigation */}
          <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-500 mb-3 sm:mb-4 font-medium">
            <button
              type="button"
              onClick={() => onNavigate && onNavigate('/')}
              className="hover:text-[#1a56db] transition-colors cursor-pointer"
            >
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-[#00B1F0] font-semibold">Careers</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-stretch">
            {/* Left Side: Heading & Supporting Text */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="lg:col-span-6 flex flex-col justify-start space-y-5 text-left pt-1 sm:pt-2 lg:pt-3 pb-2 lg:pr-4"
            >
              <div>
                <h1 className="text-3xl sm:text-4xl lg:text-[46px] font-black leading-[1.12] font-heading tracking-tight text-[#071B35]">
                  Careers at{' '}
                  <span className="block text-[#00B1F0]">POLYMED SACCO</span>
                </h1>
                <div className="w-16 h-1.5 bg-[#00B1F0] rounded-full mt-3.5" />
              </div>

              <div className="space-y-3.5 text-slate-700 text-sm sm:text-[15px] leading-relaxed max-w-xl font-normal">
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

            {/* Right Side: Careers Hero Photograph */}
            <motion.div
              initial={{ opacity: 0, scale: 0.99 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35 }}
              className="lg:col-span-6 relative flex items-center justify-center lg:justify-end"
            >
              <div className="w-full max-w-xl rounded-2xl overflow-hidden bg-white p-1.5 shadow-lg shadow-sky-950/10 border border-slate-200/80">
                <img
                  id="careers-hero-photo"
                  src="/images/careers-1.webp?v=2"
                  alt="Polymed SACCO team members celebrating together"
                  loading="eager"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="block w-full h-auto object-contain rounded-xl select-none"
                />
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

      {/* 3. JOIN OUR TEAM — FOUR-PHASE APPLICATION SECTION (phase1 -> phase2 -> phase3 -> phase4) */}
      {(!vacanciesEnabled || applyingForVacancy) && (
        <section
          ref={applicationFormRef}
          id="apply-future-opportunities"
          className="w-full bg-[#F1F4F6] py-14 sm:py-16 lg:py-20"
        >
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Centered Section Heading */}
            <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
              <h2 className="text-2xl sm:text-3xl md:text-[34px] font-extrabold text-[#071B35] font-heading tracking-tight">
                Join Our Team
              </h2>
              <div className="w-16 h-1.5 bg-[#00B1F0] mx-auto rounded-full mt-2.5" />
            </div>

            <AnimatePresence mode="wait">
              {/* PHASE 1: NO VACANCIES / INITIAL STATE (Left Illustration, Vertical Divider, Right Content) */}
              {phase === 'phase1' && (
                <motion.div
                  key="careers-phase-1"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                  className="bg-white rounded-3xl p-7 sm:p-10 lg:p-12 border border-slate-200/70 shadow-lg shadow-sky-950/5"
                >
                  <div className="grid grid-cols-1 md:grid-cols-[1fr_1px_1.05fr] gap-8 lg:gap-11 items-center">
                    {/* Left: Large Prominent CV / Envelope Illustration (No Flower Pot) */}
                    <div className="flex items-center justify-center">
                      <CareersNoVacanciesIllustration />
                    </div>

                    {/* Thin Vertical Divider */}
                    <div
                      aria-hidden="true"
                      className="hidden md:block w-px h-full min-h-[240px] bg-slate-200/90"
                    />

                    {/* Right: Vacancy Announcement, Text, CTA Pill Button & Privacy Notice */}
                    <div className="flex flex-col items-start text-left">
                      <h3 className="text-2xl sm:text-[28px] lg:text-[31px] font-extrabold text-[#071B35] font-heading leading-[1.2] tracking-tight">
                        There are currently
                        <br className="hidden sm:inline" /> no vacancies available.
                      </h3>

                      <div className="w-12 h-1.5 bg-[#00B1F0] rounded-full mt-3.5" />

                      <p className="mt-4 text-sm sm:text-[15px] text-slate-600 leading-relaxed max-w-md">
                        We appreciate your interest in joining Polymed SACCO. Submit your CV and we
                        will keep it on file for future opportunities that match your skills and
                        experience.
                      </p>

                      <div className="mt-6">
                        <button
                          type="button"
                          onClick={handleEnterPhase2}
                          className="px-8 sm:px-9 py-3.5 sm:py-4 rounded-full bg-[#00AEEF] hover:bg-[#009cd6] text-white font-extrabold text-sm sm:text-base inline-flex items-center justify-center gap-2.5 shadow-md shadow-sky-500/25 transition-all active:scale-[0.99] cursor-pointer"
                        >
                          <span>Apply for Future Opportunities</span>
                          <ArrowRight className="w-5 h-5 stroke-[2.5]" />
                        </button>
                      </div>

                      <div className="mt-4 flex items-center gap-2 text-xs sm:text-[13px] font-medium text-slate-600">
                        <Lock className="w-4 h-4 text-[#071B35] shrink-0 stroke-[2.2]" />
                        <span>Your information is secure and confidential.</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* PHASE 2: APPLICATION FORM (Replaces Phase 1 completely) */}
              {phase === 'phase2' && (
                <motion.form
                  key="careers-phase-2"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                  onSubmit={handleSubmitApplication}
                  noValidate
                  className="max-w-4xl mx-auto bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/80 shadow-lg shadow-sky-950/5"
                >
                  {/* Form Header */}
                  <div className="text-center mb-7">
                    <h3 className="text-xl sm:text-2xl font-extrabold text-[#071B35] font-heading tracking-tight">
                      Application Form
                    </h3>
                    <p className="mt-1 text-xs sm:text-sm text-slate-600">
                      Complete your details and upload your CV and supporting documents.
                    </p>
                  </div>

                  <div className="space-y-4 text-left">
                    {applyingForVacancy && (
                      <div className="p-3.5 rounded-xl bg-[#EBF7FD] border border-[#BDE3F8] text-left flex items-center justify-between gap-3">
                        <p className="text-xs sm:text-sm font-semibold text-[#071B35]">
                          Applying for:{' '}
                          <span className="text-[#00B1F0] font-bold">
                            {applyingForVacancy.title}
                          </span>{' '}
                          ({applyingForVacancy.location})
                        </p>
                        <button
                          type="button"
                          onClick={() => setApplyingForVacancy(null)}
                          className="text-slate-500 hover:text-[#071B35] p-1 rounded-md cursor-pointer"
                          aria-label="Clear selected vacancy"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    )}

                    {/* Row 1: Full Name & Email Address */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* 1. Full Name */}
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
                          <p className="mt-1 text-xs text-rose-600 font-medium">
                            {fieldErrors.fullName}
                          </p>
                        )}
                      </div>

                      {/* 2. Email Address */}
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
                          <p className="mt-1 text-xs text-rose-600 font-medium">
                            {fieldErrors.email}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Row 2: Phone Number & Department of Interest */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* 3. Phone Number */}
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
                          <p className="mt-1 text-xs text-rose-600 font-medium">
                            {fieldErrors.phone}
                          </p>
                        )}
                      </div>

                      {/* 4. Department of Interest */}
                      <div>
                        <label
                          htmlFor="careers-department"
                          className="block text-xs sm:text-sm font-bold text-[#071B35] mb-1.5"
                        >
                          Department of Interest <span className="text-red-500">*</span>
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
                    </div>

                    {/* 5. Preferred Location */}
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

                    {/* 6. CV and Supporting Documents Upload Area */}
                    <div className="pt-1">
                      <label className="block text-xs sm:text-sm font-bold text-[#071B35] mb-2 text-left">
                        CV and Supporting Documents <span className="text-red-500">*</span>
                      </label>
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
                        className={`border-2 border-dashed border-[#00B1F0] rounded-2xl p-5 sm:p-6 text-center transition-colors cursor-pointer ${
                          isDragOver ? 'bg-[#F2FAFE]' : 'bg-white hover:bg-[#FAFDFF]'
                        }`}
                      >
                        <div className="w-11 h-11 text-[#00B1F0] mx-auto flex items-center justify-center mb-1.5">
                          <UploadCloud className="w-10 h-10 stroke-[1.8]" />
                        </div>

                        <p className="text-sm sm:text-base font-extrabold text-[#071B35] font-heading">
                          Drag &amp; drop your files here or click to browse
                        </p>

                        <p className="text-xs sm:text-sm text-slate-600 mt-1">
                          Attach your CV and supporting documents.
                        </p>

                        <p className="text-xs sm:text-sm text-slate-700 font-medium mt-1">
                          <span className="text-[#00B1F0] font-bold">Accepted formats:</span> PDF,
                          DOCX, JPG, PNG.
                        </p>

                        {uploadedFiles.length > 0 && (
                          <div className="mt-4 space-y-2 text-left">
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

                        {/* Choose Files Button */}
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="mt-4 flex flex-wrap items-center justify-center gap-3"
                        >
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              fileInputRef.current?.click();
                            }}
                            className="bg-[#00AEEF] hover:bg-[#009cd6] text-white font-bold px-7 py-2.5 rounded-full inline-flex items-center gap-2 text-xs sm:text-sm cursor-pointer shadow-xs transition-colors"
                          >
                            <Folder className="w-4 h-4 text-white stroke-[2.2]" />
                            <span>Choose Files</span>
                          </button>

                          {uploadedFiles.length > 0 && (
                            <span className="text-xs sm:text-sm font-bold text-[#00B1F0]">
                              {uploadedFiles.length} file{uploadedFiles.length > 1 ? 's' : ''}{' '}
                              selected ({totalSizeFormatted})
                            </span>
                          )}
                        </div>

                        {/* Upload Hints Row */}
                        <div className="mt-4 flex flex-wrap items-center justify-center gap-3 sm:gap-5 text-xs text-slate-600 font-medium">
                          <div className="inline-flex items-center gap-1.5">
                            <Layers className="w-4 h-4 text-[#00B1F0] stroke-[2]" />
                            <span>Multiple files allowed.</span>
                          </div>
                          <span className="hidden sm:inline-block w-px h-4 bg-slate-300" />
                          <div className="inline-flex items-center gap-1.5">
                            <HardDrive className="w-4 h-4 text-[#00B1F0] stroke-[2]" />
                            <span>
                              Max. file size: <strong className="text-[#00B1F0]">10 MB</strong> per
                              file.
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Validation / Submission Error + Back & Submit Actions */}
                  <div className="mt-6">
                    {uploadError && (
                      <div
                        role="alert"
                        className="mb-4 p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-3 text-rose-700 text-xs sm:text-sm font-medium text-left"
                      >
                        <AlertCircle className="w-5 h-5 shrink-0 text-rose-500" />
                        <span>{uploadError}</span>
                      </div>
                    )}

                    <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-3.5">
                      <button
                        type="button"
                        onClick={handleBackToPhase1}
                        className="w-full sm:w-auto px-7 py-3.5 rounded-full border border-slate-300 bg-white hover:bg-slate-50 text-[#071B35] font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors shadow-xs cursor-pointer"
                      >
                        <ArrowLeft className="w-4 h-4 shrink-0" />
                        <span>Back</span>
                      </button>

                      <button
                        type="submit"
                        className="w-full sm:flex-1 py-3.5 sm:py-4 px-8 rounded-full bg-[#00AEEF] hover:bg-[#009cd6] text-white font-extrabold text-sm sm:text-base flex items-center justify-center gap-2.5 shadow-md shadow-sky-500/20 transition-all active:scale-[0.99] cursor-pointer"
                      >
                        <Send className="w-5 h-5 text-white stroke-[2.2]" />
                        <span>Submit Your Application</span>
                      </button>
                    </div>
                  </div>
                </motion.form>
              )}

              {/* PHASE 3: SUBMISSION IN PROGRESS */}
              {phase === 'phase3' && (
                <motion.div
                  key="careers-phase-3"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.22 }}
                  aria-live="polite"
                  className="max-w-xl mx-auto bg-white rounded-3xl p-8 sm:p-12 border border-slate-200/80 shadow-xl shadow-sky-950/10 flex flex-col items-center text-center"
                >
                  <div className="w-16 h-16 rounded-full border-4 border-sky-100 border-t-[#00AEEF] animate-spin mb-6" />

                  <h3 className="text-xl sm:text-2xl font-extrabold text-[#071B35] font-heading tracking-tight">
                    Submitting Your Application…
                  </h3>

                  <p className="mt-2.5 text-xs sm:text-sm text-slate-600 leading-relaxed max-w-sm">
                    Please wait while we upload your documents and process your application.
                  </p>

                  <div className="mt-6 w-full max-w-sm flex items-center gap-3">
                    <div className="flex-1 h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#00AEEF] rounded-full transition-all duration-200 ease-out"
                        style={{ width: `${submitProgress}%` }}
                      />
                    </div>
                    <span className="text-xs font-bold text-[#071B35] tabular-nums w-10 text-right">
                      {submitProgress}%
                    </span>
                  </div>
                </motion.div>
              )}

              {/* PHASE 4: SUCCESSFUL SUBMISSION (Single centered Back to Careers button only) */}
              {phase === 'phase4' && (
                <motion.div
                  key="careers-phase-4"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                  className="max-w-4xl mx-auto bg-white rounded-3xl p-8 sm:p-12 lg:p-14 border border-slate-200/70 shadow-lg shadow-sky-950/5 flex flex-col items-center text-center"
                >
                  {/* Animated Green Circular Checkmark */}
                  <div className="relative flex items-center justify-center mb-6">
                    <motion.div
                      aria-hidden="true"
                      initial={{ scale: 0.75, opacity: 0.55 }}
                      animate={{ scale: 1.32, opacity: 0 }}
                      transition={{ duration: 1.05, ease: 'easeOut' }}
                      className="absolute w-24 h-24 rounded-full bg-emerald-400/40"
                    />
                    <motion.div
                      initial={{ scale: 0.6, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{
                        type: 'spring',
                        stiffness: 260,
                        damping: 18,
                        delay: 0.04,
                      }}
                      className="relative w-20 h-20 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-lg shadow-emerald-500/25 ring-8 ring-emerald-200/70"
                    >
                      <Check className="w-10 h-10 stroke-[3]" />
                    </motion.div>
                  </div>

                  <h3 className="text-2xl sm:text-[28px] font-extrabold text-[#071B35] font-heading tracking-tight">
                    Application Submitted Successfully!
                  </h3>

                  <p className="mt-3.5 text-sm sm:text-[15px] text-slate-600 leading-relaxed max-w-lg mx-auto">
                    Thank you for your interest in joining Polymed SACCO. We have received your
                    application and supporting documents. Your details will be kept on record, and
                    we will contact you if a suitable opportunity becomes available.
                  </p>

                  <div className="mt-7 flex justify-center w-full">
                    <button
                      type="button"
                      onClick={handleBackToCareers}
                      className="px-9 py-3.5 sm:py-4 rounded-full bg-[#00AEEF] hover:bg-[#009cd6] text-white font-extrabold text-sm sm:text-base inline-flex items-center justify-center gap-2.5 shadow-md shadow-sky-500/25 transition-all active:scale-[0.99] cursor-pointer"
                    >
                      <Home className="w-5 h-5 shrink-0 stroke-[2.2]" />
                      <span>Back to Careers</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>
      )}

      {/* 7. OUR RECRUITMENT PROCESS */}
      <RecruitmentProcessSection />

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
    </div>
  );
};
export default CareersPage;
