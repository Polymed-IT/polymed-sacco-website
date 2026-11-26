import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  ChevronRight,
  ChevronLeft,
  User,
  Calendar,
  IdCard,
  PenLine,
  UploadCloud,
  Camera,
  RotateCcw,
  Check,
  ArrowLeft,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  FileText,
  Info,
  X,
  Image as ImageIcon,
} from 'lucide-react';

export interface SavingsWithdrawalPageProps {
  onNavigate?: (path: string) => void;
}

interface UploadedDocState {
  name: string;
  previewUrl: string;
  type: string;
}

interface SavingsWithdrawalFormState {
  fullName: string;
  date: string; // DD/MM/YYYY
  saccoNumber: string;
  withdrawalAmount: string;
  nationalIdFront: UploadedDocState | null;
  nationalIdBack: UploadedDocState | null;
  liveFacePhoto: string | null;
  declarationAccepted: boolean;
  signatureDataUrl: string | null;
}

const INITIAL_WITHDRAWAL_STATE: SavingsWithdrawalFormState = {
  fullName: '',
  date: '',
  saccoNumber: '',
  withdrawalAmount: '',
  nationalIdFront: null,
  nationalIdBack: null,
  liveFacePhoto: null,
  declarationAccepted: false,
  signatureDataUrl: null,
};

const STEPS = [
  { number: 1, label: 'Withdrawal Details' },
  { number: 2, label: 'Identity Verification' },
  { number: 3, label: 'Confirmation' },
];

const DATE_SLOT_POSITIONS = [0, 1, 3, 4, 6, 7, 8, 9] as const;

function buildMaskedDate(digits: string): string {
  const chars = 'dd/mm/yyyy'.split('');
  const clean = digits.replace(/\D/g, '').slice(0, 8);
  for (let i = 0; i < clean.length; i += 1) {
    chars[DATE_SLOT_POSITIONS[i]] = clean[i];
  }
  return chars.join('');
}

function formatMaskedDateFromDigits(digits: string): string {
  const clean = digits.replace(/\D/g, '').slice(0, 8);
  if (!clean) return '';
  const dd = clean.slice(0, 2);
  const mm = clean.slice(2, 4);
  const yyyy = clean.slice(4, 8);
  if (clean.length <= 2) return dd;
  if (clean.length <= 4) return `${dd}/${mm}`;
  return `${dd}/${mm}/${yyyy}`;
}

function validateWithdrawalDateString(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return 'Date is required.';
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(trimmed);
  if (!match) return 'Please enter Date in dd/mm/yyyy format.';
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  if (year < 1900 || year > 2100) return 'Please enter a valid year for Date.';
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return 'Please enter a valid Date in dd/mm/yyyy format.';
  }
  const parsed = new Date(year, month - 1, day);
  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return 'Please enter a valid calendar date.';
  }
  return null;
}

