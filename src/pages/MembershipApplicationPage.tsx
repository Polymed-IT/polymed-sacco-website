import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  ChevronRight,
  ChevronLeft,
  User,
  Users,
  Store,
  Calendar,
  FileText,
  UploadCloud,
  Camera,
  RotateCcw,
  Send,
  Check,
  Info,
  PlusCircle,
  Trash2,
  ArrowLeft,
  AlertCircle,
  X,
  IdCard,
  CreditCard,
  ScanFace,
  CheckCircle2,
} from 'lucide-react';

export interface MembershipApplicationPageProps {
  onNavigate?: (path: string) => void;
}

type AccountTypeId = 'individual' | 'group' | 'youth' | 'sme';

interface BeneficiaryRow {
  id: string;
  firstName: string;
  surname: string;
  relationship: string;
  allocation: string;
}

interface UploadedDocState {
  name: string;
  previewUrl: string;
  type: string;
}

interface MembershipFormState {
  // Step 1: Personal Details
  title: string;
  firstNames: string;
  surname: string;
  gender: string;
  maritalStatus: string;
  dateOfBirth: string;
  nationalityType: 'Malawian' | 'Non-Malawian';
  otherNationality: string;

  // Step 2A: Contact Details
  physicalAddress: string;
  townCity: string;
  mobileNumber: string;
  emailAddress: string;
  village: string;
  traditionalAuthority: string;
  district: string;
  country: string;

  // Step 2B: Employment Details
  employmentStatus: 'Employed' | 'Self-Employed' | 'Not Employed';
  employmentType: 'Private Sector' | 'Civil Servant';
  designation: string;
  employerName: string;
  employerAddress: string;
  employerTel: string;
  employerBusiness: string;
  employmentNo: string;
  employmentStartDate: string;
  currency: string;
  grossSalary: string;
  sourceOfFunds: string;
  typeOfBusiness: string;
  netMonthlyIncome: string;

  // Step 3A: Type of Account
  accountType: AccountTypeId;

  // Step 3B: Next of Kin Details
  nextOfKinFirstName: string;
  nextOfKinSurname: string;
  nextOfKinOccupation: string;
  nextOfKinRelationship: string;
  nextOfKinTelephone: string;

  // Step 3: Beneficiary List
  beneficiaries: BeneficiaryRow[];

  // Step 4: Documents, Signature & Declaration
  nationalIdFront: UploadedDocState | null;
  nationalIdBack: UploadedDocState | null;
  liveFacePhoto: string | null;
  signatureDataUrl: string | null;
  declarationAccepted: boolean;
}

const INITIAL_FORM_STATE: MembershipFormState = {
  title: '',
  firstNames: '',
  surname: '',
  gender: '',
  maritalStatus: '',
  dateOfBirth: '',
  nationalityType: 'Malawian',
  otherNationality: '',

  physicalAddress: '',
  townCity: '',
  mobileNumber: '',
  emailAddress: '',
  village: '',
  traditionalAuthority: '',
  district: '',
  country: '',

  employmentStatus: 'Employed',
  employmentType: 'Private Sector',
  designation: '',
  employerName: '',
  employerAddress: '',
  employerTel: '',
  employerBusiness: '',
  employmentNo: '',
  employmentStartDate: '',
  currency: 'MWK',
  grossSalary: '',
  sourceOfFunds: '',
  typeOfBusiness: '',
  netMonthlyIncome: '',

  accountType: 'individual',

  nextOfKinFirstName: '',
  nextOfKinSurname: '',
  nextOfKinOccupation: '',
  nextOfKinRelationship: '',
  nextOfKinTelephone: '',

  beneficiaries: [
    {
      id: 'ben-1',
      firstName: '',
      surname: '',
      relationship: '',
      allocation: '',
    },
  ],

  nationalIdFront: null,
  nationalIdBack: null,
  liveFacePhoto: null,
  signatureDataUrl: null,
  declarationAccepted: false,
};

const STEPS = [
  { number: 1, label: 'Personal Details' },
  { number: 2, label: 'Contact & Employment' },
  { number: 3, label: 'Membership & Next of Kin' },
  { number: 4, label: 'Documents & Declaration' },
];

const RELATIONSHIP_OPTIONS = [
  'Spouse',
  'Parent',
  'Child',
  'Sibling',
  'Relative',
  'Guardian',
  'Friend',
  'Other',
];

const DATE_SLOT_POSITIONS = [0, 1, 3, 4, 6, 7, 8, 9] as const;

const buildMaskedDateDDMMYYYY = (digits: string): string => {
  const clean = digits.replace(/\D/g, '').slice(0, 8);
  if (!clean) return '';
  const chars = ['D', 'D', '/', 'M', 'M', '/', 'Y', 'Y', 'Y', 'Y'];
  for (let i = 0; i < clean.length; i++) {
    chars[DATE_SLOT_POSITIONS[i]] = clean[i];
  }
  return chars.join('');
};

const getMaskedCaretPosition = (digitCount: number): number => {
  if (digitCount <= 0) return 0;
  if (digitCount === 1) return 1;
  if (digitCount === 2) return 3;
  if (digitCount === 3) return 4;
  if (digitCount === 4) return 6;
  if (digitCount === 5) return 7;
  if (digitCount === 6) return 8;
  if (digitCount === 7) return 9;
  return 10;
};

interface MaskedDateInputProps {
  id: string;
  value: string;
  onChange: (maskedValue: string) => void;
  hasError?: boolean;
}

