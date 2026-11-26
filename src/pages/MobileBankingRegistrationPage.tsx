import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  ChevronRight,
  ChevronLeft,
  User,
  Check,
  ArrowLeft,
  AlertCircle,
  UploadCloud,
  Camera,
  RotateCcw,
  X,
  IdCard,
  CreditCard,
  ScanFace,
  CheckCircle2,
  FileText,
  Calendar,
  PenLine,
} from 'lucide-react';

export interface MobileBankingRegistrationPageProps {
  onNavigate?: (path: string) => void;
}

interface UploadedDocState {
  name: string;
  previewUrl: string;
  type: string;
}

type TitleOption = 'Mr' | 'Ms' | 'Miss' | 'Mrs';
type SignatureMode = 'draw' | 'upload';

interface MobileBankingFormState {
  // Step 1: Customer Details
  title: TitleOption | '';
  firstName: string;
  surname: string;
  idType: 'National ID';
  idNumber: string;
  cell: string;
  email: string;
  physicalAddress: string;

  // Step 2: Select Services
  selectedServices: string[];

  // Step 3: Declaration, Identity Verification & Signature
  termsAccepted: boolean;
  nationalIdFront: UploadedDocState | null;
  nationalIdBack: UploadedDocState | null;
  liveFacePhoto: string | null;
  signatureDataUrl: string | null;
  signatureUploadedName: string;
}

const INITIAL_MOBILE_BANKING_STATE: MobileBankingFormState = {
  title: '',
  firstName: '',
  surname: '',
  idType: 'National ID',
  idNumber: '',
  cell: '',
  email: '',
  physicalAddress: '',
  selectedServices: [],
  termsAccepted: false,
  nationalIdFront: null,
  nationalIdBack: null,
  liveFacePhoto: null,
  signatureDataUrl: null,
  signatureUploadedName: '',
};

const STEPS = [
  { number: 1, label: 'Customer Details' },
  { number: 2, label: 'Select Services' },
  { number: 3, label: 'Declaration & Signature' },
];

const TITLE_OPTIONS: TitleOption[] = ['Mr', 'Ms', 'Miss', 'Mrs'];

const SERVICE_OPTIONS = [
  'Balance enquiry for all savings products',
  'Balance enquiry for all loan products',
  'Funds transfer',
] as const;

const SUMMARY_TERMS = [
  'Funds can be transferred from demand deposits only.',
  'Use of the service has the following charges: (a) Balance enquiry: MWK100.00 per session, (b) Mini Statement: MWK150.00 per session, (c) Funds Transfer: Charged per transaction amount (refer to charges list).',
  'The Institution will not be held liable for transfer to wrong accounts.',
  'The Institution will not be held liable for un authorised access to your account out of your negligence.',
];