export const SavingsWithdrawalPage: React.FC<SavingsWithdrawalPageProps> = ({ onNavigate }) => {
  const [formData, setFormData] = useState<SavingsWithdrawalFormState>(INITIAL_WITHDRAWAL_STATE);
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [stepErrors, setStepErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [referenceNo, setReferenceNo] = useState<string>('');
  const [submittedDate, setSubmittedDate] = useState<string>('');

  // Date Ref
  const dateTextInputRef = useRef<HTMLInputElement>(null);

  // Document Upload Refs & Drag States
  const frontInputRef = useRef<HTMLInputElement>(null);
  const backInputRef = useRef<HTMLInputElement>(null);
  const [dragFront, setDragFront] = useState<boolean>(false);
  const [dragBack, setDragBack] = useState<boolean>(false);

  // Live Camera Modal States (Device camera only - no gallery uploads)
  const [isCameraModalOpen, setIsCameraModalOpen] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [capturedPreview, setCapturedPreview] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  // Signature Pad Refs & State
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawingRef = useRef<boolean>(false);
  const drawnSignatureDataUrlRef = useRef<string | null>(null);

  const formCardRef = useRef<HTMLDivElement>(null);
  const submissionTokenRef = useRef<string>(
    `swd-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
  );

  const stopCameraStream = useCallback(() => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      stopCameraStream();
    };
  }, [stopCameraStream]);

  // Restore drawn signature canvas bitmap when returning to Step 2
  useEffect(() => {
    if (currentStep === 2 && !isSubmitted && drawnSignatureDataUrlRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const img = new Image();
        img.onload = () => {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        };
        img.src = drawnSignatureDataUrlRef.current;
      }
    }
  }, [currentStep, isSubmitted]);

  const scrollToFormTop = () => {
    if (formCardRef.current) {
      formCardRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const updateField = <K extends keyof SavingsWithdrawalFormState>(
    field: K,
    value: SavingsWithdrawalFormState[K]
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (stepErrors[field as string]) {
      setStepErrors((prev) => {
        const next = { ...prev };
        delete next[field as string];
        return next;
      });
    }
    if (submitError) {
      setSubmitError(null);
    }
  };

  // Masked DD/MM/YYYY date input helpers
  const enteredDateDigits = formData.date.replace(/\D/g, '').slice(0, 8);
  const dateDisplayTemplate =
    enteredDateDigits.length > 0 ? buildMaskedDate(enteredDateDigits).toUpperCase() : 'DD/MM/YYYY';
  const dateDarkEndIndex =
    enteredDateDigits.length > 0 ? DATE_SLOT_POSITIONS[enteredDateDigits.length - 1] + 1 : 0;
  const dateDarkPart = dateDisplayTemplate.slice(0, dateDarkEndIndex);
  const dateGreyPart = dateDisplayTemplate.slice(dateDarkEndIndex);

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 8);
    updateField('date', formatMaskedDateFromDigits(digits));
  };

  const handleDateKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      const digits = formData.date.replace(/\D/g, '');
      if (digits.length > 0) {
        e.preventDefault();
        updateField('date', formatMaskedDateFromDigits(digits.slice(0, -1)));
      }
    }
  };

  const validateStep = (step: number): boolean => {
    const errors: Record<string, string> = {};

    if (step === 1) {
      if (!formData.fullName.trim()) errors.fullName = 'Full Name is required.';
      const dateErr = validateWithdrawalDateString(formData.date);
      if (dateErr) errors.date = dateErr;
      if (!formData.saccoNumber.trim()) errors.saccoNumber = 'SACCO Number is required.';
      const numericAmount = Number(formData.withdrawalAmount.replace(/,/g, '').trim());
      if (!formData.withdrawalAmount.trim()) {
        errors.withdrawalAmount = 'Withdrawal Amount (MWK) is required.';
      } else if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
        errors.withdrawalAmount = 'Please enter a valid withdrawal amount greater than 0.';
      }
    } else if (step === 2) {
      if (!formData.nationalIdFront) {
        errors.nationalIdFront = 'Please upload the front side of your National ID.';
      }
      if (!formData.nationalIdBack) {
        errors.nationalIdBack = 'Please upload the back side of your National ID.';
      }
      if (!formData.liveFacePhoto) {
        errors.liveFacePhoto = 'Please take a live picture using your device camera.';
      }
      if (!formData.declarationAccepted) {
        errors.declarationAccepted =
          'Please confirm the declaration before submitting your withdrawal request.';
      }
      if (!formData.signatureDataUrl) {
        errors.signatureDataUrl = 'Please provide your electronic signature.';
      }
    }

    setStepErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNextFromStep1 = () => {
    if (!validateStep(1)) {
      scrollToFormTop();
      return;
    }
    setStepErrors({});
    setCurrentStep(2);
    scrollToFormTop();
  };

  const handleBackStep = () => {
    setStepErrors({});
    setSubmitError(null);
    if (currentStep <= 1) {
      if (onNavigate) {
        onNavigate('/applications');
      } else {
        window.location.assign('/applications');
      }
      return;
    }
    setCurrentStep(1);
    scrollToFormTop();
  };

  const handleDocFileSelect = (
    target: 'nationalIdFront' | 'nationalIdBack',
    file: File | null
  ) => {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setStepErrors((prev) => ({
        ...prev,
        [target]: `"${file.name}" exceeds the 10 MB file size limit.`,
      }));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const previewUrl = typeof reader.result === 'string' ? reader.result : '';
      if (previewUrl) {
        updateField(target, {
          name: file.name,
          previewUrl,
          type: file.type,
        });
      }
    };
    reader.readAsDataURL(file);
  };

  // Live Camera Capture Handlers (Device camera only - gallery uploads disabled)
  const openLiveCamera = async () => {
    setCameraError(null);
    setCapturedPreview(null);
    stopCameraStream();
    setIsCameraModalOpen(true);

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError(
          'Device camera access is not supported on this browser. Please open this page on a device with an active camera and grant camera permission.'
        );
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      mediaStreamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => undefined);
      }
    } catch {
      setCameraError(
        'Camera access was denied or no camera was detected. Please allow camera access and click Retry Camera to take your live picture.'
      );
    }
  };

  const handleCloseCameraModal = () => {
    stopCameraStream();
    setIsCameraModalOpen(false);
    setCapturedPreview(null);
    setCameraError(null);
  };

  const handleCaptureFrame = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return;
    const captureCanvas = document.createElement('canvas');
    captureCanvas.width = video.videoWidth;
    captureCanvas.height = video.videoHeight;
    const ctx = captureCanvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, captureCanvas.width, captureCanvas.height);
      setCapturedPreview(captureCanvas.toDataURL('image/jpeg', 0.9));
    }
  };

  const handleUseCapturedPhoto = () => {
    if (capturedPreview) {
      updateField('liveFacePhoto', capturedPreview);
      handleCloseCameraModal();
    }
  };

  // Signature Pad Handlers
  const getCanvasCoordinates = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { x, y } = getCanvasCoordinates(e);
    ctx.strokeStyle = '#071B35';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    isDrawingRef.current = true;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { x, y } = getCanvasCoordinates(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    const canvas = canvasRef.current;
    if (canvas) {
      const dataUrl = canvas.toDataURL('image/png');
      drawnSignatureDataUrlRef.current = dataUrl;
      updateField('signatureDataUrl', dataUrl);
    }
  };

  const handleClearSignature = () => {
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
    drawnSignatureDataUrlRef.current = null;
    updateField('signatureDataUrl', null);
  };

  const handleSubmitWithdrawal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setSubmitError(null);
    if (!validateStep(2)) {
      scrollToFormTop();
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/savings-withdrawal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          submissionToken: submissionTokenRef.current,
          withdrawal: formData,
        }),
      });

      const result = await response.json().catch(() => ({}));
      if (
        !response.ok ||
        !result?.success ||
        typeof result?.referenceNo !== 'string' ||
        !result.referenceNo.trim()
      ) {
        setSubmitError(
          typeof result?.error === 'string' && result.error.trim()
            ? result.error
            : 'We could not save your withdrawal request right now. Please review your details and try again.'
        );
        scrollToFormTop();
        return;
      }

      const savedDateObj = result.submittedAt ? new Date(result.submittedAt) : new Date();
      const formattedDate = Number.isNaN(savedDateObj.getTime())
        ? new Date().toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          })
        : savedDateObj.toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          });

      setReferenceNo(result.referenceNo);
      setSubmittedDate(formattedDate);
      setCurrentStep(3);
      setIsSubmitted(true);
      submissionTokenRef.current = `swd-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      scrollToFormTop();
    } catch {
      setSubmitError(
        'Network error while saving your withdrawal request. Your details have been kept—please try again.'
      );
      scrollToFormTop();
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeStage = isSubmitted ? 3 : currentStep;

  return (
    <div className="w-full min-h-screen bg-[#F5F9FD] text-[#071B35] font-sans antialiased pb-10">
      {/* 1. HERO BANNER (Matches KYC and Loan Application forms) */}
      <section className="relative w-full overflow-hidden bg-[#EAF3FD] border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10 relative z-10">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs sm:text-[13px] text-slate-700 font-medium mb-4"
          >
            <button
              type="button"
              onClick={() => onNavigate?.('/')}
              className="hover:text-[#007BFF] transition-colors cursor-pointer"
            >
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <button
              type="button"
              onClick={() => onNavigate?.('/applications')}
              className="hover:text-[#007BFF] transition-colors cursor-pointer"
            >
              Applications
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-[#008CFF] font-semibold">Savings Withdrawal</span>
          </nav>

          {/* Hero Title & Subtitle */}
          <div className="max-w-xl space-y-2.5">
            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-black leading-[1.06] font-heading tracking-tight">
              <span className="block text-[#071B35]">Savings Withdrawal</span>
              <span className="block text-[#008CFF]">Form</span>
            </h1>
            <p className="text-xs sm:text-sm md:text-[15px] text-[#071B35] font-medium leading-relaxed">
              Request a withdrawal from your Polymed SACCO savings account by completing the form
              below.
            </p>
          </div>
        </div>
      </section>

      {/* 2. HORIZONTAL 3-STEP COMPACT NUMBERED PROGRESS INDICATOR (Matches KYC & Loan Forms — Numbers Only, No Checkmarks) */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-3.5 relative z-10">
        <div className="relative">
          {/* Continuous 2-Segment Connecting Line Behind Step Circles */}
          <div
            aria-hidden="true"
            className="absolute top-5 sm:top-[22px] -translate-y-1/2 left-[16.666%] right-[16.666%] grid grid-cols-2 h-[3px] z-0 pointer-events-none"
          >
            {[0, 1].map((segmentIdx) => {
              const isSegmentActive =
                segmentIdx === 0 ? activeStage >= 1 : activeStage >= 3;

              return (
                <div key={segmentIdx} className="w-full h-full bg-[#DDE7F2] overflow-hidden">
                  <div
                    className={`h-full bg-[#008CFF] transition-all duration-500 ease-out ${
                      isSegmentActive ? 'w-full' : 'w-0'
                    }`}
                  />
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-3 relative z-10">
            {STEPS.map((step) => {
              const isHighlighted = activeStage >= step.number;

              return (
                <div
                  key={step.number}
                  className="flex flex-col items-center text-center px-1"
                >
                  <div
                    className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center text-sm sm:text-base font-extrabold transition-colors duration-300 tabular-nums ${
                      isHighlighted
                        ? 'bg-[#008CFF] text-white shadow-sm shadow-blue-500/30'
                        : 'bg-[#E3ECF5] text-slate-600'
                    }`}
                  >
                    {step.number}
                  </div>
                  <span
                    className={`mt-2 text-[11px] sm:text-[13px] font-bold leading-tight transition-colors duration-300 ${
                      isHighlighted ? 'text-[#071B35]' : 'text-slate-500'
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. MAIN FORM CONTAINER (Matches KYC and Loan Application Forms) */}
      <section ref={formCardRef} className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="bg-white rounded-2xl border border-[#CBE0F5] shadow-md overflow-hidden">
          {/* Bright Blue Step Banner Header (for Steps 1 and 2) */}
          {!isSubmitted && (
            <div className="bg-gradient-to-r from-[#007BFF] to-[#008CFF] text-white px-5 sm:px-6 py-3 flex items-center gap-3">
              {currentStep === 1 && <User className="w-5 h-5 stroke-[2.2] shrink-0" />}
              {currentStep === 2 && <IdCard className="w-5 h-5 stroke-[2.2] shrink-0" />}
              <h2 className="text-base sm:text-lg font-extrabold font-heading tracking-tight">
                {currentStep === 1 && 'Step 1: Withdrawal Details'}
                {currentStep === 2 && 'Step 2: Identity Verification'}
              </h2>
            </div>
          )}

          {/* ==================== STEP 1: WITHDRAWAL DETAILS ==================== */}
          {!isSubmitted && currentStep === 1 && (
            <div>
              {/* Step Validation Error Banner */}
              {Object.keys(stepErrors).length > 0 && (
                <div className="mx-4 sm:mx-5 mt-4 p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2.5 text-xs sm:text-sm text-rose-700 font-medium">
                  <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                  <span>{Object.values(stepErrors)[0]}</span>
                </div>
              )}

              <div className="p-4 sm:p-5">
                <div className="border border-[#CBE0F5] rounded-xl overflow-hidden">
                  {/* Light-Blue Section Header */}
                  <div className="bg-[#CCE5FA] px-4 py-2 text-sm sm:text-base font-extrabold text-[#071B35]">
                    A. Withdrawal Details
                  </div>

                  {/* Compact Horizontal Rows with Alternating Light-Blue & White Backgrounds */}
                  <div className="p-2.5 sm:p-3 space-y-1">
                    {/* Row 1: Full Name (Light-Blue) */}
                    <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-1.5 md:gap-3 px-3 py-1.5 rounded-lg bg-[#E3F0FC]">
                      <label
                        htmlFor="swd-fullName"
                        className="md:col-span-3 text-xs sm:text-sm font-bold text-[#071B35] flex items-center justify-between"
                      >
                        <span>
                          Full Name <span className="text-red-500">*</span>
                        </span>
                        <span className="hidden md:inline font-bold text-slate-600">:</span>
                      </label>
                      <div className="md:col-span-9">
                        <input
                          id="swd-fullName"
                          type="text"
                          value={formData.fullName}
                          onChange={(e) => updateField('fullName', e.target.value)}
                          placeholder="Enter your full name"
                          className={`w-full px-3 py-1.5 rounded-lg border text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#008CFF]/25 ${
                            stepErrors.fullName
                              ? 'border-rose-400'
                              : 'border-[#8FC0EB] focus:border-[#008CFF]'
                          }`}
                        />
                      </div>
                    </div>

                    {/* Row 2: Date (White) */}
                    <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-1.5 md:gap-3 px-3 py-1.5 rounded-lg bg-white">
                      <label
                        htmlFor="swd-date"
                        className="md:col-span-3 text-xs sm:text-sm font-bold text-[#071B35] flex items-center justify-between"
                      >
                        <span>
                          Date <span className="text-red-500">*</span>
                        </span>
                        <span className="hidden md:inline font-bold text-slate-600">:</span>
                      </label>
                      <div className="md:col-span-9">
                        <div
                          className={`relative w-full rounded-lg border bg-white transition-colors focus-within:ring-2 focus-within:ring-[#008CFF]/25 ${
                            stepErrors.date
                              ? 'border-rose-400 focus-within:border-rose-500'
                              : 'border-[#8FC0EB] focus-within:border-[#008CFF]'
                          }`}
                        >
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 px-3 py-1.5 flex items-center text-xs sm:text-sm font-sans tabular-nums tracking-normal whitespace-pre select-none overflow-hidden"
                          >
                            <span className="text-[#071B35]">{dateDarkPart}</span>
                            <span className="text-slate-400">{dateGreyPart}</span>
                          </div>
                          <input
                            ref={dateTextInputRef}
                            id="swd-date"
                            type="text"
                            inputMode="numeric"
                            dir="ltr"
                            maxLength={10}
                            value={formData.date}
                            onChange={handleDateChange}
                            onKeyDown={handleDateKeyDown}
                            aria-label="Date in DD/MM/YYYY format"
                            className="relative z-10 w-full px-3 py-1.5 bg-transparent text-transparent caret-[#071B35] text-left text-xs sm:text-sm font-sans tabular-nums tracking-normal selection:bg-[#008CFF]/20 focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Row 3: SACCO Number (Light-Blue) */}
                    <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-1.5 md:gap-3 px-3 py-1.5 rounded-lg bg-[#E3F0FC]">
                      <label
                        htmlFor="swd-saccoNumber"
                        className="md:col-span-3 text-xs sm:text-sm font-bold text-[#071B35] flex items-center justify-between"
                      >
                        <span>
                          SACCO Number <span className="text-red-500">*</span>
                        </span>
                        <span className="hidden md:inline font-bold text-slate-600">:</span>
                      </label>
                      <div className="md:col-span-9">
                        <input
                          id="swd-saccoNumber"
                          type="text"
                          value={formData.saccoNumber}
                          onChange={(e) => updateField('saccoNumber', e.target.value)}
                          placeholder="Enter your SACCO number"
                          className={`w-full px-3 py-1.5 rounded-lg border text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#008CFF]/25 ${
                            stepErrors.saccoNumber
                              ? 'border-rose-400'
                              : 'border-[#8FC0EB] focus:border-[#008CFF]'
                          }`}
                        />
                      </div>
                    </div>

                    {/* Row 4: Withdrawal Amount (MWK) (White) */}
                    <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-1.5 md:gap-3 px-3 py-1.5 rounded-lg bg-white">
                      <label
                        htmlFor="swd-amount"
                        className="md:col-span-3 text-xs sm:text-sm font-bold text-[#071B35] flex items-center justify-between"
                      >
                        <span>
                          Withdrawal Amount (MWK) <span className="text-red-500">*</span>
                        </span>
                        <span className="hidden md:inline font-bold text-slate-600">:</span>
                      </label>
                      <div className="md:col-span-9">
                        <input
                          id="swd-amount"
                          type="text"
                          inputMode="decimal"
                          value={formData.withdrawalAmount}
                          onChange={(e) =>
                            updateField(
                              'withdrawalAmount',
                              e.target.value.replace(/[^\d.,]/g, '')
                            )
                          }
                          placeholder="Enter amount in MWK"
                          className={`w-full px-3 py-1.5 rounded-lg border text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#008CFF]/25 ${
                            stepErrors.withdrawalAmount
                              ? 'border-rose-400'
                              : 'border-[#8FC0EB] focus:border-[#008CFF]'
                          }`}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Navigation Action Bar (Exact KYC and Loan Forms Style) */}
              <div className="mx-4 sm:mx-5 border-t border-slate-200/80 pt-3 pb-3.5 flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={handleBackStep}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg text-xs sm:text-sm font-bold transition-colors bg-[#E5EFFB] hover:bg-[#d5e7fa] text-[#071B35] cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Back to Applications</span>
                </button>

                <button
                  type="button"
                  onClick={handleNextFromStep1}
                  className="inline-flex items-center gap-1.5 px-6 py-2 rounded-lg bg-[#007BFF] hover:bg-[#0069d9] text-white text-xs sm:text-sm font-bold shadow-sm transition-colors cursor-pointer"
                >
                  <span>Next: Identity Verification</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* ==================== STEP 2: IDENTITY VERIFICATION ==================== */}
          {!isSubmitted && currentStep === 2 && (
            <form onSubmit={handleSubmitWithdrawal} noValidate className="p-4 sm:p-6">
              <div className="rounded-2xl border border-[#DCE8F6] overflow-hidden bg-white">
                {/* Light-Blue Section Header */}
                <div className="bg-[#D6ECFD] px-4 py-2.5 flex items-center gap-2.5">
                  <span className="w-1 h-5 bg-[#008CFF] rounded-full shrink-0" aria-hidden="true" />
                  <h2 className="text-base sm:text-lg font-extrabold text-[#071B35] font-heading">
                    Identity Verification &amp; Declaration
                  </h2>
                </div>

                {/* Validation / Submission Error Banner */}
                {(Object.keys(stepErrors).length > 0 || submitError) && (
                  <div className="mx-4 sm:mx-6 mt-4 p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2.5 text-xs sm:text-sm text-rose-700 font-medium">
                    <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                    <span>{submitError || Object.values(stepErrors)[0]}</span>
                  </div>
                )}

                <div className="p-4 sm:p-6 space-y-5">
                  {/* Three Verification Upload/Capture Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* National ID - Front Side */}
                    <div className="rounded-xl border border-[#DCE8F6] p-3.5 bg-white">
                      <h3 className="text-xs sm:text-sm font-extrabold text-[#071B35] mb-2.5">
                        National ID – Front Side <span className="text-red-500">*</span>
                      </h3>

                      <input
                        ref={frontInputRef}
                        type="file"
                        accept="image/*,.pdf"
                        onChange={(e) => {
                          handleDocFileSelect('nationalIdFront', e.target.files?.[0] || null);
                          e.target.value = '';
                        }}
                        className="hidden"
                      />

                      <div
                        onClick={() => frontInputRef.current?.click()}
                        onDragOver={(e) => {
                          e.preventDefault();
                          setDragFront(true);
                        }}
                        onDragLeave={() => setDragFront(false)}
                        onDrop={(e) => {
                          e.preventDefault();
                          setDragFront(false);
                          handleDocFileSelect(
                            'nationalIdFront',
                            e.dataTransfer.files?.[0] || null
                          );
                        }}
                        className={`rounded-xl border border-dashed p-4 text-center flex flex-col items-center justify-center min-h-[155px] cursor-pointer transition-colors ${
                          dragFront
                            ? 'border-[#008CFF] bg-[#EAF5FF]'
                            : stepErrors.nationalIdFront
                            ? 'border-rose-400 bg-rose-50/40'
                            : 'border-[#8FC0EB] bg-[#FAFCFF] hover:bg-[#F0F7FF]'
                        }`}
                      >
                        {formData.nationalIdFront ? (
                          <div className="space-y-1.5">
                            <CheckCircle2 className="w-7 h-7 text-emerald-600 mx-auto" />
                            <p className="text-xs font-bold text-[#071B35] break-all line-clamp-2">
                              {formData.nationalIdFront.name}
                            </p>
                            <span className="inline-block text-[11px] font-semibold text-[#008CFF] underline">
                              Click to replace file
                            </span>
                          </div>
                        ) : (
                          <>
                            <ImageIcon className="w-8 h-8 text-slate-600 mb-2 stroke-[1.6]" />
                            <p className="text-xs font-bold text-[#071B35]">
                              Drag &amp; drop or click to upload
                            </p>
                            <p className="text-[11px] text-slate-600 mt-0.5 mb-3">
                              Front side of your National ID
                            </p>
                            <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#C9E6FC] text-[#0064B8] text-xs font-extrabold">
                              <UploadCloud className="w-3.5 h-3.5" />
                              Upload File
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    {/* National ID - Back Side */}
                    <div className="rounded-xl border border-[#DCE8F6] p-3.5 bg-white">
                      <h3 className="text-xs sm:text-sm font-extrabold text-[#071B35] mb-2.5">
                        National ID – Back Side <span className="text-red-500">*</span>
                      </h3>

                      <input
                        ref={backInputRef}
                        type="file"
                        accept="image/*,.pdf"
                        onChange={(e) => {
                          handleDocFileSelect('nationalIdBack', e.target.files?.[0] || null);
                          e.target.value = '';
                        }}
                        className="hidden"
                      />

                      <div
                        onClick={() => backInputRef.current?.click()}
                        onDragOver={(e) => {
                          e.preventDefault();
                          setDragBack(true);
                        }}
                        onDragLeave={() => setDragBack(false)}
                        onDrop={(e) => {
                          e.preventDefault();
                          setDragBack(false);
                          handleDocFileSelect(
                            'nationalIdBack',
                            e.dataTransfer.files?.[0] || null
                          );
                        }}
                        className={`rounded-xl border border-dashed p-4 text-center flex flex-col items-center justify-center min-h-[155px] cursor-pointer transition-colors ${
                          dragBack
                            ? 'border-[#008CFF] bg-[#EAF5FF]'
                            : stepErrors.nationalIdBack
                            ? 'border-rose-400 bg-rose-50/40'
                            : 'border-[#8FC0EB] bg-[#FAFCFF] hover:bg-[#F0F7FF]'
                        }`}
                      >
                        {formData.nationalIdBack ? (
                          <div className="space-y-1.5">
                            <CheckCircle2 className="w-7 h-7 text-emerald-600 mx-auto" />
                            <p className="text-xs font-bold text-[#071B35] break-all line-clamp-2">
                              {formData.nationalIdBack.name}
                            </p>
                            <span className="inline-block text-[11px] font-semibold text-[#008CFF] underline">
                              Click to replace file
                            </span>
                          </div>
                        ) : (
                          <>
                            <ImageIcon className="w-8 h-8 text-slate-600 mb-2 stroke-[1.6]" />
                            <p className="text-xs font-bold text-[#071B35]">
                              Drag &amp; drop or click to upload
                            </p>
                            <p className="text-[11px] text-slate-600 mt-0.5 mb-3">
                              Back side of your National ID
                            </p>
                            <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#C9E6FC] text-[#0064B8] text-xs font-extrabold">
                              <UploadCloud className="w-3.5 h-3.5" />
                              Upload File
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Live Picture (Capture Now) - Device Camera ONLY */}
                    <div className="rounded-xl border border-[#DCE8F6] p-3.5 bg-white">
                      <h3 className="text-xs sm:text-sm font-extrabold text-[#071B35] mb-2.5">
                        Live Picture (Capture Now) <span className="text-red-500">*</span>
                      </h3>

                      <div
                        className={`rounded-xl border border-dashed p-4 text-center flex flex-col items-center justify-center min-h-[155px] ${
                          stepErrors.liveFacePhoto
                            ? 'border-rose-400 bg-rose-50/40'
                            : 'border-[#8FC0EB] bg-[#FAFCFF]'
                        }`}
                      >
                        {formData.liveFacePhoto ? (
                          <div className="flex flex-col items-center gap-2">
                            <img
                              src={formData.liveFacePhoto}
                              alt="Captured live face"
                              className="w-16 h-16 rounded-full object-cover border-2 border-emerald-500 shadow-xs"
                            />
                            <button
                              type="button"
                              onClick={openLiveCamera}
                              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#008CFF] hover:bg-[#0077DB] text-white text-xs font-extrabold transition-colors cursor-pointer"
                            >
                              <Camera className="w-3.5 h-3.5" />
                              <span>Retake Live Picture</span>
                            </button>
                          </div>
                        ) : (
                          <>
                            <Camera className="w-8 h-8 text-slate-600 mb-2 stroke-[1.6]" />
                            <p className="text-[11px] sm:text-xs font-medium text-[#071B35] mb-3.5">
                              Use your device camera to take a live photo
                            </p>
                            <button
                              type="button"
                              onClick={openLiveCamera}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#008CFF] hover:bg-[#0077DB] text-white text-xs font-extrabold shadow-xs transition-colors cursor-pointer"
                            >
                              <Camera className="w-3.5 h-3.5" />
                              <span>Capture Live Picture</span>
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Declaration Box */}
                  <div
                    className={`rounded-xl border px-4 py-3.5 bg-[#EAF4FD] ${
                      stepErrors.declarationAccepted ? 'border-rose-400' : 'border-[#CBE0F5]'
                    }`}
                  >
                    <p className="text-xs sm:text-sm font-extrabold text-[#071B35] mb-2">
                      Declaration <span className="text-red-500">*</span>
                    </p>
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.declarationAccepted}
                        onChange={(e) => updateField('declarationAccepted', e.target.checked)}
                        className="w-4 h-4 mt-0.5 rounded border-slate-400 accent-[#008CFF] cursor-pointer shrink-0"
                      />
                      <span className="text-xs sm:text-[13.5px] font-medium text-[#071B35] leading-relaxed">
                        I hereby request a withdrawal from my Polymed SACCO savings/fixed account. I
                        confirm that the information provided is true and correct.
                      </span>
                    </label>
                  </div>

                  {/* Electronic Signature */}
                  <div>
                    <p className="text-xs sm:text-sm font-extrabold text-[#071B35] mb-2">
                      Electronic Signature <span className="text-red-500">*</span>
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                      <div
                        className={`md:col-span-9 relative rounded-xl border border-dashed bg-white overflow-hidden ${
                          stepErrors.signatureDataUrl ? 'border-rose-400' : 'border-[#8FC0EB]'
                        }`}
                      >
                        <canvas
                          ref={canvasRef}
                          width={720}
                          height={150}
                          onPointerDown={handlePointerDown}
                          onPointerMove={handlePointerMove}
                          onPointerUp={handlePointerUp}
                          onPointerCancel={handlePointerUp}
                          className="w-full h-[115px] sm:h-[125px] touch-none cursor-crosshair block"
                        />
                        {!formData.signatureDataUrl && (
                          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-slate-600 select-none">
                            <PenLine className="w-6 h-6 mb-1 text-slate-500 stroke-[1.7]" />
                            <span className="text-xs sm:text-sm font-medium">
                              Draw your signature here
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="md:col-span-3 flex justify-center md:justify-start">
                        <button
                          type="button"
                          onClick={handleClearSignature}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#008CFF] text-[#071B35] bg-white hover:bg-[#EAF4FF] text-xs sm:text-sm font-bold transition-colors cursor-pointer"
                        >
                          <RotateCcw className="w-4 h-4 text-[#071B35]" />
                          <span>Clear Signature</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Step 2 Footer Buttons */}
              <div className="pt-5 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleBackStep}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#008CFF] text-[#071B35] bg-white hover:bg-[#EAF4FF] text-xs sm:text-sm font-extrabold transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4 text-[#008CFF]" />
                  <span>Back: Withdrawal Details</span>
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#008CFF] hover:bg-[#0077DB] disabled:opacity-60 text-white text-xs sm:text-sm font-extrabold shadow-sm transition-colors cursor-pointer"
                >
                  <span>{isSubmitting ? 'Submitting...' : 'Next: Confirmation'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}

          {/* ==================== STEP 3: CONFIRMATION ==================== */}
          {isSubmitted && (
            <div className="p-4 sm:p-6">
              <div className="rounded-2xl border border-[#DCE8F6] overflow-hidden bg-white">
                {/* Light-Blue Section Header */}
                <div className="bg-[#D6ECFD] px-4 py-2.5 flex items-center gap-2.5">
                  <span className="w-1 h-5 bg-[#008CFF] rounded-full shrink-0" aria-hidden="true" />
                  <h2 className="text-base sm:text-lg font-extrabold text-[#071B35] font-heading">
                    Application Submitted
                  </h2>
                </div>

                <div className="px-6 sm:px-10 py-8 sm:py-10 text-center space-y-6">
                  {/* Green Circular Success Icon */}
                  <div className="w-16 h-16 rounded-full bg-[#19B838] text-white flex items-center justify-center mx-auto shadow-sm">
                    <Check className="w-9 h-9 stroke-[3.2]" />
                  </div>

                  {/* Confirmation Heading & Subtitle */}
                  <div className="space-y-2">
                    <h3 className="text-xl sm:text-2xl font-black text-[#071B35] font-heading tracking-tight">
                      Savings Withdrawal Request Submitted Successfully!
                    </h3>
                    <p className="text-xs sm:text-sm text-[#071B35]/85 font-medium max-w-xl mx-auto">
                      Your withdrawal request has been received and is being processed by Polymed
                      SACCO.
                    </p>
                  </div>

                  {/* Reference Number & Date Submitted Panel */}
                  <div className="bg-[#ECF4FD] border border-[#DCE8F6] rounded-2xl px-6 py-4 max-w-2xl mx-auto grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-[#C8DEF5] gap-4 sm:gap-0 text-left">
                    <div className="flex items-center justify-center sm:justify-start gap-3 sm:pr-6">
                      <FileText className="w-7 h-7 text-[#071B35] stroke-[1.7] shrink-0" />
                      <div>
                        <p className="text-xs font-bold text-[#071B35]">Reference Number</p>
                        <p className="text-base sm:text-lg font-black text-[#008CFF] font-heading tracking-wide tabular-nums">
                          {referenceNo}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-center sm:justify-start gap-3 pt-3 sm:pt-0 sm:pl-6">
                      <Calendar className="w-7 h-7 text-[#071B35] stroke-[1.7] shrink-0" />
                      <div>
                        <p className="text-xs font-bold text-[#071B35]">Date Submitted</p>
                        <p className="text-base sm:text-lg font-black text-[#008CFF] font-heading">
                          {submittedDate}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Notice Banner */}
                  <div className="bg-[#ECF4FD] border border-[#DCE8F6] rounded-xl px-5 py-2.5 max-w-2xl mx-auto flex items-center justify-center gap-2 text-xs sm:text-sm font-medium text-[#071B35]">
                    <Info className="w-4 h-4 text-[#071B35] shrink-0" />
                    <span>
                      You will be notified once your withdrawal has been reviewed and processed.
                    </span>
                  </div>

                  {/* Back to Applications Button */}
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => onNavigate?.('/applications')}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl border border-[#008CFF] text-[#071B35] bg-white hover:bg-[#EAF4FF] text-xs sm:text-sm font-extrabold transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4 text-[#008CFF]" />
                      <span>Back to Applications</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Live Camera Capture Modal (Device Camera ONLY) */}
      {isCameraModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Live Picture Camera Capture"
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl border border-[#CBE0F5] shadow-2xl max-w-md w-full overflow-hidden">
            <div className="bg-[#008CFF] text-white px-5 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Camera className="w-5 h-5" />
                <h3 className="text-sm sm:text-base font-extrabold font-heading">
                  Live Picture (Capture Now)
                </h3>
              </div>
              <button
                type="button"
                onClick={handleCloseCameraModal}
                className="p-1 rounded-lg hover:bg-white/15 cursor-pointer"
                aria-label="Close camera modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {cameraError ? (
                <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs sm:text-sm text-rose-700 space-y-3">
                  <p className="font-medium">{cameraError}</p>
                  <button
                    type="button"
                    onClick={openLiveCamera}
                    className="px-4 py-2 rounded-lg bg-[#008CFF] text-white text-xs font-bold hover:bg-[#0077DB] cursor-pointer"
                  >
                    Retry Camera
                  </button>
                </div>
              ) : capturedPreview ? (
                <div className="space-y-4 text-center">
                  <img
                    src={capturedPreview}
                    alt="Captured preview"
                    className="w-full aspect-[4/3] object-cover rounded-xl border border-[#CBE0F5]"
                  />
                  <div className="flex items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setCapturedPreview(null)}
                      className="px-4 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm font-bold text-[#071B35] hover:bg-slate-50 cursor-pointer"
                    >
                      Retake
                    </button>
                    <button
                      type="button"
                      onClick={handleUseCapturedPhoto}
                      className="px-5 py-2 rounded-lg bg-[#008CFF] hover:bg-[#0077DB] text-white text-xs sm:text-sm font-bold cursor-pointer"
                    >
                      Use This Photo
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4 text-center">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full aspect-[4/3] bg-slate-900 rounded-xl object-cover"
                  />
                  <button
                    type="button"
                    onClick={handleCaptureFrame}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#008CFF] hover:bg-[#0077DB] text-white text-xs sm:text-sm font-extrabold shadow-sm cursor-pointer"
                  >
                    <Camera className="w-4 h-4" />
                    <span>Capture Photo</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SavingsWithdrawalPage;