const MaskedDateInput: React.FC<MaskedDateInputProps> = ({
  id,
  value,
  onChange,
  hasError = false,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const enteredDigits = value.replace(/\D/g, '').slice(0, 8);
  const displayTemplate =
    enteredDigits.length > 0 ? buildMaskedDateDDMMYYYY(enteredDigits) : 'DD/MM/YYYY';
  const darkEndIndex =
    enteredDigits.length > 0 ? DATE_SLOT_POSITIONS[enteredDigits.length - 1] + 1 : 0;

  const darkPart = displayTemplate.slice(0, darkEndIndex);
  const greyPart = displayTemplate.slice(darkEndIndex);

  const countEnteredDigitsBefore = (index: number): number => {
    let count = 0;
    for (let i = 0; i < DATE_SLOT_POSITIONS.length && i < enteredDigits.length; i++) {
      if (DATE_SLOT_POSITIONS[i] < index) {
        count++;
      }
    }
    return count;
  };

  const applyDigits = (nextDigits: string, caretDigitCount: number) => {
    const clean = nextDigits.replace(/\D/g, '').slice(0, 8);
    const nextValue = buildMaskedDateDDMMYYYY(clean);
    onChange(nextValue);

    const nextCaret = nextValue
      ? getMaskedCaretPosition(Math.min(caretDigitCount, clean.length))
      : 0;
    requestAnimationFrame(() => {
      const el = inputRef.current;
      if (el && document.activeElement === el) {
        el.setSelectionRange(nextCaret, nextCaret);
      }
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    const input = e.currentTarget;
    const selStart = input.selectionStart ?? value.length;
    const selEnd = input.selectionEnd ?? selStart;

    if (e.key === 'Backspace') {
      e.preventDefault();
      if (selEnd > selStart) {
        const startSlot = countEnteredDigitsBefore(selStart);
        const endSlot = countEnteredDigitsBefore(selEnd);
        applyDigits(enteredDigits.slice(0, startSlot) + enteredDigits.slice(endSlot), startSlot);
        return;
      }
      const cursorSlot = countEnteredDigitsBefore(selStart);
      if (cursorSlot > 0) {
        applyDigits(
          enteredDigits.slice(0, cursorSlot - 1) + enteredDigits.slice(cursorSlot),
          cursorSlot - 1
        );
      }
      return;
    }

    if (e.key === 'Delete') {
      e.preventDefault();
      if (selEnd > selStart) {
        const startSlot = countEnteredDigitsBefore(selStart);
        const endSlot = countEnteredDigitsBefore(selEnd);
        applyDigits(enteredDigits.slice(0, startSlot) + enteredDigits.slice(endSlot), startSlot);
        return;
      }
      const cursorSlot = countEnteredDigitsBefore(selStart);
      if (cursorSlot < enteredDigits.length) {
        applyDigits(
          enteredDigits.slice(0, cursorSlot) + enteredDigits.slice(cursorSlot + 1),
          cursorSlot
        );
      }
      return;
    }

    if (/^[0-9]$/.test(e.key)) {
      e.preventDefault();
      const startSlot = countEnteredDigitsBefore(selStart);
      const endSlot = countEnteredDigitsBefore(selEnd);

      if (selEnd > selStart) {
        applyDigits(
          enteredDigits.slice(0, startSlot) + e.key + enteredDigits.slice(endSlot),
          startSlot + 1
        );
      } else if (startSlot < enteredDigits.length && enteredDigits.length < 8) {
        applyDigits(
          enteredDigits.slice(0, startSlot) + e.key + enteredDigits.slice(startSlot),
          startSlot + 1
        );
      } else if (startSlot < enteredDigits.length) {
        applyDigits(
          enteredDigits.slice(0, startSlot) + e.key + enteredDigits.slice(startSlot + 1),
          startSlot + 1
        );
      } else if (enteredDigits.length < 8) {
        applyDigits(enteredDigits + e.key, enteredDigits.length + 1);
      }
      return;
    }

    if (e.key.length === 1) {
      e.preventDefault();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value;
    let nextDigits = rawValue.replace(/\D/g, '').slice(0, 8);
    if (rawValue.length < value.length && nextDigits === enteredDigits && enteredDigits.length > 0) {
      nextDigits = enteredDigits.slice(0, -1);
    }
    applyDigits(nextDigits, nextDigits.length);
  };

  const snapCaretIfPastEntered = (e: React.SyntheticEvent<HTMLInputElement>) => {
    const input = e.currentTarget;
    const maxCaret = value ? getMaskedCaretPosition(enteredDigits.length) : 0;
    const selStart = input.selectionStart ?? 0;
    const selEnd = input.selectionEnd ?? 0;
    if (selStart === selEnd && selStart > maxCaret) {
      requestAnimationFrame(() => {
        if (document.activeElement === input) {
          input.setSelectionRange(maxCaret, maxCaret);
        }
      });
    }
  };

  return (
    <div
      className={`relative flex-1 w-full rounded-lg border bg-white transition-colors focus-within:ring-2 focus-within:ring-[#008CFF]/25 ${
        hasError
          ? 'border-rose-400 focus-within:border-rose-500'
          : 'border-[#8FC0EB] focus-within:border-[#008CFF]'
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 px-3 py-1.5 flex items-center text-xs sm:text-sm font-sans tabular-nums tracking-normal whitespace-pre select-none overflow-hidden"
      >
        <span className="text-[#071B35]">{darkPart}</span>
        <span className="text-slate-400">{greyPart}</span>
      </div>

      <input
        ref={inputRef}
        id={id}
        type="text"
        inputMode="numeric"
        dir="ltr"
        maxLength={10}
        value={value}
        onKeyDown={handleKeyDown}
        onChange={handleChange}
        onFocus={snapCaretIfPastEntered}
        onClick={snapCaretIfPastEntered}
        aria-label="Date in DD/MM/YYYY format"
        className="relative z-10 w-full px-3 py-1.5 bg-transparent text-transparent caret-[#071B35] text-left text-xs sm:text-sm font-sans tabular-nums tracking-normal selection:bg-[#008CFF]/20 focus:outline-none"
      />
    </div>
  );
};

export const MembershipApplicationPage: React.FC<MembershipApplicationPageProps> = ({
  onNavigate,
}) => {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [maxStepReached, setMaxStepReached] = useState<number>(1);
  const [maxCompletedStep, setMaxCompletedStep] = useState<number>(0);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [formData, setFormData] = useState<MembershipFormState>(INITIAL_FORM_STATE);
  const [stepErrors, setStepErrors] = useState<Record<string, string>>({});
  const [referenceNo, setReferenceNo] = useState<string>('');
  const [submittedDate, setSubmittedDate] = useState<string>('');
  const submissionTokenRef = useRef<string>(
    `mem-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
  );

  // Drag states for ID uploads
  const [dragFront, setDragFront] = useState(false);
  const [dragBack, setDragBack] = useState(false);
  const frontInputRef = useRef<HTMLInputElement>(null);
  const backInputRef = useRef<HTMLInputElement>(null);
  const cameraFallbackInputRef = useRef<HTMLInputElement>(null);

  // Live Camera Capture State
  const [isCameraModalOpen, setIsCameraModalOpen] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [capturedPreview, setCapturedPreview] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  // Signature Canvas State
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawingRef = useRef(false);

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

  // Restore saved signature onto canvas whenever Step 4 mounts
  useEffect(() => {
    if (currentStep === 4 && !isSubmitted && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (formData.signatureDataUrl) {
          const img = new Image();
          img.onload = () => {
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          };
          img.src = formData.signatureDataUrl;
        }
      }
    }
  }, [currentStep, isSubmitted, formData.signatureDataUrl]);

  const updateField = <K extends keyof MembershipFormState>(
    field: K,
    value: MembershipFormState[K]
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (stepErrors[field as string]) {
      setStepErrors((prev) => {
        const next = { ...prev };
        delete next[field as string];
        return next;
      });
    }
  };

  const scrollToFormTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const validateDateDDMMYYYY = (
    dateValue: string,
    fieldLabel: string,
    options?: { allowEmpty?: boolean }
  ): string | null => {
    const trimmed = dateValue.trim();
    if (!trimmed) {
      return options?.allowEmpty ? null : `${fieldLabel} is required.`;
    }
    const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(trimmed);
    if (!match) {
      return `Please enter ${fieldLabel} in DD/MM/YYYY format (e.g. 12/12/1999).`;
    }
    const day = Number(match[1]);
    const month = Number(match[2]);
    const year = Number(match[3]);

    if (year < 1900) {
      return `Please enter a valid year for ${fieldLabel} (e.g. 12/12/1999).`;
    }
    if (month < 1 || month > 12 || day < 1 || day > 31) {
      return `Please enter a valid ${fieldLabel} in DD/MM/YYYY format.`;
    }

    const parsedDate = new Date(year, month - 1, day);
    if (
      parsedDate.getFullYear() !== year ||
      parsedDate.getMonth() !== month - 1 ||
      parsedDate.getDate() !== day
    ) {
      return `Please enter a valid calendar date for ${fieldLabel} in DD/MM/YYYY format.`;
    }

    const today = new Date();
    today.setHours(23, 59, 59, 999);
    if (parsedDate > today) {
      return `${fieldLabel} cannot be in the future.`;
    }

    return null;
  };

  // Step-by-Step Validation
  const validateStep = (step: number): boolean => {
    const errors: Record<string, string> = {};

    if (step === 1) {
      if (!formData.title) errors.title = 'Please select a title.';
      if (!formData.firstNames.trim()) errors.firstNames = 'First name is required.';
      if (!formData.surname.trim()) errors.surname = 'Surname is required.';
      if (!formData.gender) errors.gender = 'Please select gender.';
      const dobError = validateDateDDMMYYYY(formData.dateOfBirth, 'Date of Birth');
      if (dobError) errors.dateOfBirth = dobError;
      if (!formData.maritalStatus) errors.maritalStatus = 'Please select marital status.';
      if (formData.nationalityType === 'Non-Malawian' && !formData.otherNationality.trim()) {
        errors.otherNationality = 'Please specify your nationality.';
      }
    } else if (step === 2) {
      if (!formData.physicalAddress.trim()) errors.physicalAddress = 'Physical address is required.';
      if (!formData.townCity.trim()) errors.townCity = 'Town/City is required.';
      if (!formData.mobileNumber.trim()) errors.mobileNumber = 'Mobile number is required.';
      if (!formData.district.trim()) errors.district = 'District is required.';
      if (!formData.country.trim()) errors.country = 'Country is required.';

      if (formData.employmentStatus === 'Employed') {
        if (!formData.employmentType) {
          errors.employmentType = 'Please select employment type.';
        }
        if (formData.employmentType === 'Civil Servant' && !formData.employmentNo.trim()) {
          errors.employmentNo = 'Employment Number is required for Civil Servants.';
        }
        const startDateError = validateDateDDMMYYYY(
          formData.employmentStartDate,
          'Employment Start Date',
          { allowEmpty: true }
        );
        if (startDateError) errors.employmentStartDate = startDateError;
      }
    } else if (step === 3) {
      if (!formData.nextOfKinFirstName.trim()) {
        errors.nextOfKinFirstName = 'Next of kin first name is required.';
      }
      if (!formData.nextOfKinSurname.trim()) {
        errors.nextOfKinSurname = 'Next of kin surname is required.';
      }
      if (!formData.nextOfKinRelationship) {
        errors.nextOfKinRelationship = 'Please select relationship.';
      }
      if (!formData.nextOfKinTelephone.trim()) {
        errors.nextOfKinTelephone = 'Telephone number is required.';
      }
    } else if (step === 4) {
      if (!formData.nationalIdFront) {
        errors.nationalIdFront = 'Please upload the front side of your National ID.';
      }
      if (!formData.nationalIdBack) {
        errors.nationalIdBack = 'Please upload the back side of your National ID.';
      }
      if (!formData.liveFacePhoto) {
        errors.liveFacePhoto = 'Please take or upload a live face photo.';
      }
      if (!formData.signatureDataUrl) {
        errors.signatureDataUrl = 'Please provide your signature.';
      }
      if (!formData.declarationAccepted) {
        errors.declarationAccepted = 'You must agree to the declaration before submitting.';
      }
    }

    setStepErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNextStep = () => {
    if (!validateStep(currentStep)) return;
    setStepErrors({});
    const nextStep = Math.min(4, currentStep + 1);
    setMaxCompletedStep((prev) => Math.max(prev, currentStep));
    setMaxStepReached((prev) => Math.max(prev, nextStep));
    setCurrentStep(nextStep);
    scrollToFormTop();
  };

  const handlePrevStep = () => {
    setStepErrors({});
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

  const handleSubmitApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setSubmitError(null);
    if (!validateStep(4)) return;

    // Exclude hidden employment and Beneficiary List field values when submitting
    const beneficiaryFields =
      formData.accountType === 'individual' || formData.accountType === 'youth'
        ? {}
        : { beneficiaries: INITIAL_FORM_STATE.beneficiaries };

    const sanitizedPayload: MembershipFormState =
      formData.employmentStatus === 'Employed'
        ? {
            ...formData,
            ...beneficiaryFields,
            employmentNo:
              formData.employmentType === 'Civil Servant' ? formData.employmentNo : '',
            sourceOfFunds: '',
            typeOfBusiness: '',
            netMonthlyIncome: '',
          }
        : {
            ...formData,
            ...beneficiaryFields,
            designation: '',
            employerName: '',
            employerAddress: '',
            employerTel: '',
            employerBusiness: '',
            employmentNo: '',
            employmentStartDate: '',
            grossSalary: '',
          };

    setFormData(sanitizedPayload);
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/membership-application', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          submissionToken: submissionTokenRef.current,
          application: sanitizedPayload,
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
            : 'We could not save your membership application. Please review your details and try again.'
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
      setMaxCompletedStep(4);
      setMaxStepReached(5);
      setIsSubmitted(true);
      submissionTokenRef.current = `mem-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      scrollToFormTop();
    } catch {
      setSubmitError(
        'Network error while saving your membership application. Your details have been kept—please try again.'
      );
      scrollToFormTop();
    } finally {
      setIsSubmitting(false);
    }
  };

  // Beneficiary List Management
  const handleAddBeneficiary = () => {
    setFormData((prev) => ({
      ...prev,
      beneficiaries: [
        ...prev.beneficiaries,
        {
          id: `ben-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          firstName: '',
          surname: '',
          relationship: '',
          allocation: '',
        },
      ],
    }));
  };

  const handleUpdateBeneficiary = (
    id: string,
    field: keyof Omit<BeneficiaryRow, 'id'>,
    value: string
  ) => {
    setFormData((prev) => ({
      ...prev,
      beneficiaries: prev.beneficiaries.map((row) =>
        row.id === id ? { ...row, [field]: value } : row
      ),
    }));
  };

  const handleRemoveBeneficiary = (id: string) => {
    setFormData((prev) => {
      if (prev.beneficiaries.length <= 1) {
        return {
          ...prev,
          beneficiaries: [
            {
              id: prev.beneficiaries[0].id,
              firstName: '',
              surname: '',
              relationship: '',
              allocation: '',
            },
          ],
        };
      }
      return {
        ...prev,
        beneficiaries: prev.beneficiaries.filter((row) => row.id !== id),
      };
    });
  };

  // ID File Upload Handler
  const handleDocFileSelect = (side: 'nationalIdFront' | 'nationalIdBack', file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const previewUrl = typeof reader.result === 'string' ? reader.result : '';
      updateField(side, {
        name: file.name,
        previewUrl,
        type: file.type || 'image',
      });
    };
    reader.readAsDataURL(file);
  };

  // Live Camera Capture Handlers
  const openLiveCamera = async () => {
    setCameraError(null);
    setCapturedPreview(null);
    setIsCameraModalOpen(true);

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError('Live camera access is not supported in this browser. You may upload or capture a photo from your device instead.');
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      mediaStreamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch {
      setCameraError('Unable to access device camera. Please allow camera permissions or use the upload photo option below.');
    }
  };

  const handleCaptureFrame = () => {
    const video = videoRef.current;
    if (!video) return;
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = video.videoWidth || 640;
    tempCanvas.height = video.videoHeight || 480;
    const ctx = tempCanvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, tempCanvas.width, tempCanvas.height);
      setCapturedPreview(tempCanvas.toDataURL('image/jpeg', 0.9));
      stopCameraStream();
    }
  };

  const handleUseCapturedPhoto = () => {
    if (capturedPreview) {
      updateField('liveFacePhoto', capturedPreview);
    }
    stopCameraStream();
    setIsCameraModalOpen(false);
  };

  const handleCloseCameraModal = () => {
    stopCameraStream();
    setIsCameraModalOpen(false);
  };

  const handleFallbackPhotoUpload = (file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (dataUrl) {
        updateField('liveFacePhoto', dataUrl);
        stopCameraStream();
        setIsCameraModalOpen(false);
      }
    };
    reader.readAsDataURL(file);
  };

  // Signature Pad Drawing Handlers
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
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { x, y } = getCanvasCoordinates(e);
    ctx.strokeStyle = '#071B35';
    ctx.lineWidth = 2.6;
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
      updateField('signatureDataUrl', canvas.toDataURL('image/png'));
    }
  };

  const handleClearSignature = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
    updateField('signatureDataUrl', null);
  };

  const effectiveProgress = isSubmitted ? 5 : Math.max(currentStep, maxStepReached);

  return (
    <div
      className={`w-full min-h-screen text-[#071B35] font-sans antialiased relative overflow-hidden ${
        isSubmitted
          ? 'bg-gradient-to-b from-[#EAF3FD] via-[#E2F0FE] to-[#CBE5FC] pb-16'
          : 'bg-[#F5F9FD] pb-10'
      }`}
    >
      {/* 1. HERO BANNER (Shared across all phases) */}
      <section className="relative w-full overflow-hidden bg-[#EAF3FD] border-b border-slate-200/80 z-10">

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
            <span className="text-[#008CFF] font-semibold">Membership Application</span>
          </nav>

          {/* Hero Title & Subtitle */}
          <div className="max-w-lg space-y-2.5">
            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-black leading-[1.06] font-heading tracking-tight">
              <span className="block text-[#071B35]">Membership</span>
              <span className="block text-[#008CFF]">Application Form</span>
            </h1>
            <p className="text-xs sm:text-sm md:text-[15px] text-[#071B35] font-medium leading-relaxed">
              Apply to become a member of Polymed SACCO.
              <br />
              Complete the form below with your details.
            </p>
          </div>
        </div>
      </section>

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

      {/* 2. HORIZONTAL 4-STEP PROGRESS INDICATOR */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-3.5 relative z-10">
        <div className="relative">
          {/* Continuous 3-Segment Connecting Line Behind Step Circles */}
          <div
            aria-hidden="true"
            className="absolute top-5 sm:top-[22px] -translate-y-1/2 left-[12.5%] right-[12.5%] grid grid-cols-3 h-[3px] z-0 pointer-events-none"
          >
            {[0, 1, 2].map((segmentIdx) => {
              const isSegmentActive =
                segmentIdx === 0
                  ? effectiveProgress >= 1
                  : segmentIdx === 1
                  ? effectiveProgress >= 3
                  : effectiveProgress >= 4;

              return (
                <div
                  key={segmentIdx}
                  className="w-full h-full bg-[#DDE7F2] overflow-hidden"
                >
                  <div
                    className={`h-full bg-[#008CFF] transition-all duration-500 ease-out ${
                      isSegmentActive ? 'w-full' : 'w-0'
                    }`}
                  />
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-4 relative z-10">
            {STEPS.map((step) => {
              const isCompleted = isSubmitted || step.number <= maxCompletedStep;
              const isActive =
                isCompleted || (!isSubmitted && currentStep === step.number) || step.number <= maxStepReached;

              return (
                <div
                  key={step.number}
                  className="flex flex-col items-center text-center px-1"
                >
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
                      isActive ? 'text-[#071B35]' : 'text-slate-500'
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

      {/* 3. FORM STEP CONTENT OR CONFIRMATION PAGE */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {isSubmitted ? (
          /* SCREEN 5: CONFIRMATION SCREEN */
          <div className="bg-white rounded-3xl border border-[#CBE0F5] shadow-lg shadow-blue-900/5 px-6 sm:px-12 py-10 sm:py-14 text-center space-y-6">
            {/* Green Check Badge */}
            <div className="relative w-24 h-24 mx-auto flex items-center justify-center">
              <div className="w-20 h-20 rounded-full bg-[#D9F7DA] flex items-center justify-center">
                <div className="w-14 h-14 rounded-full bg-[#19C82B] text-white flex items-center justify-center shadow-sm">
                  <Check className="w-8 h-8 stroke-[3.2]" />
                </div>
              </div>
            </div>

            {/* Confirmation Heading */}
            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-[#071B35] font-heading tracking-tight">
                Membership Application Submitted Successfully
              </h2>
              <div className="w-28 h-1 bg-[#008CFF] mx-auto rounded-full mt-3" />
            </div>

            {/* Thank you & Review Message */}
            <p className="text-sm sm:text-[15.5px] font-medium text-[#071B35] leading-relaxed max-w-xl mx-auto">
              Thank you! Your membership application has been received by{' '}
              <strong className="font-extrabold text-[#071B35]">Polymed SACCO</strong>. We will
              review your application and contact you via your registered mobile number or email once
              a decision has been made.
            </p>

            {/* Light-Blue Reference Number & Date Submitted Panel */}
            <div className="bg-[#E3F1FD] border border-[#CBE0F5] rounded-2xl px-6 py-5 max-w-2xl mx-auto grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-[#B9DCF9] gap-4 sm:gap-0 text-left">
              <div className="flex items-center justify-center sm:justify-start gap-3.5 sm:pr-6">
                <div className="w-10 h-10 rounded-xl bg-white/80 border border-[#CBE0F5] flex items-center justify-center text-[#008CFF] shrink-0">
                  <FileText className="w-5 h-5 stroke-[2]" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#071B35]">Application Reference Number</p>
                  <p className="text-base sm:text-lg font-black text-[#007BFF] font-heading tracking-wide tabular-nums">
                    {referenceNo}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-center sm:justify-start gap-3.5 pt-3 sm:pt-0 sm:pl-6">
                <div className="w-10 h-10 rounded-xl bg-white/80 border border-[#CBE0F5] flex items-center justify-center text-[#008CFF] shrink-0">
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
          /* STEPS 1 TO 4 */
          <form
            onSubmit={handleSubmitApplication}
            noValidate
            className={currentStep === 1 ? 'space-y-3.5' : 'space-y-5'}
          >
            <div className="bg-white rounded-2xl border border-[#CBE0F5] shadow-md overflow-hidden">
              {/* Step Blue Banner Header */}
              <div
                className={`bg-gradient-to-r from-[#007BFF] to-[#008CFF] text-white px-5 sm:px-6 flex items-center gap-3 ${
                  currentStep === 1 ? 'py-2.5 sm:py-3' : 'py-3.5'
                }`}
              >
                {currentStep === 1 && <User className="w-5 h-5 stroke-[2.2] shrink-0" />}
                {currentStep === 2 && <Calendar className="w-5 h-5 stroke-[2.2] shrink-0" />}
                {currentStep === 3 && <Users className="w-5 h-5 stroke-[2.2] shrink-0" />}
                {currentStep === 4 && <FileText className="w-5 h-5 stroke-[2.2] shrink-0" />}
                <h2 className="text-base sm:text-lg font-extrabold font-heading tracking-tight">
                  {currentStep === 1 && 'Step 1: Personal Details'}
                  {currentStep === 2 && 'Step 2: Contact & Employment Details'}
                  {currentStep === 3 && 'Step 3: Membership & Next of Kin Details'}
                  {currentStep === 4 && 'Step 4: Documents & Declaration'}
                </h2>
              </div>

              {/* Global Validation / Submission Error Banner for current step */}
              {(Object.keys(stepErrors).length > 0 || submitError) && (
                <div
                  className={`mx-5 sm:mx-6 p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2.5 text-xs sm:text-sm text-rose-700 font-medium ${
                    currentStep === 1 ? 'mt-3' : 'mt-5'
                  }`}
                >
                  <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                  <span>{submitError || Object.values(stepErrors)[0]}</span>
                </div>
              )}

              {/* ==================== STEP 1: PERSONAL DETAILS ==================== */}
              {currentStep === 1 && (
                <div className="px-4 pt-3 pb-2 sm:px-5 sm:pt-3.5 sm:pb-2.5 space-y-1">
                  {/* Row 1: Title (Pale Sky Blue) */}
                  <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-1.5 md:gap-4 px-3.5 py-1.5 rounded-lg bg-[#E3F0FC]">
                    <label
                      htmlFor="step1-title"
                      className="md:col-span-3 text-xs sm:text-sm font-bold text-[#071B35]"
                    >
                      Title <span className="text-red-500">*</span>
                    </label>
                    <div className="md:col-span-9">
                      <select
                        id="step1-title"
                        value={formData.title}
                        onChange={(e) => updateField('title', e.target.value)}
                        className={`w-full px-3 py-1.5 rounded-lg border text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#008CFF]/25 ${
                          stepErrors.title ? 'border-rose-400' : 'border-[#8FC0EB] focus:border-[#008CFF]'
                        }`}
                      >
                        <option value="">Select Title</option>
                        <option value="Mr">Mr</option>
                        <option value="Mrs">Mrs</option>
                        <option value="Ms">Ms</option>
                        <option value="Miss">Miss</option>
                        <option value="Dr">Dr</option>
                        <option value="Prof">Prof</option>
                        <option value="Rev">Rev</option>
                      </select>
                    </div>
                  </div>

                  {/* Row 2: First Name (White) */}
                  <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-1.5 md:gap-4 px-3.5 py-1.5 rounded-lg bg-white">
                    <label
                      htmlFor="step1-firstNames"
                      className="md:col-span-3 text-xs sm:text-sm font-bold text-[#071B35]"
                    >
                      First Name <span className="text-red-500">*</span>
                    </label>
                    <div className="md:col-span-9">
                      <input
                        id="step1-firstNames"
                        type="text"
                        value={formData.firstNames}
                        onChange={(e) => updateField('firstNames', e.target.value)}
                        placeholder="Enter First Name"
                        className={`w-full px-3 py-1.5 rounded-lg border text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#008CFF]/25 ${
                          stepErrors.firstNames
                            ? 'border-rose-400'
                            : 'border-[#8FC0EB] focus:border-[#008CFF]'
                        }`}
                      />
                    </div>
                  </div>

                  {/* Row 3: Surname (Pale Sky Blue) */}
                  <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-1.5 md:gap-4 px-3.5 py-1.5 rounded-lg bg-[#E3F0FC]">
                    <label
                      htmlFor="step1-surname"
                      className="md:col-span-3 text-xs sm:text-sm font-bold text-[#071B35]"
                    >
                      Surname <span className="text-red-500">*</span>
                    </label>
                    <div className="md:col-span-9">
                      <input
                        id="step1-surname"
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

                  {/* Row 4: Gender (White) */}
                  <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-1.5 md:gap-4 px-3.5 py-1.5 rounded-lg bg-white">
                    <span className="md:col-span-3 text-xs sm:text-sm font-bold text-[#071B35]">
                      Gender <span className="text-red-500">*</span>
                    </span>
                    <div className="md:col-span-9 flex items-center gap-6 py-0.5">
                      {(['Male', 'Female'] as const).map((option) => (
                        <label
                          key={option}
                          className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#071B35] cursor-pointer"
                        >
                          <input
                            type="radio"
                            name="gender"
                            value={option}
                            checked={formData.gender === option}
                            onChange={(e) => updateField('gender', e.target.value)}
                            className="w-4 h-4 accent-[#008CFF] cursor-pointer"
                          />
                          <span>{option}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Row 5: Date of Birth (Pale Sky Blue) */}
                  <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-1.5 md:gap-4 px-3.5 py-1.5 rounded-lg bg-[#E3F0FC]">
                    <label
                      htmlFor="step1-dob"
                      className="md:col-span-3 text-xs sm:text-sm font-bold text-[#071B35]"
                    >
                      Date of Birth <span className="text-red-500">*</span>
                    </label>
                    <div className="md:col-span-9">
                      <MaskedDateInput
                        id="step1-dob"
                        value={formData.dateOfBirth}
                        onChange={(maskedValue) => updateField('dateOfBirth', maskedValue)}
                        hasError={Boolean(stepErrors.dateOfBirth)}
                      />
                    </div>
                  </div>

                  {/* Row 6: Marital Status (White) */}
                  <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-1.5 md:gap-4 px-3.5 py-1.5 rounded-lg bg-white">
                    <label
                      htmlFor="step1-maritalStatus"
                      className="md:col-span-3 text-xs sm:text-sm font-bold text-[#071B35]"
                    >
                      Marital Status <span className="text-red-500">*</span>
                    </label>
                    <div className="md:col-span-9">
                      <select
                        id="step1-maritalStatus"
                        value={formData.maritalStatus}
                        onChange={(e) => updateField('maritalStatus', e.target.value)}
                        className={`w-full px-3 py-1.5 rounded-lg border text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#008CFF]/25 ${
                          stepErrors.maritalStatus
                            ? 'border-rose-400'
                            : 'border-[#8FC0EB] focus:border-[#008CFF]'
                        }`}
                      >
                        <option value="">Select marital status</option>
                        <option value="Single">Single</option>
                        <option value="Married">Married</option>
                        <option value="Divorced">Divorced</option>
                        <option value="Widowed">Widowed</option>
                      </select>
                    </div>
                  </div>

                  {/* Row 7: Nationality (Pale Sky Blue) */}
                  <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-1.5 md:gap-4 px-3.5 py-1.5 rounded-lg bg-[#E3F0FC]">
                    <span className="md:col-span-3 text-xs sm:text-sm font-bold text-[#071B35]">
                      Nationality <span className="text-red-500">*</span>
                    </span>
                    <div className="md:col-span-9 flex items-center gap-6 py-0.5">
                      {(['Malawian', 'Non-Malawian'] as const).map((option) => (
                        <label
                          key={option}
                          className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#071B35] cursor-pointer"
                        >
                          <input
                            type="radio"
                            name="nationalityType"
                            value={option}
                            checked={formData.nationalityType === option}
                            onChange={() => {
                              updateField('nationalityType', option);
                              if (option === 'Malawian') {
                                updateField('otherNationality', '');
                              }
                            }}
                            className="w-4 h-4 accent-[#008CFF] cursor-pointer"
                          />
                          <span>{option}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Conditional Row: Please specify your nationality (shown directly underneath Nationality when Non-Malawian is selected) */}
                  {formData.nationalityType === 'Non-Malawian' && (
                    <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-1.5 md:gap-4 px-3.5 py-1.5 rounded-lg bg-white">
                      <label
                        htmlFor="step1-otherNationality"
                        className="md:col-span-3 text-xs sm:text-sm font-bold text-[#071B35]"
                      >
                        Please specify your nationality <span className="text-red-500">*</span>
                      </label>
                      <div className="md:col-span-9">
                        <input
                          id="step1-otherNationality"
                          type="text"
                          value={formData.otherNationality}
                          onChange={(e) => updateField('otherNationality', e.target.value)}
                          placeholder="Enter your nationality"
                          className={`w-full px-3 py-1.5 rounded-lg border text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#008CFF]/25 ${
                            stepErrors.otherNationality
                              ? 'border-rose-400'
                              : 'border-[#8FC0EB] focus:border-[#008CFF]'
                          }`}
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ==================== STEP 2: CONTACT & EMPLOYMENT DETAILS ==================== */}
              {currentStep === 2 && (
                <div className="p-4 sm:p-6 space-y-6">
                  {/* A. Contact Details */}
                  <div className="border border-[#CBE0F5] rounded-xl overflow-hidden">
                    <div className="bg-[#CCE5FA] px-4 py-2 text-sm sm:text-base font-extrabold text-[#071B35]">
                      A. Contact Details
                    </div>
                    <div className="p-3 sm:p-4 space-y-1.5">
                      {/* Row 1 */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 px-2.5 py-2 rounded-lg bg-white">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                          <label className="sm:w-36 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0">
                            Physical Address <span className="text-red-500">*</span>
                          </label>
                          <span className="hidden sm:inline font-bold text-slate-600">:</span>
                          <input
                            type="text"
                            value={formData.physicalAddress}
                            onChange={(e) => updateField('physicalAddress', e.target.value)}
                            placeholder="Enter physical address"
                            className={`flex-1 px-3 py-1.5 rounded-lg border text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#008CFF]/30 ${
                              stepErrors.physicalAddress
                                ? 'border-rose-400'
                                : 'border-slate-300 focus:border-[#008CFF]'
                            }`}
                          />
                        </div>
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                          <label className="sm:w-36 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0">
                            Town/City <span className="text-red-500">*</span>
                          </label>
                          <span className="hidden sm:inline font-bold text-slate-600">:</span>
                          <input
                            type="text"
                            value={formData.townCity}
                            onChange={(e) => updateField('townCity', e.target.value)}
                            placeholder="Enter town or city"
                            className={`flex-1 px-3 py-1.5 rounded-lg border text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#008CFF]/30 ${
                              stepErrors.townCity
                                ? 'border-rose-400'
                                : 'border-slate-300 focus:border-[#008CFF]'
                            }`}
                          />
                        </div>
                      </div>

                      {/* Row 2 */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 px-2.5 py-2 rounded-lg bg-[#F1F6FC]">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                          <label className="sm:w-36 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0">
                            Mobile Number <span className="text-red-500">*</span>
                          </label>
                          <span className="hidden sm:inline font-bold text-slate-600">:</span>
                          <input
                            type="tel"
                            value={formData.mobileNumber}
                            onChange={(e) => updateField('mobileNumber', e.target.value)}
                            placeholder="Enter mobile number"
                            className={`flex-1 px-3 py-1.5 rounded-lg border text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#008CFF]/30 ${
                              stepErrors.mobileNumber
                                ? 'border-rose-400'
                                : 'border-slate-300 focus:border-[#008CFF]'
                            }`}
                          />
                        </div>
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                          <label className="sm:w-36 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0">
                            Email Address
                          </label>
                          <span className="hidden sm:inline font-bold text-slate-600">:</span>
                          <input
                            type="email"
                            value={formData.emailAddress}
                            onChange={(e) => updateField('emailAddress', e.target.value)}
                            placeholder="Enter email address"
                            className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/30"
                          />
                        </div>
                      </div>

                      {/* Row 3 */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 px-2.5 py-2 rounded-lg bg-white">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                          <label className="sm:w-36 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0">
                            Village
                          </label>
                          <span className="hidden sm:inline font-bold text-slate-600">:</span>
                          <input
                            type="text"
                            value={formData.village}
                            onChange={(e) => updateField('village', e.target.value)}
                            placeholder="Enter village"
                            className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/30"
                          />
                        </div>
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                          <label className="sm:w-36 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0">
                            Traditional Authority
                          </label>
                          <span className="hidden sm:inline font-bold text-slate-600">:</span>
                          <input
                            type="text"
                            value={formData.traditionalAuthority}
                            onChange={(e) => updateField('traditionalAuthority', e.target.value)}
                            placeholder="Enter traditional authority"
                            className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/30"
                          />
                        </div>
                      </div>

                      {/* Row 4 */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 px-2.5 py-2 rounded-lg bg-[#F1F6FC]">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                          <label className="sm:w-36 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0">
                            District <span className="text-red-500">*</span>
                          </label>
                          <span className="hidden sm:inline font-bold text-slate-600">:</span>
                          <input
                            type="text"
                            value={formData.district}
                            onChange={(e) => updateField('district', e.target.value)}
                            placeholder="Enter district"
                            className={`flex-1 px-3 py-1.5 rounded-lg border text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#008CFF]/30 ${
                              stepErrors.district
                                ? 'border-rose-400'
                                : 'border-slate-300 focus:border-[#008CFF]'
                            }`}
                          />
                        </div>
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                          <label className="sm:w-36 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0">
                            Country <span className="text-red-500">*</span>
                          </label>
                          <span className="hidden sm:inline font-bold text-slate-600">:</span>
                          <input
                            type="text"
                            value={formData.country}
                            onChange={(e) => updateField('country', e.target.value)}
                            placeholder="Enter country"
                            className={`flex-1 px-3 py-1.5 rounded-lg border text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#008CFF]/30 ${
                              stepErrors.country
                                ? 'border-rose-400'
                                : 'border-slate-300 focus:border-[#008CFF]'
                            }`}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* B. Employment Details */}
                  <div className="border border-[#CBE0F5] rounded-xl overflow-hidden">
                    <div className="bg-[#CCE5FA] px-4 py-2 text-sm sm:text-base font-extrabold text-[#071B35]">
                      B. Employment Details
                    </div>
                    <div className="p-3 sm:p-4 space-y-1.5">
                      {/* Row 1: Employment Status (White) */}
                      <div className="px-2.5 py-2 rounded-lg bg-white flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                        <span className="sm:w-44 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0">
                          Employment Status <span className="text-red-500">*</span>
                        </span>
                        <span className="hidden sm:inline font-bold text-slate-600">:</span>
                        <div className="flex flex-wrap items-center gap-5 sm:gap-7">
                          {(['Employed', 'Self-Employed', 'Not Employed'] as const).map((status) => (
                            <label
                              key={status}
                              className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#071B35] cursor-pointer"
                            >
                              <input
                                type="radio"
                                name="employmentStatus"
                                value={status}
                                checked={formData.employmentStatus === status}
                                onChange={() => {
                                  updateField('employmentStatus', status);
                                  setStepErrors((prev) => {
                                    const next = { ...prev };
                                    delete next.employmentType;
                                    delete next.employmentNo;
                                    delete next.employmentStartDate;
                                    return next;
                                  });
                                }}
                                className="w-4 h-4 accent-[#008CFF] cursor-pointer"
                              />
                              <span>{status}</span>
                            </label>
                          ))}
                        </div>
                      </div>

                      {formData.employmentStatus === 'Employed' ? (
                        <>
                          {/* Row 2: Employment Type & Conditional Civil Servant Employment Number (Pale Blue) */}
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 px-2.5 py-2 rounded-lg bg-[#F1F6FC]">
                            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                              <span className="sm:w-44 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0">
                                Employment Type <span className="text-red-500">*</span>
                              </span>
                              <span className="hidden sm:inline font-bold text-slate-600">:</span>
                              <div className="flex flex-wrap items-center gap-5 py-0.5">
                                {(['Private Sector', 'Civil Servant'] as const).map((empType) => (
                                  <label
                                    key={empType}
                                    className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#071B35] cursor-pointer"
                                  >
                                    <input
                                      type="radio"
                                      name="employmentType"
                                      value={empType}
                                      checked={formData.employmentType === empType}
                                      onChange={() => {
                                        updateField('employmentType', empType);
                                        if (empType === 'Private Sector') {
                                          setStepErrors((prev) => {
                                            const next = { ...prev };
                                            delete next.employmentNo;
                                            return next;
                                          });
                                        }
                                      }}
                                      className="w-4 h-4 accent-[#008CFF] cursor-pointer"
                                    />
                                    <span>{empType}</span>
                                  </label>
                                ))}
                              </div>
                            </div>

                            {formData.employmentType === 'Civil Servant' && (
                              <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                                <label
                                  htmlFor="step2-employmentNo"
                                  className="sm:w-48 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                                >
                                  Employment Number <span className="text-red-500">*</span>
                                </label>
                                <span className="hidden sm:inline font-bold text-slate-600">:</span>
                                <input
                                  id="step2-employmentNo"
                                  type="text"
                                  value={formData.employmentNo}
                                  onChange={(e) => updateField('employmentNo', e.target.value)}
                                  placeholder="Enter employment number"
                                  className={`flex-1 px-3 py-1.5 rounded-lg border text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#008CFF]/25 ${
                                    stepErrors.employmentNo
                                      ? 'border-rose-400'
                                      : 'border-[#8FC0EB] focus:border-[#008CFF]'
                                  }`}
                                />
                              </div>
                            )}
                          </div>

                          {/* Row 3: Designation / Job Title & Employer's Name (White) */}
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 px-2.5 py-2 rounded-lg bg-white">
                            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                              <label
                                htmlFor="step2-designation"
                                className="sm:w-44 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                              >
                                Designation / Job Title
                              </label>
                              <span className="hidden sm:inline font-bold text-slate-600">:</span>
                              <input
                                id="step2-designation"
                                type="text"
                                value={formData.designation}
                                onChange={(e) => updateField('designation', e.target.value)}
                                placeholder="Enter designation or job title"
                                className="flex-1 px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/25"
                              />
                            </div>
                            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                              <label
                                htmlFor="step2-employerName"
                                className="sm:w-48 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                              >
                                Company / Organisation Name
                              </label>
                              <span className="hidden sm:inline font-bold text-slate-600">:</span>
                              <input
                                id="step2-employerName"
                                type="text"
                                value={formData.employerName}
                                onChange={(e) => updateField('employerName', e.target.value)}
                                placeholder="Enter company or organisation name"
                                className="flex-1 px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/25"
                              />
                            </div>
                          </div>

                          {/* Row 4: Employer's Address & Employer's Telephone Number (Pale Blue) */}
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 px-2.5 py-2 rounded-lg bg-[#F1F6FC]">
                            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                              <label
                                htmlFor="step2-employerAddress"
                                className="sm:w-44 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                              >
                                Employer&apos;s Address
                              </label>
                              <span className="hidden sm:inline font-bold text-slate-600">:</span>
                              <input
                                id="step2-employerAddress"
                                type="text"
                                value={formData.employerAddress}
                                onChange={(e) => updateField('employerAddress', e.target.value)}
                                placeholder="Enter employer's address"
                                className="flex-1 px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/25"
                              />
                            </div>
                            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                              <label
                                htmlFor="step2-employerTel"
                                className="sm:w-48 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                              >
                                Employer&apos;s Telephone Number
                              </label>
                              <span className="hidden sm:inline font-bold text-slate-600">:</span>
                              <input
                                id="step2-employerTel"
                                type="tel"
                                value={formData.employerTel}
                                onChange={(e) => updateField('employerTel', e.target.value)}
                                placeholder="Enter telephone number"
                                className="flex-1 px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/25"
                              />
                            </div>
                          </div>

                          {/* Row 5: Industry / Sector of Employer & Employment Start Date (White) */}
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 px-2.5 py-2 rounded-lg bg-white">
                            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                              <label
                                htmlFor="step2-employerBusiness"
                                className="sm:w-44 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                              >
                                Industry / Sector of Employer
                              </label>
                              <span className="hidden sm:inline font-bold text-slate-600">:</span>
                              <input
                                id="step2-employerBusiness"
                                type="text"
                                value={formData.employerBusiness}
                                onChange={(e) => updateField('employerBusiness', e.target.value)}
                                placeholder="Enter industry or sector"
                                className="flex-1 px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/25"
                              />
                            </div>
                            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                              <label
                                htmlFor="step2-employmentStartDate"
                                className="sm:w-48 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                              >
                                Employment Start Date
                              </label>
                              <span className="hidden sm:inline font-bold text-slate-600">:</span>
                              <MaskedDateInput
                                id="step2-employmentStartDate"
                                value={formData.employmentStartDate}
                                onChange={(maskedValue) =>
                                  updateField('employmentStartDate', maskedValue)
                                }
                                hasError={Boolean(stepErrors.employmentStartDate)}
                              />
                            </div>
                          </div>

                          {/* Row 6: Currency & Gross Salary (Pale Blue) */}
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 px-2.5 py-2 rounded-lg bg-[#F1F6FC]">
                            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                              <label
                                htmlFor="step2-currency"
                                className="sm:w-44 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                              >
                                Currency
                              </label>
                              <span className="hidden sm:inline font-bold text-slate-600">:</span>
                              <select
                                id="step2-currency"
                                value={formData.currency}
                                onChange={(e) => updateField('currency', e.target.value)}
                                className="flex-1 px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/25"
                              >
                                <option value="MWK">MWK</option>
                                <option value="USD">USD</option>
                                <option value="ZAR">ZAR</option>
                                <option value="GBP">GBP</option>
                                <option value="EUR">EUR</option>
                              </select>
                            </div>
                            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                              <label
                                htmlFor="step2-grossSalary"
                                className="sm:w-48 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                              >
                                Gross Salary
                              </label>
                              <span className="hidden sm:inline font-bold text-slate-600">:</span>
                              <input
                                id="step2-grossSalary"
                                type="number"
                                min="0"
                                value={formData.grossSalary}
                                onChange={(e) => updateField('grossSalary', e.target.value)}
                                placeholder="Enter gross salary"
                                className="flex-1 px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/25"
                              />
                            </div>
                          </div>
                        </>
                      ) : (
                        <>
                          {/* Shared layout for Self-Employed and Not Employed */}
                          {/* Row 2: Source of Funds / Income & Type of Business (Pale Blue) */}
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 px-2.5 py-2 rounded-lg bg-[#F1F6FC]">
                            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                              <label
                                htmlFor="step2-sourceOfFunds"
                                className="sm:w-44 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                              >
                                Source of Funds / Income
                              </label>
                              <span className="hidden sm:inline font-bold text-slate-600">:</span>
                              <input
                                id="step2-sourceOfFunds"
                                type="text"
                                value={formData.sourceOfFunds}
                                onChange={(e) => updateField('sourceOfFunds', e.target.value)}
                                placeholder="Enter source of funds / income"
                                className="flex-1 px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/25"
                              />
                            </div>
                            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                              <label
                                htmlFor="step2-typeOfBusiness"
                                className="sm:w-44 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                              >
                                Type of Business
                              </label>
                              <span className="hidden sm:inline font-bold text-slate-600">:</span>
                              <input
                                id="step2-typeOfBusiness"
                                type="text"
                                value={formData.typeOfBusiness}
                                onChange={(e) => updateField('typeOfBusiness', e.target.value)}
                                placeholder="Enter type of business"
                                className="flex-1 px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/25"
                              />
                            </div>
                          </div>

                          {/* Row 3: Net Monthly Income (White) */}
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 px-2.5 py-2 rounded-lg bg-white">
                            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                              <label
                                htmlFor="step2-netMonthlyIncome"
                                className="sm:w-44 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                              >
                                Net Monthly Income
                              </label>
                              <span className="hidden sm:inline font-bold text-slate-600">:</span>
                              <input
                                id="step2-netMonthlyIncome"
                                type="number"
                                min="0"
                                value={formData.netMonthlyIncome}
                                onChange={(e) => updateField('netMonthlyIncome', e.target.value)}
                                placeholder="Enter net monthly income"
                                className="flex-1 px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/25"
                              />
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* ==================== STEP 3: MEMBERSHIP & NEXT OF KIN DETAILS ==================== */}
              {currentStep === 3 && (
                <div className="p-4 sm:p-6 space-y-6">
                  {/* A. Type of Account */}
                  <div className="border border-[#CBE0F5] rounded-xl overflow-hidden">
                    <div className="bg-[#CCE5FA] px-4 py-2 text-sm sm:text-base font-extrabold text-[#071B35]">
                      A. Type of Account
                    </div>
                    <div className="p-4 space-y-3">
                      <p className="text-xs sm:text-sm font-semibold text-[#071B35]">
                        Select the type of account you wish to open:
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                        {[
                          { id: 'individual' as const, label: 'Individual Member', icon: User },
                          { id: 'youth' as const, label: 'Youth Account', icon: Users },
                          { id: 'group' as const, label: 'Group Account', icon: Users },
                          {
                            id: 'sme' as const,
                            label: 'Small & Medium Enterprise (SME)',
                            icon: Store,
                          },
                        ].map((acc) => {
                          const Icon = acc.icon;
                          const isSelected = formData.accountType === acc.id;
                          return (
                            <button
                              key={acc.id}
                              type="button"
                              onClick={() => updateField('accountType', acc.id)}
                              className={`relative p-4 rounded-xl border text-center flex flex-col items-center justify-center gap-2 transition-all cursor-pointer min-h-[104px] ${
                                isSelected
                                  ? 'border-[#008CFF] ring-2 ring-[#008CFF]/20 bg-[#F4FAFF]'
                                  : 'border-slate-300 bg-white hover:border-[#008CFF]/60'
                              }`}
                            >
                              {/* Top-right Radio Circle */}
                              <span
                                className={`absolute top-2.5 right-2.5 w-4 h-4 rounded-full border flex items-center justify-center ${
                                  isSelected
                                    ? 'border-[#008CFF] bg-white'
                                    : 'border-slate-400 bg-white'
                                }`}
                              >
                                {isSelected && (
                                  <span className="w-2.5 h-2.5 rounded-full bg-[#008CFF]" />
                                )}
                              </span>

                              <Icon className="w-8 h-8 text-[#0099EE] stroke-[1.8]" />
                              <span className="text-xs sm:text-[13px] font-extrabold text-[#071B35] leading-snug">
                                {acc.label}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* B. Next of Kin Details (Displayed for all four account types) */}
                  <div className="border border-[#CBE0F5] rounded-xl overflow-hidden">
                    <div className="bg-[#CCE5FA] px-4 py-2 text-sm sm:text-base font-extrabold text-[#071B35]">
                      B. Next of Kin Details (At least one)
                    </div>
                    <div className="p-3 sm:p-4 space-y-1.5">
                      {/* Row 1 */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 px-2.5 py-2 rounded-lg bg-white">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                          <label className="sm:w-36 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0">
                            First Name <span className="text-red-500">*</span>
                          </label>
                          <span className="hidden sm:inline font-bold text-slate-600">:</span>
                          <input
                            type="text"
                            value={formData.nextOfKinFirstName}
                            onChange={(e) => updateField('nextOfKinFirstName', e.target.value)}
                            placeholder="Enter first name"
                            className={`flex-1 px-3 py-1.5 rounded-lg border text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#008CFF]/30 ${
                              stepErrors.nextOfKinFirstName
                                ? 'border-rose-400'
                                : 'border-slate-300 focus:border-[#008CFF]'
                            }`}
                          />
                        </div>
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                          <label className="sm:w-36 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0">
                            Surname <span className="text-red-500">*</span>
                          </label>
                          <span className="hidden sm:inline font-bold text-slate-600">:</span>
                          <input
                            type="text"
                            value={formData.nextOfKinSurname}
                            onChange={(e) => updateField('nextOfKinSurname', e.target.value)}
                            placeholder="Enter surname"
                            className={`flex-1 px-3 py-1.5 rounded-lg border text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#008CFF]/30 ${
                              stepErrors.nextOfKinSurname
                                ? 'border-rose-400'
                                : 'border-slate-300 focus:border-[#008CFF]'
                            }`}
                          />
                        </div>
                      </div>

                      {/* Row 2 */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 px-2.5 py-2 rounded-lg bg-[#F1F6FC]">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                          <label className="sm:w-36 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0">
                            Occupation
                          </label>
                          <span className="hidden sm:inline font-bold text-slate-600">:</span>
                          <input
                            type="text"
                            value={formData.nextOfKinOccupation}
                            onChange={(e) => updateField('nextOfKinOccupation', e.target.value)}
                            placeholder="Enter occupation"
                            className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/30"
                          />
                        </div>
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                          <label className="sm:w-36 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0">
                            Relationship <span className="text-red-500">*</span>
                          </label>
                          <span className="hidden sm:inline font-bold text-slate-600">:</span>
                          <select
                            value={formData.nextOfKinRelationship}
                            onChange={(e) => updateField('nextOfKinRelationship', e.target.value)}
                            className={`flex-1 px-3 py-1.5 rounded-lg border text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#008CFF]/30 ${
                              stepErrors.nextOfKinRelationship
                                ? 'border-rose-400'
                                : 'border-slate-300 focus:border-[#008CFF]'
                            }`}
                          >
                            <option value="">Select relationship</option>
                            {RELATIONSHIP_OPTIONS.map((rel) => (
                              <option key={rel} value={rel}>
                                {rel}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Row 3 */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 px-2.5 py-2 rounded-lg bg-white">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                          <label className="sm:w-36 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0">
                            Telephone Number <span className="text-red-500">*</span>
                          </label>
                          <span className="hidden sm:inline font-bold text-slate-600">:</span>
                          <input
                            type="tel"
                            value={formData.nextOfKinTelephone}
                            onChange={(e) => updateField('nextOfKinTelephone', e.target.value)}
                            placeholder="Enter telephone number"
                            className={`flex-1 px-3 py-1.5 rounded-lg border text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#008CFF]/30 ${
                              stepErrors.nextOfKinTelephone
                                ? 'border-rose-400'
                                : 'border-slate-300 focus:border-[#008CFF]'
                            }`}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Beneficiary List (Only for Individual Member and Youth Account) */}
                  {(formData.accountType === 'individual' || formData.accountType === 'youth') && (
                    <div className="border border-[#CBE0F5] rounded-xl overflow-hidden bg-white">
                      <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#F8FBFF]">
                        <div className="flex items-start gap-3">
                          <Info className="w-7 h-7 text-[#008CFF] shrink-0 stroke-[1.8]" />
                          <div>
                            <h3 className="text-sm sm:text-base font-extrabold text-[#071B35]">
                              Beneficiary List
                            </h3>
                            <p className="text-xs text-slate-600">
                              If you have more than one beneficiary, add them below.
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={handleAddBeneficiary}
                          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg border border-[#008CFF] text-[#007BFF] hover:bg-blue-50 text-xs sm:text-sm font-bold transition-colors cursor-pointer shrink-0"
                        >
                          <PlusCircle className="w-4 h-4" />
                          <span>Add Another Beneficiary</span>
                        </button>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse min-w-[640px]">
                          <thead>
                            <tr className="bg-[#007BFF] text-white text-xs sm:text-sm font-bold">
                              <th className="py-2.5 px-3 text-center w-12">#</th>
                              <th className="py-2.5 px-3">First Name</th>
                              <th className="py-2.5 px-3">Surname</th>
                              <th className="py-2.5 px-3">Relationship</th>
                              <th className="py-2.5 px-3">Allocation (%)</th>
                              <th className="py-2.5 px-3 w-14 text-center" />
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200">
                            {formData.beneficiaries.map((row, idx) => (
                              <tr key={row.id} className="bg-white">
                                <td className="py-2.5 px-3 text-center font-bold text-sm text-[#071B35] tabular-nums">
                                  {idx + 1}
                                </td>
                                <td className="py-2.5 px-2">
                                  <input
                                    type="text"
                                    value={row.firstName}
                                    onChange={(e) =>
                                      handleUpdateBeneficiary(row.id, 'firstName', e.target.value)
                                    }
                                    placeholder="Enter first name"
                                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs sm:text-sm focus:outline-none focus:border-[#008CFF]"
                                  />
                                </td>
                                <td className="py-2.5 px-2">
                                  <input
                                    type="text"
                                    value={row.surname}
                                    onChange={(e) =>
                                      handleUpdateBeneficiary(row.id, 'surname', e.target.value)
                                    }
                                    placeholder="Enter surname"
                                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs sm:text-sm focus:outline-none focus:border-[#008CFF]"
                                  />
                                </td>
                                <td className="py-2.5 px-2">
                                  <select
                                    value={row.relationship}
                                    onChange={(e) =>
                                      handleUpdateBeneficiary(
                                        row.id,
                                        'relationship',
                                        e.target.value
                                      )
                                    }
                                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF]"
                                  >
                                    <option value="">Select relationship</option>
                                    {RELATIONSHIP_OPTIONS.map((rel) => (
                                      <option key={rel} value={rel}>
                                        {rel}
                                      </option>
                                    ))}
                                  </select>
                                </td>
                                <td className="py-2.5 px-2">
                                  <div className="flex items-center">
                                    <input
                                      type="number"
                                      min="0"
                                      max="100"
                                      value={row.allocation}
                                      onChange={(e) =>
                                        handleUpdateBeneficiary(
                                          row.id,
                                          'allocation',
                                          e.target.value
                                        )
                                      }
                                      placeholder="Enter percentage"
                                      className="w-full px-3 py-1.5 rounded-l-lg border border-slate-300 text-xs sm:text-sm focus:outline-none focus:border-[#008CFF]"
                                    />
                                    <span className="px-2.5 py-1.5 rounded-r-lg border border-l-0 border-slate-300 bg-[#F1F6FC] text-xs sm:text-sm font-bold text-[#071B35]">
                                      %
                                    </span>
                                  </div>
                                </td>
                                <td className="py-2.5 px-2 text-center">
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveBeneficiary(row.id)}
                                    aria-label={`Remove beneficiary ${idx + 1}`}
                                    className="w-8 h-8 rounded-lg border border-rose-300 text-rose-500 hover:bg-rose-50 inline-flex items-center justify-center transition-colors cursor-pointer"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ==================== STEP 4: DOCUMENTS & DECLARATION ==================== */}
              {currentStep === 4 && (
                <div className="p-4 sm:p-6 space-y-6">
                  {/* A. Required Documents */}
                  <div className="border border-[#CBE0F5] rounded-xl overflow-hidden">
                    <div className="bg-[#CCE5FA] px-4 py-2 text-sm sm:text-base font-extrabold text-[#071B35]">
                      A. Required Documents
                    </div>
                    <div className="p-4 space-y-4">
                      <p className="text-xs sm:text-sm font-medium text-[#071B35]">
                        Upload the following documents to support your application.
                      </p>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {/* National ID (Front) */}
                        <div className="rounded-xl border border-slate-300 p-4 flex flex-col items-center text-center space-y-3 bg-white">
                          <IdCard className="w-9 h-9 text-[#008CFF] stroke-[1.8]" />
                          <h3 className="text-sm sm:text-[15px] font-extrabold text-[#071B35]">
                            National ID (Front)
                          </h3>

                          <input
                            ref={frontInputRef}
                            type="file"
                            accept="image/*,.pdf"
                            onChange={(e) => {
                              handleDocFileSelect(
                                'nationalIdFront',
                                e.target.files?.[0] || null
                              );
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
                            className={`w-full rounded-xl border-2 border-dashed p-4 cursor-pointer transition-colors flex flex-col items-center justify-center min-h-[112px] ${
                              dragFront
                                ? 'border-[#007BFF] bg-[#E8F4FF]'
                                : stepErrors.nationalIdFront
                                ? 'border-rose-400 bg-rose-50/40'
                                : 'border-[#66B2FF] bg-[#F4FAFF] hover:bg-[#EAF5FF]'
                            }`}
                          >
                            {formData.nationalIdFront ? (
                              <div className="space-y-1.5">
                                <CheckCircle2 className="w-7 h-7 text-emerald-600 mx-auto" />
                                <p className="text-xs font-bold text-[#071B35] break-all line-clamp-2">
                                  {formData.nationalIdFront.name}
                                </p>
                                <span className="inline-block text-[11px] font-semibold text-[#007BFF] underline">
                                  Click to replace file
                                </span>
                              </div>
                            ) : (
                              <>
                                <UploadCloud className="w-7 h-7 text-[#008CFF] mb-1.5 stroke-[1.8]" />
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
                        <div className="rounded-xl border border-slate-300 p-4 flex flex-col items-center text-center space-y-3 bg-white">
                          <CreditCard className="w-9 h-9 text-[#008CFF] stroke-[1.8]" />
                          <h3 className="text-sm sm:text-[15px] font-extrabold text-[#071B35]">
                            National ID (Back)
                          </h3>

                          <input
                            ref={backInputRef}
                            type="file"
                            accept="image/*,.pdf"
                            onChange={(e) => {
                              handleDocFileSelect(
                                'nationalIdBack',
                                e.target.files?.[0] || null
                              );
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
                            className={`w-full rounded-xl border-2 border-dashed p-4 cursor-pointer transition-colors flex flex-col items-center justify-center min-h-[112px] ${
                              dragBack
                                ? 'border-[#007BFF] bg-[#E8F4FF]'
                                : stepErrors.nationalIdBack
                                ? 'border-rose-400 bg-rose-50/40'
                                : 'border-[#66B2FF] bg-[#F4FAFF] hover:bg-[#EAF5FF]'
                            }`}
                          >
                            {formData.nationalIdBack ? (
                              <div className="space-y-1.5">
                                <CheckCircle2 className="w-7 h-7 text-emerald-600 mx-auto" />
                                <p className="text-xs font-bold text-[#071B35] break-all line-clamp-2">
                                  {formData.nationalIdBack.name}
                                </p>
                                <span className="inline-block text-[11px] font-semibold text-[#007BFF] underline">
                                  Click to replace file
                                </span>
                              </div>
                            ) : (
                              <>
                                <UploadCloud className="w-7 h-7 text-[#008CFF] mb-1.5 stroke-[1.8]" />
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

                        {/* Live Face Photo */}
                        <div className="rounded-xl border border-slate-300 p-4 flex flex-col items-center text-center space-y-3 bg-white">
                          <ScanFace className="w-9 h-9 text-[#008CFF] stroke-[1.8]" />
                          <h3 className="text-sm sm:text-[15px] font-extrabold text-[#071B35]">
                            Live Face Photo
                          </h3>

                          <button
                            type="button"
                            onClick={openLiveCamera}
                            className={`w-full rounded-xl border-2 border-dashed p-4 cursor-pointer transition-colors flex flex-col items-center justify-center min-h-[112px] ${
                              stepErrors.liveFacePhoto
                                ? 'border-rose-400 bg-rose-50/40'
                                : 'border-[#66B2FF] bg-[#F4FAFF] hover:bg-[#EAF5FF]'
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
                                <Camera className="w-7 h-7 text-[#008CFF] mb-1.5 stroke-[1.8]" />
                                <p className="text-xs font-semibold text-[#071B35] leading-snug">
                                  Take a live photo using your device camera
                                </p>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* B. Draw Signature */}
                  <div className="border border-[#CBE0F5] rounded-xl overflow-hidden">
                    <div className="bg-[#CCE5FA] px-4 py-2 text-sm sm:text-base font-extrabold text-[#071B35]">
                      B. Draw Signature
                    </div>
                    <div className="p-4 space-y-3">
                      <p className="text-xs sm:text-sm font-medium text-[#071B35]">
                        Provide your signature below using your mouse, touch, or stylus.
                      </p>

                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-center gap-4">
                        <canvas
                          ref={canvasRef}
                          width={560}
                          height={130}
                          onPointerDown={handlePointerDown}
                          onPointerMove={handlePointerMove}
                          onPointerUp={handlePointerUp}
                          onPointerLeave={handlePointerUp}
                          className={`w-full max-w-[560px] h-[130px] rounded-xl border-2 bg-white cursor-crosshair touch-none ${
                            stepErrors.signatureDataUrl ? 'border-rose-400' : 'border-[#3B9CFF]'
                          }`}
                        />

                        <button
                          type="button"
                          onClick={handleClearSignature}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#3B9CFF] text-[#071B35] hover:bg-blue-50 text-xs sm:text-sm font-bold transition-colors cursor-pointer shrink-0"
                        >
                          <RotateCcw className="w-4 h-4 text-[#007BFF]" />
                          <span>Clear</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* C. Declaration */}
                  <div className="border border-[#CBE0F5] rounded-xl overflow-hidden">
                    <div className="bg-[#CCE5FA] px-4 py-2 text-sm sm:text-base font-extrabold text-[#071B35]">
                      C. Declaration
                    </div>
                    <div className="p-4">
                      <label className="flex items-start gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.declarationAccepted}
                          onChange={(e) => updateField('declarationAccepted', e.target.checked)}
                          className="mt-1 w-4 h-4 rounded border-slate-300 accent-[#007BFF] cursor-pointer shrink-0"
                        />
                        <span className="text-xs sm:text-[13.5px] text-[#071B35] leading-relaxed font-medium">
                          I hereby declare that the information provided in this application is
                          true, complete, and correct to the best of my knowledge. I agree to abide
                          by the By-Laws of Polymed SACCO and authorize the SACCO to verify any of
                          the information provided.
                        </span>
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {/* Bottom Navigation Action Bar Inside Card */}
              <div
                className={
                  currentStep === 1
                    ? 'mx-4 sm:mx-5 border-t border-slate-200/80 pt-3 pb-3.5 flex items-center justify-between gap-4'
                    : 'px-4 sm:px-6 pb-5 pt-2 flex items-center justify-between gap-4'
                }
              >
                <button
                  type="button"
                  onClick={handlePrevStep}
                  className={`inline-flex items-center gap-1.5 px-5 rounded-lg text-xs sm:text-sm font-bold transition-colors bg-[#E5EFFB] hover:bg-[#d5e7fa] text-[#071B35] cursor-pointer ${
                    currentStep === 1 ? 'py-2' : 'py-2.5'
                  }`}
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>

                {currentStep < 4 ? (
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className={`inline-flex items-center gap-1.5 px-6 rounded-lg bg-[#007BFF] hover:bg-[#0069d9] text-white text-xs sm:text-sm font-bold shadow-sm transition-colors cursor-pointer ${
                      currentStep === 1 ? 'py-2' : 'py-2.5'
                    }`}
                  >
                    <span>
                      {currentStep === 1 && 'Next: Contact & Employment'}
                      {currentStep === 2 && 'Next: Membership & Next of Kin'}
                      {currentStep === 3 && 'Next: Documents & Declaration'}
                    </span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-lg text-white text-xs sm:text-sm font-bold shadow-sm transition-colors ${
                      isSubmitting
                        ? 'bg-[#007BFF]/70 cursor-not-allowed'
                        : 'bg-[#007BFF] hover:bg-[#0069d9] cursor-pointer'
                    }`}
                  >
                    <Send className="w-4 h-4" />
                    <span>{isSubmitting ? 'Submitting Application...' : 'Submit Application'}</span>
                  </button>
                )}
              </div>
            </div>

            {/* STEP 1 ONLY: Bottom Light-Blue "You will also be required to:" Info Box */}
            {currentStep === 1 && (
              <div className="bg-[#E3F1FD] border border-[#C6E2FA] rounded-2xl px-5 py-3.5 flex items-start gap-3.5">
                <Info className="w-7 h-7 text-[#007BFF] shrink-0 stroke-[1.8] mt-0.5" />
                <div className="space-y-1 text-left">
                  <h3 className="text-sm sm:text-base font-extrabold text-[#071B35]">
                    You will also be required to:
                  </h3>
                  <ul className="space-y-1 text-xs sm:text-[13.5px] text-[#071B35] font-medium">
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#008CFF] stroke-[2.8] shrink-0" />
                      <span>Upload your National ID (Front and Back).</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#008CFF] stroke-[2.8] shrink-0" />
                      <span>Take a live photo of your face (using your device camera).</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#008CFF] stroke-[2.8] shrink-0" />
                      <span>Provide your employment, contact, and next of kin details.</span>
                    </li>
                  </ul>
                </div>
              </div>
            )}
          </form>
        )}
      </section>

      {/* Live Face Camera Capture Modal */}
      {isCameraModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/65 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-200">
            <div className="bg-[#007BFF] text-white px-5 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Camera className="w-5 h-5" />
                <h3 className="text-base font-bold font-heading">Live Face Photo</h3>
              </div>
              <button
                type="button"
                onClick={handleCloseCameraModal}
                className="p-1 rounded-full hover:bg-white/20 cursor-pointer"
                aria-label="Close camera modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-center">
              {cameraError ? (
                <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-xs sm:text-sm text-amber-900">
                  {cameraError}
                </div>
              ) : capturedPreview ? (
                <img
                  src={capturedPreview}
                  alt="Captured preview"
                  className="w-full max-h-64 object-cover rounded-xl border border-slate-200"
                />
              ) : (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full max-h-64 object-cover rounded-xl bg-slate-900"
                />
              )}

              <input
                ref={cameraFallbackInputRef}
                type="file"
                accept="image/*"
                capture="user"
                onChange={(e) => {
                  handleFallbackPhotoUpload(e.target.files?.[0] || null);
                  e.target.value = '';
                }}
                className="hidden"
              />

              <div className="flex flex-wrap items-center justify-center gap-3">
                {!cameraError && !capturedPreview && (
                  <button
                    type="button"
                    onClick={handleCaptureFrame}
                    className="px-5 py-2.5 rounded-lg bg-[#007BFF] hover:bg-[#0069d9] text-white text-xs sm:text-sm font-bold cursor-pointer inline-flex items-center gap-2"
                  >
                    <Camera className="w-4 h-4" />
                    <span>Capture Photo</span>
                  </button>
                )}

                {capturedPreview && (
                  <>
                    <button
                      type="button"
                      onClick={openLiveCamera}
                      className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 text-xs sm:text-sm font-bold cursor-pointer"
                    >
                      Retake
                    </button>
                    <button
                      type="button"
                      onClick={handleUseCapturedPhoto}
                      className="px-5 py-2 rounded-lg bg-[#007BFF] hover:bg-[#0069d9] text-white text-xs sm:text-sm font-bold cursor-pointer"
                    >
                      Use Photo
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => cameraFallbackInputRef.current?.click()}
                  className="px-4 py-2 rounded-lg border border-[#008CFF] text-[#007BFF] hover:bg-blue-50 text-xs sm:text-sm font-bold cursor-pointer"
                >
                  Upload Photo Instead
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MembershipApplicationPage;