export const MobileBankingRegistrationPage: React.FC<MobileBankingRegistrationPageProps> = ({
  onNavigate,
}) => {
  const [formData, setFormData] = useState<MobileBankingFormState>(INITIAL_MOBILE_BANKING_STATE);
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [maxCompletedStep, setMaxCompletedStep] = useState<number>(0);
  const [maxStepReached, setMaxStepReached] = useState<number>(1);
  const [stepErrors, setStepErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [referenceNo, setReferenceNo] = useState<string>('');
  const [submittedDate, setSubmittedDate] = useState<string>('');
  const [isTermsModalOpen, setIsTermsModalOpen] = useState<boolean>(false);

  // Document & Signature Refs / States
  const frontInputRef = useRef<HTMLInputElement>(null);
  const backInputRef = useRef<HTMLInputElement>(null);
  const signatureUploadInputRef = useRef<HTMLInputElement>(null);
  const [dragFront, setDragFront] = useState<boolean>(false);
  const [dragBack, setDragBack] = useState<boolean>(false);

  // Camera Modal States (Live camera capture ONLY - no gallery uploads)
  const [isCameraModalOpen, setIsCameraModalOpen] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [capturedPreview, setCapturedPreview] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  // Signature Mode & Canvas
  const [signatureMode, setSignatureMode] = useState<SignatureMode>('draw');
  const [hasDrawnStroke, setHasDrawnStroke] = useState<boolean>(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawingRef = useRef<boolean>(false);
  const drawnSignatureDataUrlRef = useRef<string | null>(null);

  const formCardRef = useRef<HTMLDivElement>(null);
  const submissionTokenRef = useRef<string>(
    `mob-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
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

  // Restore drawn canvas bitmap when returning to Step 3 or switching back to Draw tab
  useEffect(() => {
    if (currentStep === 3 && signatureMode === 'draw' && drawnSignatureDataUrlRef.current && canvasRef.current) {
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
  }, [currentStep, signatureMode]);

  const scrollToFormTop = () => {
    if (formCardRef.current) {
      formCardRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const updateField = <K extends keyof MobileBankingFormState>(
    field: K,
    value: MobileBankingFormState[K]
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

  const toggleService = (serviceLabel: string) => {
    setFormData((prev) => {
      const exists = prev.selectedServices.includes(serviceLabel);
      const next = exists
        ? prev.selectedServices.filter((s) => s !== serviceLabel)
        : [...prev.selectedServices, serviceLabel];
      return { ...prev, selectedServices: next };
    });
    if (stepErrors.selectedServices) {
      setStepErrors((prev) => {
        const next = { ...prev };
        delete next.selectedServices;
        return next;
      });
    }
  };

  const validateStep = (step: number): boolean => {
    const errors: Record<string, string> = {};

    if (step === 1) {
      if (!formData.title) errors.title = 'Please select a title.';
      if (!formData.firstName.trim()) errors.firstName = 'First Name is required.';
      if (!formData.surname.trim()) errors.surname = 'Surname is required.';
      if (!formData.idType) errors.idType = 'ID Type is required.';
      if (!formData.idNumber.trim()) errors.idNumber = 'ID Number is required.';
      const cellDigits = formData.cell.replace(/\D/g, '');
      if (cellDigits.length < 7) {
        errors.cell = 'Please enter a valid mobile phone number to register.';
      }
      const emailTrimmed = formData.email.trim();
      if (!emailTrimmed) {
        errors.email = 'Email address is required.';
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
        errors.email = 'Please enter a valid email address.';
      }
      if (!formData.physicalAddress.trim()) {
        errors.physicalAddress = 'Physical Address is required.';
      }
    } else if (step === 2) {
      if (formData.selectedServices.length === 0) {
        errors.selectedServices = 'Please select at least one mobile banking service to continue.';
      }
    } else if (step === 3) {
      if (!formData.termsAccepted) {
        errors.termsAccepted = 'Please confirm that you have read and agree to the Terms of Use.';
      }
      if (!formData.nationalIdFront) {
        errors.nationalIdFront = 'Please upload the front side of your National ID.';
      }
      if (!formData.nationalIdBack) {
        errors.nationalIdBack = 'Please upload the back side of your National ID.';
      }
      if (!formData.liveFacePhoto) {
        errors.liveFacePhoto = 'Please take a live picture using your device camera.';
      }
      if (!formData.signatureDataUrl) {
        errors.signatureDataUrl = 'Please provide your electronic signature before submitting.';
      }
    }

    setStepErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNextStep = () => {
    if (!validateStep(currentStep)) {
      scrollToFormTop();
      return;
    }
    setStepErrors({});
    const nextStep = Math.min(3, currentStep + 1);
    setMaxCompletedStep((prev) => Math.max(prev, currentStep));
    setMaxStepReached((prev) => Math.max(prev, nextStep));
    setCurrentStep(nextStep);
    scrollToFormTop();
  };

  const handlePrevStep = () => {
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
    setCurrentStep((prev) => Math.max(1, prev - 1));
    scrollToFormTop();
  };

  // Document file selection (National ID Front & Back)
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

  // Signature Pad & Upload Handlers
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
    setHasDrawnStroke(true);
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
      updateField('signatureUploadedName', '');
    }
  };

  const handleClearSignature = () => {
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
    drawnSignatureDataUrlRef.current = null;
    setHasDrawnStroke(false);
    updateField('signatureDataUrl', null);
    updateField('signatureUploadedName', '');
  };

  const handleSwitchSignatureMode = (mode: SignatureMode) => {
    setSignatureMode(mode);
    if (mode === 'draw') {
      updateField('signatureDataUrl', drawnSignatureDataUrlRef.current);
      updateField('signatureUploadedName', '');
    } else if (!formData.signatureUploadedName) {
      updateField('signatureDataUrl', null);
    }
  };

  const handleUploadSignatureFile = (file: File | null) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setStepErrors((prev) => ({
        ...prev,
        signatureDataUrl: 'Please upload an image file (PNG, JPG, or WEBP) for your signature.',
      }));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setStepErrors((prev) => ({
        ...prev,
        signatureDataUrl: 'Uploaded signature image must not exceed 5 MB.',
      }));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (dataUrl) {
        updateField('signatureDataUrl', dataUrl);
        updateField('signatureUploadedName', file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setSubmitError(null);
    if (!validateStep(3)) {
      scrollToFormTop();
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/mobile-banking-registration', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          submissionToken: submissionTokenRef.current,
          registration: formData,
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
            : 'We could not save your mobile banking registration right now. Please review your details and try again.'
        );
        scrollToFormTop();
        return;
      }

      const savedDateObj = result.submittedAt ? new Date(result.submittedAt) : new Date();
      const formattedDate = Number.isNaN(savedDateObj.getTime())
        ? new Date().toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })
        : savedDateObj.toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          });

      setReferenceNo(result.referenceNo);
      setSubmittedDate(formattedDate);
      setMaxCompletedStep(3);
      setMaxStepReached(4);
      setIsSubmitted(true);
      submissionTokenRef.current = `mob-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      scrollToFormTop();
    } catch {
      setSubmitError(
        'Network error while saving your mobile banking registration. Your details have been kept—please try again.'
      );
      scrollToFormTop();
    } finally {
      setIsSubmitting(false);
    }
  };

  const effectiveProgress = isSubmitted ? 4 : Math.max(currentStep, maxStepReached);

  return (
    <div
      className={`w-full min-h-screen text-[#071B35] font-sans antialiased relative overflow-hidden ${
        isSubmitted
          ? 'bg-gradient-to-b from-[#EAF3FD] via-[#E2F0FE] to-[#CBE5FC] pb-16'
          : 'bg-[#F5F9FD] pb-8'
      }`}
    >
      {/* 1. PAGE HEADING SECTION */}
      {!isSubmitted && (
        <section className="relative w-full overflow-hidden bg-[#EAF3FD] border-b border-slate-200/80 z-10">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 relative z-10">
            {/* Breadcrumb */}
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-1.5 text-xs sm:text-[13px] text-slate-700 font-medium mb-2.5"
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
              <span className="text-[#008CFF] font-semibold">Mobile Banking Registration</span>
            </nav>

            {/* Title & Supporting Subtitle */}
            <div className="space-y-1.5">
              <h1 className="text-3xl sm:text-4xl lg:text-[40px] font-black leading-[1.08] font-heading tracking-tight">
                <span className="text-[#071B35]">Mobile Banking </span>
                <span className="text-[#008CFF]">Registration</span>
              </h1>
              <p className="text-xs sm:text-sm md:text-[15px] text-[#071B35] font-medium leading-relaxed">
                Register for Polymed SACCO mobile banking services.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Subtle Bottom Wave Accents on Confirmation Screen */}
      {isSubmitted && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-0 overflow-hidden select-none"
        >
          <svg
            viewBox="0 0 1440 240"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-36 sm:h-48 lg:h-56 preserve-3d"
            preserveAspectRatio="none"
          >
            <path
              d="M0 130C260 60 540 210 860 140C1140 78 1310 110 1440 72V240H0V130Z"
              fill="#BCE0FD"
              fillOpacity="0.65"
            />
            <path
              d="M0 175C340 120 620 230 980 165C1200 125 1350 155 1440 132V240H0V175Z"
              fill="#7FC4FA"
              fillOpacity="0.45"
            />
            <path
              d="M0 205C380 168 720 240 1120 192C1290 172 1380 185 1440 178V240H0V205Z"
              fill="#38A5F8"
              fillOpacity="0.35"
            />
          </svg>
        </div>
      )}

      {/* 2. HORIZONTAL 3-STEP PROGRESS INDICATOR */}
      {!isSubmitted && (
        <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-3.5 pb-2.5 relative z-10">
          <div className="relative">
            {/* Continuous 2-Segment Connecting Line Behind Step Circles */}
            <div
              aria-hidden="true"
              className="absolute top-5 sm:top-[22px] -translate-y-1/2 left-[16.666%] right-[16.666%] grid grid-cols-2 h-[3px] z-0 pointer-events-none"
            >
              {[0, 1].map((segmentIdx) => {
                const isSegmentActive =
                  segmentIdx === 0 ? effectiveProgress >= 2 : effectiveProgress >= 3;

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
                const isCompleted = step.number <= maxCompletedStep;
                const isActive =
                  isCompleted ||
                  currentStep === step.number ||
                  step.number <= maxStepReached;

                return (
                  <div key={step.number} className="flex flex-col items-center text-center px-1">
                    <div
                      className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center text-sm sm:text-base font-extrabold transition-colors duration-300 ${
                        isActive
                          ? 'bg-[#008CFF] text-white shadow-sm shadow-blue-500/30'
                          : 'bg-[#E3ECF5] text-slate-600'
                      }`}
                    >
                      {isCompleted ? <Check className="w-5 h-5 stroke-[2.8]" /> : step.number}
                    </div>
                    <span
                      className={`mt-2 text-[11px] sm:text-[13px] font-bold leading-tight transition-colors duration-300 ${
                        currentStep === step.number
                          ? 'text-[#008CFF]'
                          : isActive
                          ? 'text-[#071B35]'
                          : 'text-slate-500'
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
      )}

      {/* 3. FORM STEPS OR CONFIRMATION SCREEN */}
      <section
        ref={formCardRef}
        className={`max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 ${
          isSubmitted ? 'pt-10 sm:pt-14' : ''
        }`}
      >
        {isSubmitted ? (
          /* FINAL CONFIRMATION SCREEN */
          <div className="bg-white rounded-3xl border border-[#CBE0F5] shadow-lg shadow-blue-900/5 px-6 sm:px-12 py-10 sm:py-14 text-center space-y-6">
            {/* Green Check Badge */}
            <div className="relative w-24 h-24 mx-auto flex items-center justify-center">
              <div className="w-20 h-20 rounded-full bg-[#D9F7DA] flex items-center justify-center">
                <div className="w-14 h-14 rounded-full bg-[#19C82B] text-white flex items-center justify-center shadow-sm">
                  <Check className="w-8 h-8 stroke-[3.2]" />
                </div>
              </div>
            </div>

            {/* Confirmation Heading (Entire heading in black) */}
            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-black font-heading tracking-tight">
                Mobile Banking Registration Submitted Successfully
              </h2>
              <div className="w-28 h-1 bg-[#008CFF] mx-auto rounded-full mt-3" />
            </div>

            {/* Centered Confirmation Message (Polymed SACCO not bolded) */}
            <p className="text-sm sm:text-[15.5px] font-medium text-[#071B35] leading-relaxed max-w-xl mx-auto">
              Thank you! Your mobile banking registration has been received by Polymed SACCO. We
              will review your information and contact you if any clarification is required.
            </p>

            {/* Light-Blue Reference Number & Date Submitted Panel */}
            <div className="bg-[#E3F1FD] border border-[#CBE0F5] rounded-2xl px-6 py-5 max-w-2xl mx-auto grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-[#B9DCF9] gap-4 sm:gap-0 text-left">
              <div className="flex items-center justify-center sm:justify-start gap-3.5 sm:pr-6">
                <div className="w-10 h-10 rounded-xl bg-white/90 border border-[#CBE0F5] flex items-center justify-center text-[#008CFF] shrink-0">
                  <FileText className="w-5 h-5 stroke-[2]" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#071B35]">Reference Number</p>
                  <p className="text-base sm:text-lg font-black text-[#007BFF] font-heading tracking-wide tabular-nums">
                    {referenceNo}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-center sm:justify-start gap-3.5 pt-3 sm:pt-0 sm:pl-6">
                <div className="w-10 h-10 rounded-xl bg-white/90 border border-[#CBE0F5] flex items-center justify-center text-[#008CFF] shrink-0">
                  <Calendar className="w-5 h-5 stroke-[2]" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#071B35]">Date Submitted</p>
                  <p className="text-base sm:text-lg font-black text-[#007BFF] font-heading">
                    {submittedDate}
                  </p>
                </div>
              </div>
            </div>

            {/* Single Action Button: Back to Applications */}
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onNavigate?.('/applications')}
                className="inline-flex items-center gap-2 px-7 py-2.5 rounded-xl border-2 border-[#008CFF] text-[#071B35] hover:bg-[#EAF4FF] text-sm sm:text-base font-extrabold transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 text-[#008CFF] stroke-[2.5]" />
                <span>Back to Applications</span>
              </button>
            </div>
          </div>
        ) : (
          /* STEPS 1 TO 3 */
          <form onSubmit={handleSubmitRegistration} noValidate>
            <div className="bg-white rounded-2xl border border-[#CBE0F5] shadow-md overflow-hidden">
              {/* Step Banner Header */}
              <div className="bg-gradient-to-r from-[#007BFF] to-[#008CFF] text-white px-5 sm:px-6 py-2.5 sm:py-3 flex items-center gap-3">
                {currentStep === 1 && <User className="w-5 h-5 stroke-[2.2] shrink-0" />}
                <h2 className="text-base sm:text-lg font-extrabold font-heading tracking-tight">
                  {currentStep === 1 && 'Step 1: Customer Details'}
                  {currentStep === 2 && 'Step 2: Select Services'}
                  {currentStep === 3 && 'Step 3: Declaration & Signature'}
                </h2>
              </div>

              {/* Validation / Submission Error Banner */}
              {(Object.keys(stepErrors).length > 0 || submitError) && (
                <div className="mx-3 sm:mx-4 mt-3 p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2.5 text-xs sm:text-sm text-rose-700 font-medium">
                  <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                  <span>{submitError || Object.values(stepErrors)[0]}</span>
                </div>
              )}

              {/* ==================== STEP 1: CUSTOMER DETAILS ==================== */}
              {currentStep === 1 && (
                <div className="p-2.5 sm:p-3.5 space-y-1">
                  {/* Row 1: Title (White) */}
                  <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-1.5 md:gap-3 px-3 py-1.5 rounded-lg bg-white">
                    <span className="md:col-span-3 text-xs sm:text-sm font-bold text-[#071B35]">
                      Title <span className="text-red-500">*</span>
                    </span>
                    <div className="md:col-span-9 flex flex-wrap items-center gap-6 sm:gap-8 py-0.5">
                      {TITLE_OPTIONS.map((opt) => (
                        <label
                          key={opt}
                          className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#071B35] cursor-pointer"
                        >
                          <input
                            type="radio"
                            name="mobTitle"
                            value={opt}
                            checked={formData.title === opt}
                            onChange={() => updateField('title', opt)}
                            className="w-4 h-4 accent-[#008CFF] cursor-pointer"
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Row 2: First Name (Light Blue) */}
                  <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-1.5 md:gap-3 px-3 py-1.5 rounded-lg bg-[#E3F0FC]">
                    <label
                      htmlFor="mob-firstName"
                      className="md:col-span-3 text-xs sm:text-sm font-bold text-[#071B35]"
                    >
                      First Name <span className="text-red-500">*</span>
                    </label>
                    <div className="md:col-span-9">
                      <input
                        id="mob-firstName"
                        type="text"
                        value={formData.firstName}
                        onChange={(e) => updateField('firstName', e.target.value)}
                        placeholder="Enter First Name"
                        className={`w-full px-3 py-1.5 rounded-lg border text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#008CFF]/25 ${
                          stepErrors.firstName
                            ? 'border-rose-400'
                            : 'border-[#8FC0EB] focus:border-[#008CFF]'
                        }`}
                      />
                    </div>
                  </div>

                  {/* Row 3: Surname (White) */}
                  <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-1.5 md:gap-3 px-3 py-1.5 rounded-lg bg-white">
                    <label
                      htmlFor="mob-surname"
                      className="md:col-span-3 text-xs sm:text-sm font-bold text-[#071B35]"
                    >
                      Surname <span className="text-red-500">*</span>
                    </label>
                    <div className="md:col-span-9">
                      <input
                        id="mob-surname"
                        type="text"
                        value={formData.surname}
                        onChange={(e) => updateField('surname', e.target.value)}
                        placeholder="Enter Surname"
                        className={`w-full px-3 py-1.5 rounded-lg border text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#008CFF]/25 ${
                          stepErrors.surname
                            ? 'border-rose-400'
                            : 'border-[#8FC0EB] focus:border-[#008CFF]'
                        }`}
                      />
                    </div>
                  </div>

                  {/* Row 4: ID Type (National ID only) & ID No. (Light Blue) */}
                  <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-1.5 md:gap-3 px-3 py-1.5 rounded-lg bg-[#E3F0FC]">
                    <label
                      htmlFor="mob-idType"
                      className="md:col-span-3 text-xs sm:text-sm font-bold text-[#071B35]"
                    >
                      ID Type <span className="text-red-500">*</span>
                    </label>
                    <div className="md:col-span-9 grid grid-cols-1 sm:grid-cols-12 items-center gap-2 sm:gap-3">
                      <div className="sm:col-span-5">
                        <select
                          id="mob-idType"
                          value={formData.idType}
                          onChange={() => updateField('idType', 'National ID')}
                          className="w-full px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm font-semibold text-[#071B35] bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/25"
                        >
                          <option value="National ID">National ID</option>
                        </select>
                      </div>

                      <div className="sm:col-span-7 flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-3">
                        <label
                          htmlFor="mob-idNumber"
                          className="sm:w-20 text-xs sm:text-sm font-bold text-[#071B35] shrink-0 sm:pl-2"
                        >
                          ID No. <span className="text-red-500">*</span>
                        </label>
                        <input
                          id="mob-idNumber"
                          type="text"
                          value={formData.idNumber}
                          onChange={(e) => updateField('idNumber', e.target.value)}
                          placeholder="Enter ID Number"
                          className={`flex-1 px-3 py-1.5 rounded-lg border text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#008CFF]/25 ${
                            stepErrors.idNumber
                              ? 'border-rose-400'
                              : 'border-[#8FC0EB] focus:border-[#008CFF]'
                          }`}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Row 5: Cell (+265 country code) (White) */}
                  <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-1.5 md:gap-3 px-3 py-1.5 rounded-lg bg-white">
                    <label
                      htmlFor="mob-cell"
                      className="md:col-span-3 text-xs sm:text-sm font-bold text-[#071B35]"
                    >
                      Cell <span className="text-red-500">*</span>
                    </label>
                    <div className="md:col-span-9">
                      <div className="flex items-center gap-2 max-w-md">
                        <span className="px-3 py-1.5 rounded-lg bg-[#E3F0FC] border border-[#CBE0F5] text-xs sm:text-sm font-extrabold text-[#071B35] select-none shrink-0">
                          +265
                        </span>
                        <input
                          id="mob-cell"
                          type="tel"
                          inputMode="numeric"
                          value={formData.cell}
                          onChange={(e) =>
                            updateField('cell', e.target.value.replace(/[^\d\s]/g, ''))
                          }
                          placeholder="Enter phone number to register"
                          className={`flex-1 px-3 py-1.5 rounded-lg border text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#008CFF]/25 ${
                            stepErrors.cell
                              ? 'border-rose-400'
                              : 'border-[#8FC0EB] focus:border-[#008CFF]'
                          }`}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Row 6: Email (Light Blue) */}
                  <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-1.5 md:gap-3 px-3 py-1.5 rounded-lg bg-[#E3F0FC]">
                    <label
                      htmlFor="mob-email"
                      className="md:col-span-3 text-xs sm:text-sm font-bold text-[#071B35]"
                    >
                      Email <span className="text-red-500">*</span>
                    </label>
                    <div className="md:col-span-9">
                      <input
                        id="mob-email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => updateField('email', e.target.value)}
                        placeholder="Enter Email Address"
                        className={`w-full px-3 py-1.5 rounded-lg border text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#008CFF]/25 ${
                          stepErrors.email
                            ? 'border-rose-400'
                            : 'border-[#8FC0EB] focus:border-[#008CFF]'
                        }`}
                      />
                    </div>
                  </div>

                  {/* Row 7: Physical Address (White) */}
                  <div className="grid grid-cols-1 md:grid-cols-12 items-start gap-1.5 md:gap-3 px-3 py-1.5 rounded-lg bg-white">
                    <label
                      htmlFor="mob-physicalAddress"
                      className="md:col-span-3 text-xs sm:text-sm font-bold text-[#071B35] md:pt-1.5"
                    >
                      Physical Address <span className="text-red-500">*</span>
                    </label>
                    <div className="md:col-span-9">
                      <textarea
                        id="mob-physicalAddress"
                        rows={2}
                        value={formData.physicalAddress}
                        onChange={(e) => updateField('physicalAddress', e.target.value)}
                        placeholder="Enter Physical Address"
                        className={`w-full px-3 py-1.5 rounded-lg border text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#008CFF]/25 resize-y ${
                          stepErrors.physicalAddress
                            ? 'border-rose-400'
                            : 'border-[#8FC0EB] focus:border-[#008CFF]'
                        }`}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* ==================== STEP 2: SELECT SERVICES ==================== */}
              {currentStep === 2 && (
                <div className="p-3 sm:p-4 space-y-3.5">
                  {/* A. Services Applied Accounts */}
                  <div className="border border-[#CBE0F5] rounded-xl overflow-hidden bg-white">
                    <div className="bg-[#DCEBFB] px-4 py-2 text-sm sm:text-base font-extrabold text-[#071B35]">
                      Services Applied Accounts
                    </div>
                    <div className="p-3 sm:p-4 space-y-3">
                      <p className="text-xs sm:text-sm text-[#071B35]">
                        I would like to access the following mobile banking services{' '}
                        <span className="font-bold">(please tick preferred service below).</span>{' '}
                        <span className="text-red-500">*</span>
                      </p>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {SERVICE_OPTIONS.map((service) => {
                          const isChecked = formData.selectedServices.includes(service);
                          return (
                            <label
                              key={service}
                              className={`rounded-xl border px-3.5 py-2.5 flex items-center gap-3 cursor-pointer transition-colors shadow-2xs ${
                                isChecked
                                  ? 'bg-[#E3F0FC] border-[#008CFF]'
                                  : stepErrors.selectedServices
                                  ? 'bg-[#F4F8FD] border-rose-300 hover:bg-[#EBF4FD]'
                                  : 'bg-[#F4F8FD] border-[#D6E6F7] hover:bg-[#EBF4FD]'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => toggleService(service)}
                                className="w-5 h-5 rounded border-[#008CFF] accent-[#008CFF] cursor-pointer shrink-0"
                              />
                              <span className="text-xs sm:text-[13.5px] font-bold text-[#071B35] leading-snug">
                                {service}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* B. Summary of Terms of Use for Service */}
                  <div className="border border-[#CBE0F5] rounded-xl overflow-hidden bg-[#F1F6FC]">
                    <div className="bg-[#DCEBFB] px-4 py-2 text-sm sm:text-base font-extrabold text-[#071B35]">
                      Summary of Terms of Use for Service
                    </div>
                    <div className="px-4 py-3 bg-[#F1F6FC]">
                      <ol className="list-decimal pl-5 space-y-1 text-xs sm:text-[13.5px] font-medium text-[#071B35] leading-relaxed">
                        {SUMMARY_TERMS.map((term, idx) => (
                          <li key={idx}>{term}</li>
                        ))}
                      </ol>
                    </div>
                  </div>
                </div>
              )}

              {/* ==================== STEP 3: DECLARATION & SIGNATURE ==================== */}
              {currentStep === 3 && (
                <div className="p-3 sm:p-4 space-y-3.5">
                  {/* A. Declaration */}
                  <div className="border border-[#CBE0F5] rounded-xl overflow-hidden bg-white">
                    <div className="bg-[#DCEBFB] px-4 py-2 text-sm sm:text-base font-extrabold text-[#071B35]">
                      Declaration
                    </div>
                    <div className="p-3 sm:p-4 space-y-2.5 bg-[#F8FBFF]">
                      <p className="text-xs sm:text-[13.5px] text-[#071B35] leading-relaxed font-medium">
                        I hereby declare that the information provided in this application is true,
                        correct and complete to the best of my knowledge. I understand and agree to
                        the terms of use for the mobile banking service as stated by Polymed SACCO.
                      </p>

                      <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
                        <label className="inline-flex items-center gap-2.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={formData.termsAccepted}
                            onChange={(e) => updateField('termsAccepted', e.target.checked)}
                            className={`w-4 h-4 rounded border-slate-300 accent-[#008CFF] cursor-pointer shrink-0 ${
                              stepErrors.termsAccepted ? 'ring-2 ring-rose-400' : ''
                            }`}
                          />
                          <span className="text-xs sm:text-sm font-bold text-[#071B35]">
                            I have read and agree to the Terms of Use.{' '}
                            <span className="text-red-500">*</span>
                          </span>
                        </label>

                        <button
                          type="button"
                          onClick={() => setIsTermsModalOpen(true)}
                          className="text-xs sm:text-sm font-bold text-[#008CFF] underline hover:text-[#0069d9] cursor-pointer"
                        >
                          View Terms of Use
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* B. National ID Verification */}
                  <div className="border border-[#CBE0F5] rounded-xl overflow-hidden bg-white">
                    <div className="bg-[#DCEBFB] px-4 py-2 text-sm sm:text-base font-extrabold text-[#071B35]">
                      National ID Verification
                    </div>
                    <div className="p-3 sm:p-4 space-y-2.5">
                      <p className="text-xs sm:text-[13.5px] font-medium text-[#071B35]">
                        Upload clear copies of your National ID (Front &amp; Back) and take a live
                        picture using your device camera.
                      </p>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                        {/* National ID (Front) */}
                        <div className="rounded-xl border border-[#D4E4F4] p-3 flex flex-col items-center text-center space-y-2 bg-[#FAFCFF]">
                          <IdCard className="w-8 h-8 text-[#008CFF] stroke-[1.8]" />
                          <h3 className="text-sm font-extrabold text-[#071B35]">
                            National ID (Front) <span className="text-red-500">*</span>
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
                            className={`w-full rounded-xl border-2 border-dashed p-3 cursor-pointer transition-colors flex flex-col items-center justify-center min-h-[96px] ${
                              dragFront
                                ? 'border-[#007BFF] bg-[#E8F4FF]'
                                : stepErrors.nationalIdFront
                                ? 'border-rose-400 bg-rose-50/40'
                                : 'border-[#66B2FF] bg-white hover:bg-[#EAF5FF]'
                            }`}
                          >
                            {formData.nationalIdFront ? (
                              <div className="space-y-1">
                                <CheckCircle2 className="w-6 h-6 text-emerald-600 mx-auto" />
                                <p className="text-xs font-bold text-[#071B35] break-all line-clamp-2">
                                  {formData.nationalIdFront.name}
                                </p>
                                <span className="inline-block text-[11px] font-semibold text-[#007BFF] underline">
                                  Click to replace file
                                </span>
                              </div>
                            ) : (
                              <>
                                <UploadCloud className="w-6 h-6 text-[#008CFF] mb-1 stroke-[1.8]" />
                                <p className="text-xs font-semibold text-[#071B35]">
                                  Drag &amp; drop or click to upload
                                </p>
                                <p className="text-[11px] font-semibold text-[#007BFF] mt-0.5">
                                  Front side of your National ID
                                </p>
                              </>
                            )}
                          </div>
                        </div>

                        {/* National ID (Back) */}
                        <div className="rounded-xl border border-[#D4E4F4] p-3 flex flex-col items-center text-center space-y-2 bg-[#FAFCFF]">
                          <CreditCard className="w-8 h-8 text-[#008CFF] stroke-[1.8]" />
                          <h3 className="text-sm font-extrabold text-[#071B35]">
                            National ID (Back) <span className="text-red-500">*</span>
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
                            className={`w-full rounded-xl border-2 border-dashed p-3 cursor-pointer transition-colors flex flex-col items-center justify-center min-h-[96px] ${
                              dragBack
                                ? 'border-[#007BFF] bg-[#E8F4FF]'
                                : stepErrors.nationalIdBack
                                ? 'border-rose-400 bg-rose-50/40'
                                : 'border-[#66B2FF] bg-white hover:bg-[#EAF5FF]'
                            }`}
                          >
                            {formData.nationalIdBack ? (
                              <div className="space-y-1">
                                <CheckCircle2 className="w-6 h-6 text-emerald-600 mx-auto" />
                                <p className="text-xs font-bold text-[#071B35] break-all line-clamp-2">
                                  {formData.nationalIdBack.name}
                                </p>
                                <span className="inline-block text-[11px] font-semibold text-[#007BFF] underline">
                                  Click to replace file
                                </span>
                              </div>
                            ) : (
                              <>
                                <UploadCloud className="w-6 h-6 text-[#008CFF] mb-1 stroke-[1.8]" />
                                <p className="text-xs font-semibold text-[#071B35]">
                                  Drag &amp; drop or click to upload
                                </p>
                                <p className="text-[11px] font-semibold text-[#007BFF] mt-0.5">
                                  Back side of your National ID
                                </p>
                              </>
                            )}
                          </div>
                        </div>

                        {/* Live Picture (Device Camera ONLY - No gallery upload) */}
                        <div className="rounded-xl border border-[#D4E4F4] p-3 flex flex-col items-center text-center space-y-2 bg-[#FAFCFF]">
                          <ScanFace className="w-8 h-8 text-[#008CFF] stroke-[1.8]" />
                          <h3 className="text-sm font-extrabold text-[#071B35]">
                            Live Picture <span className="text-red-500">*</span>
                          </h3>

                          <button
                            type="button"
                            onClick={openLiveCamera}
                            className={`w-full rounded-xl border-2 border-dashed p-3 cursor-pointer transition-colors flex flex-col items-center justify-center min-h-[96px] ${
                              stepErrors.liveFacePhoto
                                ? 'border-rose-400 bg-rose-50/40'
                                : 'border-[#66B2FF] bg-white hover:bg-[#EAF5FF]'
                            }`}
                          >
                            {formData.liveFacePhoto ? (
                              <div className="flex flex-col items-center gap-1.5">
                                <img
                                  src={formData.liveFacePhoto}
                                  alt="Captured live face"
                                  className="w-12 h-12 rounded-full object-cover border-2 border-emerald-500"
                                />
                                <span className="text-[11px] font-bold text-emerald-700">
                                  Photo captured — click to retake
                                </span>
                              </div>
                            ) : (
                              <>
                                <Camera className="w-6 h-6 text-[#008CFF] mb-1 stroke-[1.8]" />
                                <p className="text-xs font-semibold text-[#071B35] leading-snug">
                                  Capture live picture using device camera
                                </p>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* C. Electronic Signature */}
                  <div className="border border-[#CBE0F5] rounded-xl overflow-hidden bg-white">
                    <div className="bg-[#DCEBFB] px-4 py-2 text-sm sm:text-base font-extrabold text-[#071B35]">
                      Electronic Signature <span className="text-red-500">*</span>
                    </div>
                    <div className="p-3 sm:p-4 space-y-2.5">
                      {/* Segmented Mode Tabs: Draw Signature | Upload Signature */}
                      <div className="grid grid-cols-2 rounded-lg border border-[#8FC0EB] overflow-hidden bg-white">
                        <button
                          type="button"
                          onClick={() => handleSwitchSignatureMode('draw')}
                          className={`py-2 px-4 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                            signatureMode === 'draw'
                              ? 'bg-[#007BFF] text-white'
                              : 'bg-white text-[#071B35] hover:bg-blue-50'
                          }`}
                        >
                          Draw Signature
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSwitchSignatureMode('upload')}
                          className={`py-2 px-4 text-xs sm:text-sm font-bold transition-colors cursor-pointer border-l border-[#8FC0EB] ${
                            signatureMode === 'upload'
                              ? 'bg-[#007BFF] text-white'
                              : 'bg-white text-[#071B35] hover:bg-blue-50'
                          }`}
                        >
                          Upload Signature
                        </button>
                      </div>

                      {signatureMode === 'draw' ? (
                        <div className="space-y-2.5">
                          <div
                            className={`relative rounded-xl border-2 border-dashed bg-white overflow-hidden ${
                              stepErrors.signatureDataUrl ? 'border-rose-400' : 'border-[#8FC0EB]'
                            }`}
                          >
                            {!hasDrawnStroke && (
                              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1.5 text-slate-600">
                                <PenLine className="w-6 h-6 text-[#071B35] stroke-[1.7]" />
                                <span className="text-xs sm:text-sm font-medium text-[#071B35]">
                                  Sign here using your mouse, touch or stylus
                                </span>
                              </div>
                            )}
                            <canvas
                              ref={canvasRef}
                              width={860}
                              height={150}
                              onPointerDown={handlePointerDown}
                              onPointerMove={handlePointerMove}
                              onPointerUp={handlePointerUp}
                              onPointerLeave={handlePointerUp}
                              className="w-full h-[120px] sm:h-[130px] cursor-crosshair touch-none block relative z-10"
                            />
                          </div>

                          <div className="flex justify-end">
                            <button
                              type="button"
                              onClick={handleClearSignature}
                              className="inline-flex items-center gap-1.5 px-4 py-1 rounded-md border border-slate-300 bg-slate-100 hover:bg-slate-200 text-xs font-bold text-[#071B35] transition-colors cursor-pointer"
                            >
                              <RotateCcw className="w-3.5 h-3.5 text-slate-600" />
                              <span>Clear</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-2.5">
                          <input
                            ref={signatureUploadInputRef}
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            onChange={(e) => {
                              handleUploadSignatureFile(e.target.files?.[0] || null);
                              e.target.value = '';
                            }}
                            className="hidden"
                          />

                          <div
                            onClick={() => signatureUploadInputRef.current?.click()}
                            className={`rounded-xl border-2 border-dashed p-4 cursor-pointer transition-colors flex flex-col items-center justify-center min-h-[120px] sm:min-h-[130px] bg-[#FAFCFF] hover:bg-[#EAF5FF] ${
                              stepErrors.signatureDataUrl ? 'border-rose-400' : 'border-[#8FC0EB]'
                            }`}
                          >
                            {formData.signatureUploadedName && formData.signatureDataUrl ? (
                              <div className="flex flex-col items-center gap-2 text-center">
                                <img
                                  src={formData.signatureDataUrl}
                                  alt="Uploaded signature preview"
                                  className="max-h-20 max-w-full object-contain border border-slate-200 rounded bg-white p-1"
                                />
                                <p className="text-xs font-bold text-[#071B35]">
                                  {formData.signatureUploadedName}
                                </p>
                                <span className="text-[11px] font-semibold text-[#008CFF] underline">
                                  Click to upload a different signature image
                                </span>
                              </div>
                            ) : (
                              <div className="flex flex-col items-center gap-1.5 text-center">
                                <UploadCloud className="w-7 h-7 text-[#008CFF] stroke-[1.8]" />
                                <p className="text-xs sm:text-sm font-semibold text-[#071B35]">
                                  Click to upload your signature image
                                </p>
                                <p className="text-[11px] text-slate-500 font-medium">
                                  PNG, JPG, or WEBP (Max 5 MB)
                                </p>
                              </div>
                            )}
                          </div>

                          <div className="flex justify-end">
                            <button
                              type="button"
                              onClick={handleClearSignature}
                              className="inline-flex items-center gap-1.5 px-4 py-1 rounded-md border border-slate-300 bg-slate-100 hover:bg-slate-200 text-xs font-bold text-[#071B35] transition-colors cursor-pointer"
                            >
                              <RotateCcw className="w-3.5 h-3.5 text-slate-600" />
                              <span>Clear</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Bottom Navigation Action Bar Inside Card */}
              <div className="px-4 sm:px-5 py-3 flex items-center justify-between gap-4 border-t border-slate-200/80 bg-white">
                <button
                  type="button"
                  onClick={handlePrevStep}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg border border-[#008CFF] text-[#008CFF] hover:bg-[#EAF4FF] text-xs sm:text-sm font-bold transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4 stroke-[2.4]" />
                  <span>Back</span>
                </button>

                {currentStep < 3 ? (
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="inline-flex items-center gap-1.5 px-6 py-2 rounded-lg bg-[#007BFF] hover:bg-[#0069d9] text-white text-xs sm:text-sm font-bold shadow-sm transition-colors cursor-pointer"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4 stroke-[2.4]" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={`inline-flex items-center gap-1.5 px-6 py-2 rounded-lg text-white text-xs sm:text-sm font-bold shadow-sm transition-colors ${
                      isSubmitting
                        ? 'bg-[#007BFF]/70 cursor-not-allowed'
                        : 'bg-[#007BFF] hover:bg-[#0069d9] cursor-pointer'
                    }`}
                  >
                    <span>{isSubmitting ? 'Submitting Application...' : 'Submit Application'}</span>
                    <ChevronRight className="w-4 h-4 stroke-[2.4]" />
                  </button>
                )}
              </div>
            </div>
          </form>
        )}
      </section>

      {/* Terms of Use Modal */}
      {isTermsModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl border border-[#CBE0F5]">
            <div className="bg-[#007BFF] text-white px-5 py-3.5 flex items-center justify-between">
              <h3 className="font-bold text-sm sm:text-base font-heading">
                Mobile Banking Service – Terms of Use
              </h3>
              <button
                type="button"
                onClick={() => setIsTermsModalOpen(false)}
                aria-label="Close Terms of Use modal"
                className="p-1 rounded-lg hover:bg-white/15 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs sm:text-[13.5px] text-[#071B35] leading-relaxed max-h-[70vh] overflow-y-auto">
              <p className="font-bold">Summary of Terms of Use for Service:</p>
              <ol className="list-decimal pl-5 space-y-2">
                {SUMMARY_TERMS.map((term, idx) => (
                  <li key={idx}>{term}</li>
                ))}
              </ol>
              <p className="pt-1 text-slate-600">
                By submitting this registration, you confirm that your registered mobile phone number
                and National ID belong to you and that you will safeguard your mobile banking PIN
                against unauthorised disclosure.
              </p>
            </div>
            <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex justify-end">
              <button
                type="button"
                onClick={() => setIsTermsModalOpen(false)}
                className="px-5 py-2 rounded-lg bg-[#007BFF] hover:bg-[#0069d9] text-white text-xs sm:text-sm font-bold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Live Picture Camera Capture Modal (Device Camera Only - Gallery Upload Disallowed) */}
      {isCameraModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-[#CBE0F5]">
            <div className="bg-[#007BFF] text-white px-5 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Camera className="w-5 h-5" />
                <h3 className="font-bold text-sm sm:text-base font-heading">Live Picture Capture</h3>
              </div>
              <button
                type="button"
                onClick={handleCloseCameraModal}
                aria-label="Close camera dialog"
                className="p-1 rounded-lg hover:bg-white/15 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {cameraError ? (
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs sm:text-sm text-amber-900 space-y-3">
                  <p>{cameraError}</p>
                  <button
                    type="button"
                    onClick={openLiveCamera}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#007BFF] text-white font-bold text-xs sm:text-sm hover:bg-[#0069d9] transition-colors cursor-pointer"
                  >
                    Retry Camera
                  </button>
                </div>
              ) : (
                <>
                  <div className="relative rounded-xl overflow-hidden bg-slate-950 aspect-[4/3] flex items-center justify-center">
                    {capturedPreview ? (
                      <img
                        src={capturedPreview}
                        alt="Captured live portrait"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    {capturedPreview ? (
                      <>
                        <button
                          type="button"
                          onClick={() => setCapturedPreview(null)}
                          className="flex-1 py-2.5 px-4 rounded-xl border border-slate-300 text-[#071B35] font-bold text-xs sm:text-sm hover:bg-slate-50 cursor-pointer"
                        >
                          Retake
                        </button>
                        <button
                          type="button"
                          onClick={handleUseCapturedPhoto}
                          className="flex-1 py-2.5 px-4 rounded-xl bg-[#007BFF] text-white font-bold text-xs sm:text-sm hover:bg-[#0069d9] cursor-pointer"
                        >
                          Use Photo
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={handleCaptureFrame}
                        className="w-full py-2.5 px-4 rounded-xl bg-[#007BFF] text-white font-bold text-xs sm:text-sm hover:bg-[#0069d9] flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Camera className="w-4 h-4" />
                        <span>Capture Photo</span>
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MobileBankingRegistrationPage;
