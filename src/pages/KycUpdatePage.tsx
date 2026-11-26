import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  ChevronRight,
  ChevronLeft,
  User,
  Users,
  Briefcase,
  Home,
  FileText,
  UploadCloud,
  Camera,
  RotateCcw,
  Check,
  Info,
  ArrowLeft,
  AlertCircle,
  X,
  IdCard,
  CreditCard,
  ScanFace,
  CheckCircle2,
  MapPin,
  Calendar,
  Plus,
  Trash2,
} from 'lucide-react';

export interface KycUpdatePageProps {
  onNavigate?: (path: string) => void;
}

interface UploadedDocState {
  name: string;
  previewUrl: string;
  type: string;
  size: number;
}

type UtilityOption =
  | 'ESCOM'
  | 'Water Board'
  | 'City/Ground Rates'
  | 'MHC Invoice'
  | 'Other';

interface NextOfKinEntry {
  id: string;
  firstName: string;
  surname: string;
  occupation: string;
  relationship: string;
  telephone: string;
}

interface KycFormState {
  // Step 1: Personal Details
  title: string;
  firstName: string;
  surname: string;
  maritalStatus: '' | 'Single' | 'Married' | 'Widowed' | 'Divorced';
  nationalityType: 'Malawian' | 'Non-Malawian';
  otherNationality: string;

  // Step 2A: Next of Kin Details
  nextOfKinList: NextOfKinEntry[];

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

  // Step 3A: Contact Details
  physicalAddress: string;
  otherMobileNumber: string;
  postalAddress: string;
  emailAddress: string;
  townCity: string;
  village: string;
  primaryMobileNumber: string;
  traditionalAuthority: string;
  district: string;
  country: string;

  // Step 3B: Identification Details
  idType: string;
  idNumber: string;
  issueDate: string;
  expiryDate: string;
  issuingAuthority: string;

  // Step 3C: Proof of Residence: Utility Bill Submitted
  utilityBills: UtilityOption[];
  utilityOtherSpecify: string;
  utilityBillAccountNumber: string;

  // Step 3D: Required Documents
  idFrontDoc: UploadedDocState | null;
  idBackDoc: UploadedDocState | null;
  liveFacePhoto: string | null;

  // Step 4A: Residential Details
  residenceStatus: '' | 'Owner' | 'Tenant' | 'Family / Relative';
  residenceType:
    | ''
    | 'Permanent House'
    | 'Temporary House'
    | 'Apartment'
    | 'Hotel'
    | 'Hostel'
    | 'Company House';
  residenceHouseNo: string;

  // Step 4B: Sketch Map of Residence
  sketchMapDoc: UploadedDocState | null;

  // Step 4C & D: Declaration & Signature
  declarationAccepted: boolean;
  signatureDataUrl: string | null;
}

const INITIAL_KYC_STATE: KycFormState = {
  title: '',
  firstName: '',
  surname: '',
  maritalStatus: '',
  nationalityType: 'Malawian',
  otherNationality: '',

  nextOfKinList: [
    {
      id: 'nok-1',
      firstName: '',
      surname: '',
      occupation: '',
      relationship: '',
      telephone: '',
    },
  ],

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

  physicalAddress: '',
  otherMobileNumber: '',
  postalAddress: '',
  emailAddress: '',
  townCity: '',
  village: '',
  primaryMobileNumber: '',
  traditionalAuthority: '',
  district: '',
  country: '',

  idType: 'National ID',
  idNumber: '',
  issueDate: '',
  expiryDate: '',
  issuingAuthority: '',

  utilityBills: [],
  utilityOtherSpecify: '',
  utilityBillAccountNumber: '',

  idFrontDoc: null,
  idBackDoc: null,
  liveFacePhoto: null,

  residenceStatus: '',
  residenceType: '',
  residenceHouseNo: '',

  sketchMapDoc: null,
  declarationAccepted: false,
  signatureDataUrl: null,
};

const STEPS = [
  { number: 1, label: 'Personal Details' },
  { number: 2, label: 'Next of Kin & Employment' },
  { number: 3, label: 'Contact & Identification' },
  { number: 4, label: 'Residential & Declaration' },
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

const UTILITY_OPTIONS: { id: UtilityOption; label: string }[] = [
  { id: 'ESCOM', label: 'ESCOM' },
  { id: 'Water Board', label: 'Water Board' },
  { id: 'City/Ground Rates', label: 'City/Ground Rates' },
  { id: 'MHC Invoice', label: 'MHC Invoice' },
  { id: 'Other', label: 'Other (Specify)' },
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

export const KycUpdatePage: React.FC<KycUpdatePageProps> = ({ onNavigate }) => {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [maxStepReached, setMaxStepReached] = useState<number>(1);
  const [maxCompletedStep, setMaxCompletedStep] = useState<number>(0);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [formData, setFormData] = useState<KycFormState>(INITIAL_KYC_STATE);
  const [stepErrors, setStepErrors] = useState<Record<string, string>>({});
  const [referenceNo, setReferenceNo] = useState<string>('');
  const [submittedDate, setSubmittedDate] = useState<string>('');

  // Drag & upload refs for Step 3 & Step 4
  const [dragFront, setDragFront] = useState(false);
  const [dragBack, setDragBack] = useState(false);
  const [dragSketch, setDragSketch] = useState(false);
  const frontInputRef = useRef<HTMLInputElement>(null);
  const backInputRef = useRef<HTMLInputElement>(null);
  const sketchInputRef = useRef<HTMLInputElement>(null);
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

  const updateField = <K extends keyof KycFormState>(field: K, value: KycFormState[K]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (stepErrors[field as string]) {
      setStepErrors((prev) => {
        const next = { ...prev };
        delete next[field as string];
        return next;
      });
    }
  };

  const toggleUtilityBill = (option: UtilityOption) => {
    setFormData((prev) => {
      const exists = prev.utilityBills.includes(option);
      const nextBills = exists
        ? prev.utilityBills.filter((item) => item !== option)
        : [...prev.utilityBills, option];
      return {
        ...prev,
        utilityBills: nextBills,
        utilityOtherSpecify:
          option === 'Other' && exists ? '' : prev.utilityOtherSpecify,
      };
    });
    if (stepErrors.utilityBills || stepErrors.utilityOtherSpecify) {
      setStepErrors((prev) => {
        const next = { ...prev };
        delete next.utilityBills;
        delete next.utilityOtherSpecify;
        return next;
      });
    }
  };

  const handleAddNextOfKin = () => {
    setFormData((prev) => ({
      ...prev,
      nextOfKinList: [
        ...prev.nextOfKinList,
        {
          id: `nok-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          firstName: '',
          surname: '',
          occupation: '',
          relationship: '',
          telephone: '',
        },
      ],
    }));
  };

  const handleUpdateNextOfKin = (
    id: string,
    field: keyof Omit<NextOfKinEntry, 'id'>,
    value: string
  ) => {
    setFormData((prev) => ({
      ...prev,
      nextOfKinList: prev.nextOfKinList.map((entry) =>
        entry.id === id ? { ...entry, [field]: value } : entry
      ),
    }));
    const errorKey = `nok-${id}-${field}`;
    if (stepErrors[errorKey]) {
      setStepErrors((prev) => {
        const next = { ...prev };
        delete next[errorKey];
        return next;
      });
    }
  };

  const handleRemoveNextOfKin = (id: string) => {
    setFormData((prev) => {
      if (prev.nextOfKinList.length <= 1) return prev;
      return {
        ...prev,
        nextOfKinList: prev.nextOfKinList.filter((entry) => entry.id !== id),
      };
    });
    setStepErrors((prev) => {
      const next = { ...prev };
      Object.keys(next).forEach((key) => {
        if (key.startsWith(`nok-${id}-`)) {
          delete next[key];
        }
      });
      return next;
    });
  };

  const scrollToFormTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const validateDateDDMMYYYY = (
    dateValue: string,
    fieldLabel: string,
    options?: { allowEmpty?: boolean; allowFuture?: boolean }
  ): string | null => {
    const trimmed = dateValue.trim();
    if (!trimmed) {
      return options?.allowEmpty ? null : `${fieldLabel} is required.`;
    }
    const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(trimmed);
    if (!match) {
      return `Please enter ${fieldLabel} in DD/MM/YYYY format (e.g. 12/12/2025).`;
    }
    const day = Number(match[1]);
    const month = Number(match[2]);
    const year = Number(match[3]);

    if (year < 1900 || year > 2150) {
      return `Please enter a valid year for ${fieldLabel}.`;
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

    if (!options?.allowFuture) {
      const today = new Date();
      today.setHours(23, 59, 59, 999);
      if (parsedDate > today) {
        return `${fieldLabel} cannot be in the future.`;
      }
    }

    return null;
  };

  const validateStep = (step: number): boolean => {
    const errors: Record<string, string> = {};

    if (step === 1) {
      if (!formData.title) errors.title = 'Please select a title.';
      if (!formData.firstName.trim()) errors.firstName = 'First name is required.';
      if (!formData.surname.trim()) errors.surname = 'Surname is required.';
      if (!formData.maritalStatus) errors.maritalStatus = 'Please select marital status.';
      if (formData.nationalityType === 'Non-Malawian' && !formData.otherNationality.trim()) {
        errors.otherNationality = 'Please specify your nationality.';
      }
    } else if (step === 2) {
      formData.nextOfKinList.forEach((entry, index) => {
        const labelPrefix =
          index === 0 ? 'Next of kin' : `Next of Kin ${index + 1}`;
        if (!entry.firstName.trim()) {
          errors[`nok-${entry.id}-firstName`] = `${labelPrefix} first name is required.`;
        }
        if (!entry.surname.trim()) {
          errors[`nok-${entry.id}-surname`] = `${labelPrefix} surname is required.`;
        }
        if (!entry.relationship) {
          errors[`nok-${entry.id}-relationship`] = `Please select relationship for ${labelPrefix.toLowerCase()}.`;
        }
        if (!entry.telephone.trim()) {
          errors[`nok-${entry.id}-telephone`] = `${labelPrefix} telephone number is required.`;
        }
      });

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
      if (!formData.physicalAddress.trim()) {
        errors.physicalAddress = 'Physical address is required.';
      }
      if (!formData.townCity.trim()) {
        errors.townCity = 'Town / City is required.';
      }
      if (!formData.primaryMobileNumber.trim()) {
        errors.primaryMobileNumber = 'Primary mobile number is required.';
      }
      if (!formData.idType) {
        errors.idType = 'Please select an ID type.';
      }
      if (!formData.idNumber.trim()) {
        errors.idNumber = 'ID number is required.';
      }

      const issueErr = validateDateDDMMYYYY(formData.issueDate, 'Issue Date');
      if (issueErr) errors.issueDate = issueErr;

      const expiryErr = validateDateDDMMYYYY(formData.expiryDate, 'Expiry Date', {
        allowFuture: true,
      });
      if (expiryErr) errors.expiryDate = expiryErr;

      if (!formData.issuingAuthority.trim()) {
        errors.issuingAuthority = 'Issuing authority is required.';
      }

      if (formData.utilityBills.length === 0) {
        errors.utilityBills = 'Please select at least one proof of residence utility bill.';
      } else if (
        formData.utilityBills.includes('Other') &&
        !formData.utilityOtherSpecify.trim()
      ) {
        errors.utilityOtherSpecify = 'Please specify the other proof of residence document.';
      }

      if (formData.idType) {
        if (!formData.idFrontDoc) {
          errors.idFrontDoc = `Please upload the front side of your ${formData.idType}.`;
        }
        if (!formData.idBackDoc) {
          errors.idBackDoc = `Please upload the back side of your ${formData.idType}.`;
        }
        if (!formData.liveFacePhoto) {
          errors.liveFacePhoto = 'Please take or upload a live face photo.';
        }
      }
    } else if (step === 4) {
      if (!formData.residenceStatus) {
        errors.residenceStatus = 'Please select your residence status.';
      }

      if (!formData.residenceType) {
        errors.residenceType = 'Please select your type of residence.';
      }

      if (!formData.residenceHouseNo.trim()) {
        errors.residenceHouseNo = 'Physical address / House No. is required.';
      }
      if (!formData.sketchMapDoc) {
        errors.sketchMapDoc = 'Please upload a sketch map of your residence.';
      }
      if (!formData.declarationAccepted) {
        errors.declarationAccepted = 'You must agree to the declaration before submitting.';
      }
      if (!formData.signatureDataUrl) {
        errors.signatureDataUrl = 'Please provide your signature.';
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

  const handleSubmitKyc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep(4)) return;

    const now = new Date();
    const year = now.getFullYear();
    const seq = String(Math.floor(1 + Math.random() * 9999)).padStart(4, '0');
    setReferenceNo(`PMS-KYC-${year}-${seq}`);
    setSubmittedDate(
      now.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    );
    setMaxCompletedStep(4);
    setMaxStepReached(5);
    setIsSubmitted(true);
    scrollToFormTop();
  };

  // Document File Handler
  const handleDocFileSelect = (
    field: 'idFrontDoc' | 'idBackDoc' | 'sketchMapDoc',
    file: File | null
  ) => {
    if (!file) return;
    const maxBytes = 10 * 1024 * 1024; // 10 MB
    if (field === 'sketchMapDoc' && file.size > maxBytes) {
      setStepErrors((prev) => ({
        ...prev,
        sketchMapDoc: 'Sketch map file size must not exceed 10 MB.',
      }));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      updateField(field, {
        name: file.name,
        previewUrl: typeof reader.result === 'string' ? reader.result : '',
        type: file.type,
        size: file.size,
      });
    };
    reader.readAsDataURL(file);
  };

  // Live Camera Capture
  const openLiveCamera = async () => {
    setCameraError(null);
    setCapturedPreview(null);
    setIsCameraModalOpen(true);

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setCameraError(
        'Camera access is unavailable on this browser. Please upload a photo from your device instead.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      mediaStreamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch {
      setCameraError(
        'Camera permission was denied or no camera was detected. You can upload a clear face photo instead.'
      );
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

  const idFrontLabel =
    formData.idType === 'National ID' || !formData.idType
      ? 'National ID (Front)'
      : `${formData.idType} (Front)`;
  const idBackLabel =
    formData.idType === 'National ID' || !formData.idType
      ? 'National ID (Back)'
      : `${formData.idType} (Back)`;

  return (
    <div
      className={`w-full min-h-screen text-[#071B35] font-sans antialiased relative overflow-hidden ${
        isSubmitted
          ? 'bg-gradient-to-b from-[#EAF3FD] via-[#E2F0FE] to-[#CBE5FC] pb-16'
          : 'bg-[#F5F9FD] pb-10'
      }`}
    >
      {/* 1. HERO BANNER (Consistent with Membership Application page) */}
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
            <span className="text-[#008CFF] font-semibold">Know Your Customer (KYC)</span>
          </nav>

          {/* Hero Title & Subtitle */}
          <div className="max-w-xl space-y-2.5">
            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-black leading-[1.06] font-heading tracking-tight">
              <span className="block text-[#071B35]">Know Your Customer</span>
              <span className="block text-[#008CFF]">(KYC) Update Form</span>
            </h1>
            <p className="text-xs sm:text-sm md:text-[15px] text-[#071B35] font-medium leading-relaxed">
              Update your personal, contact and identification details with Polymed SACCO.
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
                isCompleted ||
                (!isSubmitted && currentStep === step.number) ||
                step.number <= maxStepReached;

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

      {/* 3. FORM STEP CONTENT OR FINAL CONFIRMATION SCREEN */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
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

            {/* Confirmation Heading */}
            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-[#071B35] font-heading tracking-tight">
                KYC Update Submitted Successfully
              </h2>
              <div className="w-28 h-1 bg-[#008CFF] mx-auto rounded-full mt-3" />
            </div>

            {/* Thank you & Review Message */}
            <p className="text-sm sm:text-[15.5px] font-medium text-[#071B35] leading-relaxed max-w-xl mx-auto">
              Thank you! Your KYC update has been received by{' '}
              <strong className="font-extrabold text-[#071B35]">Polymed SACCO</strong>. We will
              review your information and contact you if any clarification is required.
            </p>

            {/* Light-Blue Reference Number & Date Submitted Panel */}
            <div className="bg-[#E3F1FD] border border-[#CBE0F5] rounded-2xl px-6 py-5 max-w-2xl mx-auto grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-[#B9DCF9] gap-4 sm:gap-0 text-left">
              <div className="flex items-center justify-center sm:justify-start gap-3.5 sm:pr-6">
                <div className="w-10 h-10 rounded-xl bg-white/80 border border-[#CBE0F5] flex items-center justify-center text-[#008CFF] shrink-0">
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
          <form onSubmit={handleSubmitKyc} noValidate className="space-y-4">
            <div className="bg-white rounded-2xl border border-[#CBE0F5] shadow-md overflow-hidden">
              {/* Bright Blue Step Banner Header */}
              <div className="bg-gradient-to-r from-[#007BFF] to-[#008CFF] text-white px-5 sm:px-6 py-3 flex items-center gap-3">
                {currentStep === 1 && <User className="w-5 h-5 stroke-[2.2] shrink-0" />}
                {currentStep === 2 && <Users className="w-5 h-5 stroke-[2.2] shrink-0" />}
                {currentStep === 3 && <Briefcase className="w-5 h-5 stroke-[2.2] shrink-0" />}
                {currentStep === 4 && <Home className="w-5 h-5 stroke-[2.2] shrink-0" />}
                <h2 className="text-base sm:text-lg font-extrabold font-heading tracking-tight">
                  {currentStep === 1 && 'Step 1: Personal Details'}
                  {currentStep === 2 && 'Step 2: Next of Kin & Employment'}
                  {currentStep === 3 && 'Step 3: Contact & Identification'}
                  {currentStep === 4 && 'Step 4: Residential & Declaration'}
                </h2>
              </div>

              {/* Step Validation Error Banner */}
              {Object.keys(stepErrors).length > 0 && (
                <div className="mx-4 sm:mx-6 mt-4 p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2.5 text-xs sm:text-sm text-rose-700 font-medium">
                  <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                  <span>{Object.values(stepErrors)[0]}</span>
                </div>
              )}

              {/* ==================== STEP 1: PERSONAL DETAILS ==================== */}
              {currentStep === 1 && (
                <div className="p-4 sm:p-5">
                  <div className="border border-[#CBE0F5] rounded-xl overflow-hidden">
                    <div className="bg-[#CCE5FA] px-4 py-2 text-sm sm:text-base font-extrabold text-[#071B35]">
                      A. Basic Personal Information
                    </div>
                    <div className="p-2.5 sm:p-3 space-y-1">
                      {/* Row 1: Title */}
                      <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-1.5 md:gap-3 px-3 py-1.5 rounded-lg bg-[#E3F0FC]">
                        <label
                          htmlFor="kyc-title"
                          className="md:col-span-3 text-xs sm:text-sm font-bold text-[#071B35] flex items-center justify-between"
                        >
                          <span>
                            Title <span className="text-red-500">*</span>
                          </span>
                          <span className="hidden md:inline font-bold text-slate-600">:</span>
                        </label>
                        <div className="md:col-span-9">
                          <select
                            id="kyc-title"
                            value={formData.title}
                            onChange={(e) => updateField('title', e.target.value)}
                            className={`w-full px-3 py-1.5 rounded-lg border text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#008CFF]/25 ${
                              stepErrors.title
                                ? 'border-rose-400'
                                : 'border-[#8FC0EB] focus:border-[#008CFF]'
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

                      {/* Row 2: First Name */}
                      <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-1.5 md:gap-3 px-3 py-1.5 rounded-lg bg-[#F5FAFF]">
                        <label
                          htmlFor="kyc-firstName"
                          className="md:col-span-3 text-xs sm:text-sm font-bold text-[#071B35] flex items-center justify-between"
                        >
                          <span>
                            First Name <span className="text-red-500">*</span>
                          </span>
                          <span className="hidden md:inline font-bold text-slate-600">:</span>
                        </label>
                        <div className="md:col-span-9">
                          <input
                            id="kyc-firstName"
                            type="text"
                            value={formData.firstName}
                            onChange={(e) => updateField('firstName', e.target.value)}
                            placeholder="Enter first name"
                            className={`w-full px-3 py-1.5 rounded-lg border text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#008CFF]/25 ${
                              stepErrors.firstName
                                ? 'border-rose-400'
                                : 'border-[#8FC0EB] focus:border-[#008CFF]'
                            }`}
                          />
                        </div>
                      </div>

                      {/* Row 3: Surname */}
                      <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-1.5 md:gap-3 px-3 py-1.5 rounded-lg bg-[#E3F0FC]">
                        <label
                          htmlFor="kyc-surname"
                          className="md:col-span-3 text-xs sm:text-sm font-bold text-[#071B35] flex items-center justify-between"
                        >
                          <span>
                            Surname <span className="text-red-500">*</span>
                          </span>
                          <span className="hidden md:inline font-bold text-slate-600">:</span>
                        </label>
                        <div className="md:col-span-9">
                          <input
                            id="kyc-surname"
                            type="text"
                            value={formData.surname}
                            onChange={(e) => updateField('surname', e.target.value)}
                            placeholder="Enter surname"
                            className={`w-full px-3 py-1.5 rounded-lg border text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#008CFF]/25 ${
                              stepErrors.surname
                                ? 'border-rose-400'
                                : 'border-[#8FC0EB] focus:border-[#008CFF]'
                            }`}
                          />
                        </div>
                      </div>

                      {/* Row 4: Marital Status (Radios: Single, Married, Widowed, Divorced) */}
                      <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-1.5 md:gap-3 px-3 py-1.5 rounded-lg bg-[#F5FAFF]">
                        <span className="md:col-span-3 text-xs sm:text-sm font-bold text-[#071B35] flex items-center justify-between">
                          <span>
                            Marital Status <span className="text-red-500">*</span>
                          </span>
                          <span className="hidden md:inline font-bold text-slate-600">:</span>
                        </span>
                        <div className="md:col-span-9 flex flex-wrap items-center gap-5 sm:gap-7 py-0.5">
                          {(['Single', 'Married', 'Widowed', 'Divorced'] as const).map(
                            (status) => (
                              <label
                                key={status}
                                className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#071B35] cursor-pointer"
                              >
                                <input
                                  type="radio"
                                  name="kycMaritalStatus"
                                  value={status}
                                  checked={formData.maritalStatus === status}
                                  onChange={() => updateField('maritalStatus', status)}
                                  className="w-4 h-4 accent-[#008CFF] cursor-pointer"
                                />
                                <span>{status}</span>
                              </label>
                            )
                          )}
                        </div>
                      </div>

                      {/* Row 5: Nationality */}
                      <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-1.5 md:gap-3 px-3 py-1.5 rounded-lg bg-[#E3F0FC]">
                        <span className="md:col-span-3 text-xs sm:text-sm font-bold text-[#071B35] flex items-center justify-between">
                          <span>
                            Nationality <span className="text-red-500">*</span>
                          </span>
                          <span className="hidden md:inline font-bold text-slate-600">:</span>
                        </span>
                        <div className="md:col-span-9 flex flex-wrap items-center gap-5 sm:gap-7 py-0.5">
                          <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#071B35] cursor-pointer">
                            <input
                              type="radio"
                              name="kycNationalityType"
                              value="Malawian"
                              checked={formData.nationalityType === 'Malawian'}
                              onChange={() => {
                                updateField('nationalityType', 'Malawian');
                                updateField('otherNationality', '');
                              }}
                              className="w-4 h-4 accent-[#008CFF] cursor-pointer"
                            />
                            <span>Malawian</span>
                          </label>
                          <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#071B35] cursor-pointer">
                            <input
                              type="radio"
                              name="kycNationalityType"
                              value="Non-Malawian"
                              checked={formData.nationalityType === 'Non-Malawian'}
                              onChange={() => updateField('nationalityType', 'Non-Malawian')}
                              className="w-4 h-4 accent-[#008CFF] cursor-pointer"
                            />
                            <span>Non-Malawian (State nationality)</span>
                          </label>
                        </div>
                      </div>

                      {/* Conditional Row 6: Specify Your Nationality */}
                      {formData.nationalityType === 'Non-Malawian' && (
                        <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-1.5 md:gap-3 px-3 py-1.5 rounded-lg bg-[#F5FAFF]">
                          <label
                            htmlFor="kyc-otherNationality"
                            className="md:col-span-3 text-xs sm:text-sm font-bold text-[#071B35] flex items-center justify-between"
                          >
                            <span>
                              Specify Your Nationality <span className="text-red-500">*</span>
                            </span>
                            <span className="hidden md:inline font-bold text-slate-600">:</span>
                          </label>
                          <div className="md:col-span-9">
                            <input
                              id="kyc-otherNationality"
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
                  </div>
                </div>
              )}

              {/* ==================== STEP 2: NEXT OF KIN & EMPLOYMENT ==================== */}
              {currentStep === 2 && (
                <div className="p-4 sm:p-5 space-y-5">
                  {/* A. Next of Kin Details */}
                  <div className="border border-[#CBE0F5] rounded-xl overflow-hidden">
                    <div className="bg-[#CCE5FA] px-4 py-2 text-sm sm:text-base font-extrabold text-[#071B35]">
                      A. Next of Kin Details
                    </div>
                    <div className="p-3 sm:p-3.5 space-y-3 bg-white">
                      {formData.nextOfKinList.map((entry, idx) => (
                        <div
                          key={entry.id}
                          className={
                            idx > 0
                              ? 'pt-3 border-t border-[#CBE0F5] space-y-1'
                              : 'space-y-1'
                          }
                        >
                          {idx > 0 && (
                            <div className="flex items-center justify-between px-1 pb-1">
                              <h3 className="text-xs sm:text-sm font-extrabold text-[#071B35]">
                                Next of Kin {idx + 1}
                              </h3>
                              <button
                                type="button"
                                onClick={() => handleRemoveNextOfKin(entry.id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-rose-300 bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Remove</span>
                              </button>
                            </div>
                          )}

                          {/* Row 1: First Name | Surname (Faded Blue) */}
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 px-2.5 py-1.5 rounded-lg bg-[#F5FAFF]">
                            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                              <label
                                htmlFor={`kyc-nok-${entry.id}-firstName`}
                                className="sm:w-36 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                              >
                                First Name <span className="text-red-500">*</span>
                              </label>
                              <span className="hidden sm:inline font-bold text-slate-600">:</span>
                              <input
                                id={`kyc-nok-${entry.id}-firstName`}
                                type="text"
                                value={entry.firstName}
                                onChange={(e) =>
                                  handleUpdateNextOfKin(entry.id, 'firstName', e.target.value)
                                }
                                placeholder="Enter first name"
                                className={`flex-1 w-full px-3 py-1.5 rounded-lg border text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#008CFF]/25 ${
                                  stepErrors[`nok-${entry.id}-firstName`]
                                    ? 'border-rose-400'
                                    : 'border-[#8FC0EB] focus:border-[#008CFF]'
                                }`}
                              />
                            </div>
                            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                              <label
                                htmlFor={`kyc-nok-${entry.id}-surname`}
                                className="sm:w-36 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                              >
                                Surname <span className="text-red-500">*</span>
                              </label>
                              <span className="hidden sm:inline font-bold text-slate-600">:</span>
                              <input
                                id={`kyc-nok-${entry.id}-surname`}
                                type="text"
                                value={entry.surname}
                                onChange={(e) =>
                                  handleUpdateNextOfKin(entry.id, 'surname', e.target.value)
                                }
                                placeholder="Enter surname"
                                className={`flex-1 w-full px-3 py-1.5 rounded-lg border text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#008CFF]/25 ${
                                  stepErrors[`nok-${entry.id}-surname`]
                                    ? 'border-rose-400'
                                    : 'border-[#8FC0EB] focus:border-[#008CFF]'
                                }`}
                              />
                            </div>
                          </div>

                          {/* Row 2: Occupation | Relationship (Light Blue) */}
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 px-2.5 py-1.5 rounded-lg bg-[#E3F0FC]">
                            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                              <label
                                htmlFor={`kyc-nok-${entry.id}-occupation`}
                                className="sm:w-36 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                              >
                                Occupation
                              </label>
                              <span className="hidden sm:inline font-bold text-slate-600">:</span>
                              <input
                                id={`kyc-nok-${entry.id}-occupation`}
                                type="text"
                                value={entry.occupation}
                                onChange={(e) =>
                                  handleUpdateNextOfKin(entry.id, 'occupation', e.target.value)
                                }
                                placeholder="Enter occupation"
                                className="flex-1 w-full px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/25"
                              />
                            </div>
                            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                              <label
                                htmlFor={`kyc-nok-${entry.id}-relationship`}
                                className="sm:w-36 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                              >
                                Relationship <span className="text-red-500">*</span>
                              </label>
                              <span className="hidden sm:inline font-bold text-slate-600">:</span>
                              <select
                                id={`kyc-nok-${entry.id}-relationship`}
                                value={entry.relationship}
                                onChange={(e) =>
                                  handleUpdateNextOfKin(entry.id, 'relationship', e.target.value)
                                }
                                className={`flex-1 w-full px-3 py-1.5 rounded-lg border text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#008CFF]/25 ${
                                  stepErrors[`nok-${entry.id}-relationship`]
                                    ? 'border-rose-400'
                                    : 'border-[#8FC0EB] focus:border-[#008CFF]'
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

                          {/* Row 3: Telephone Number (Full available width, Faded Blue) */}
                          <div className="px-2.5 py-1.5 rounded-lg bg-[#F5FAFF]">
                            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2 w-full">
                              <label
                                htmlFor={`kyc-nok-${entry.id}-telephone`}
                                className="sm:w-36 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                              >
                                Telephone Number <span className="text-red-500">*</span>
                              </label>
                              <span className="hidden sm:inline font-bold text-slate-600">:</span>
                              <input
                                id={`kyc-nok-${entry.id}-telephone`}
                                type="tel"
                                value={entry.telephone}
                                onChange={(e) =>
                                  handleUpdateNextOfKin(entry.id, 'telephone', e.target.value)
                                }
                                placeholder="Enter telephone number"
                                className={`flex-1 w-full px-3 py-1.5 rounded-lg border text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#008CFF]/25 ${
                                  stepErrors[`nok-${entry.id}-telephone`]
                                    ? 'border-rose-400'
                                    : 'border-[#8FC0EB] focus:border-[#008CFF]'
                                }`}
                              />
                            </div>
                          </div>
                        </div>
                      ))}

                      <div className="pt-1">
                        <button
                          type="button"
                          onClick={handleAddNextOfKin}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#008CFF] hover:bg-[#007BFF] text-white text-xs sm:text-sm font-bold shadow-sm transition-colors cursor-pointer"
                        >
                          <Plus className="w-4 h-4 stroke-[2.5]" />
                          <span>Add Another Next of Kin</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* B. Employment Details */}
                  <div className="border border-[#CBE0F5] rounded-xl overflow-hidden">
                    <div className="bg-[#CCE5FA] px-4 py-2 text-sm sm:text-base font-extrabold text-[#071B35]">
                      B. Employment Details
                    </div>
                    <div className="p-3 sm:p-3.5 space-y-1.5">
                      {/* Row 1: Employment Status */}
                      <div className="px-2.5 py-2 rounded-lg bg-white flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                        <span className="sm:w-44 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0">
                          Employment Status <span className="text-red-500">*</span>
                        </span>
                        <span className="hidden sm:inline font-bold text-slate-600">:</span>
                        <div className="flex flex-wrap items-center gap-5 sm:gap-7">
                          {(['Employed', 'Self-Employed', 'Not Employed'] as const).map(
                            (status) => (
                              <label
                                key={status}
                                className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#071B35] cursor-pointer"
                              >
                                <input
                                  type="radio"
                                  name="kycEmploymentStatus"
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
                            )
                          )}
                        </div>
                      </div>

                      {formData.employmentStatus === 'Employed' ? (
                        <>
                          {/* Row 2: Employment Type & Conditional Civil Servant Number */}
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
                                      name="kycEmploymentType"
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
                                  htmlFor="kyc-employmentNo"
                                  className="sm:w-48 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                                >
                                  Employment Number <span className="text-red-500">*</span>
                                </label>
                                <span className="hidden sm:inline font-bold text-slate-600">:</span>
                                <input
                                  id="kyc-employmentNo"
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

                          {/* Row 3 */}
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 px-2.5 py-2 rounded-lg bg-white">
                            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                              <label
                                htmlFor="kyc-designation"
                                className="sm:w-44 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                              >
                                Designation / Job Title
                              </label>
                              <span className="hidden sm:inline font-bold text-slate-600">:</span>
                              <input
                                id="kyc-designation"
                                type="text"
                                value={formData.designation}
                                onChange={(e) => updateField('designation', e.target.value)}
                                placeholder="Enter designation or job title"
                                className="flex-1 px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/25"
                              />
                            </div>
                            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                              <label
                                htmlFor="kyc-employerName"
                                className="sm:w-48 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                              >
                                Company / Organisation Name
                              </label>
                              <span className="hidden sm:inline font-bold text-slate-600">:</span>
                              <input
                                id="kyc-employerName"
                                type="text"
                                value={formData.employerName}
                                onChange={(e) => updateField('employerName', e.target.value)}
                                placeholder="Enter company or organisation name"
                                className="flex-1 px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/25"
                              />
                            </div>
                          </div>

                          {/* Row 4 */}
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 px-2.5 py-2 rounded-lg bg-[#F1F6FC]">
                            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                              <label
                                htmlFor="kyc-employerAddress"
                                className="sm:w-44 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                              >
                                Employer&apos;s Address
                              </label>
                              <span className="hidden sm:inline font-bold text-slate-600">:</span>
                              <input
                                id="kyc-employerAddress"
                                type="text"
                                value={formData.employerAddress}
                                onChange={(e) => updateField('employerAddress', e.target.value)}
                                placeholder="Enter employer's address"
                                className="flex-1 px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/25"
                              />
                            </div>
                            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                              <label
                                htmlFor="kyc-employerTel"
                                className="sm:w-48 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                              >
                                Employer&apos;s Telephone Number
                              </label>
                              <span className="hidden sm:inline font-bold text-slate-600">:</span>
                              <input
                                id="kyc-employerTel"
                                type="tel"
                                value={formData.employerTel}
                                onChange={(e) => updateField('employerTel', e.target.value)}
                                placeholder="Enter employer's telephone number"
                                className="flex-1 px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/25"
                              />
                            </div>
                          </div>

                          {/* Row 5 */}
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 px-2.5 py-2 rounded-lg bg-white">
                            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                              <label
                                htmlFor="kyc-employerBusiness"
                                className="sm:w-44 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                              >
                                Industry / Sector of Employer
                              </label>
                              <span className="hidden sm:inline font-bold text-slate-600">:</span>
                              <input
                                id="kyc-employerBusiness"
                                type="text"
                                value={formData.employerBusiness}
                                onChange={(e) => updateField('employerBusiness', e.target.value)}
                                placeholder="Enter industry or sector of employer"
                                className="flex-1 px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/25"
                              />
                            </div>
                            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                              <label
                                htmlFor="kyc-employmentStartDate"
                                className="sm:w-48 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                              >
                                Employment Start Date
                              </label>
                              <span className="hidden sm:inline font-bold text-slate-600">:</span>
                              <MaskedDateInput
                                id="kyc-employmentStartDate"
                                value={formData.employmentStartDate}
                                onChange={(maskedValue) =>
                                  updateField('employmentStartDate', maskedValue)
                                }
                                hasError={Boolean(stepErrors.employmentStartDate)}
                              />
                            </div>
                          </div>

                          {/* Row 6: Currency & Gross Salary */}
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 px-2.5 py-2 rounded-lg bg-[#F1F6FC]">
                            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                              <label
                                htmlFor="kyc-currency"
                                className="sm:w-44 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                              >
                                Currency
                              </label>
                              <span className="hidden sm:inline font-bold text-slate-600">:</span>
                              <select
                                id="kyc-currency"
                                value={formData.currency}
                                onChange={(e) => updateField('currency', e.target.value)}
                                className="flex-1 px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white font-semibold text-[#071B35] focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/25"
                              >
                                <option value="MWK">MWK</option>
                                <option value="USD">USD</option>
                                <option value="ZAR">ZAR</option>
                                <option value="GBP">GBP</option>
                              </select>
                            </div>
                            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                              <label
                                htmlFor="kyc-grossSalary"
                                className="sm:w-48 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                              >
                                Gross Salary
                              </label>
                              <span className="hidden sm:inline font-bold text-slate-600">:</span>
                              <input
                                id="kyc-grossSalary"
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
                          {/* Self-Employed or Not Employed */}
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 px-2.5 py-2 rounded-lg bg-[#F1F6FC]">
                            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                              <label
                                htmlFor="kyc-sourceOfFunds"
                                className="sm:w-44 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                              >
                                Source of Funds / Income
                              </label>
                              <span className="hidden sm:inline font-bold text-slate-600">:</span>
                              <input
                                id="kyc-sourceOfFunds"
                                type="text"
                                value={formData.sourceOfFunds}
                                onChange={(e) => updateField('sourceOfFunds', e.target.value)}
                                placeholder="Enter source of funds or income"
                                className="flex-1 px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/25"
                              />
                            </div>
                            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                              <label
                                htmlFor="kyc-typeOfBusiness"
                                className="sm:w-48 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                              >
                                Type of Business
                              </label>
                              <span className="hidden sm:inline font-bold text-slate-600">:</span>
                              <input
                                id="kyc-typeOfBusiness"
                                type="text"
                                value={formData.typeOfBusiness}
                                onChange={(e) => updateField('typeOfBusiness', e.target.value)}
                                placeholder="Enter type of business"
                                className="flex-1 px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/25"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 px-2.5 py-2 rounded-lg bg-white">
                            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                              <label
                                htmlFor="kyc-netMonthlyIncome"
                                className="sm:w-44 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                              >
                                Net Monthly Income
                              </label>
                              <span className="hidden sm:inline font-bold text-slate-600">:</span>
                              <input
                                id="kyc-netMonthlyIncome"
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

              {/* ==================== STEP 3: CONTACT & IDENTIFICATION ==================== */}
              {currentStep === 3 && (
                <div className="p-4 sm:p-5 space-y-5">
                  {/* A. Contact Details */}
                  <div className="border border-[#CBE0F5] rounded-xl overflow-hidden">
                    <div className="bg-[#CCE5FA] px-4 py-2 text-sm sm:text-base font-extrabold text-[#071B35]">
                      A. Contact Details
                    </div>
                    <div className="p-3 sm:p-3.5 space-y-1">
                      {/* Row 1 */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 px-2.5 py-1.5 rounded-lg bg-[#E3F0FC]">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                          <label
                            htmlFor="kyc-physicalAddress"
                            className="sm:w-40 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                          >
                            Physical Address <span className="text-red-500">*</span>
                          </label>
                          <span className="hidden sm:inline font-bold text-slate-600">:</span>
                          <input
                            id="kyc-physicalAddress"
                            type="text"
                            value={formData.physicalAddress}
                            onChange={(e) => updateField('physicalAddress', e.target.value)}
                            placeholder="Enter physical address"
                            className={`flex-1 px-3 py-1.5 rounded-lg border text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#008CFF]/25 ${
                              stepErrors.physicalAddress
                                ? 'border-rose-400'
                                : 'border-[#8FC0EB] focus:border-[#008CFF]'
                            }`}
                          />
                        </div>
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                          <label
                            htmlFor="kyc-otherMobileNumber"
                            className="sm:w-40 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                          >
                            Other Mobile Number
                          </label>
                          <span className="hidden sm:inline font-bold text-slate-600">:</span>
                          <input
                            id="kyc-otherMobileNumber"
                            type="tel"
                            value={formData.otherMobileNumber}
                            onChange={(e) => updateField('otherMobileNumber', e.target.value)}
                            placeholder="Enter other mobile number"
                            className="flex-1 px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/25"
                          />
                        </div>
                      </div>

                      {/* Row 2 */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 px-2.5 py-1.5 rounded-lg bg-[#F5FAFF]">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                          <label
                            htmlFor="kyc-postalAddress"
                            className="sm:w-40 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                          >
                            Postal Address
                          </label>
                          <span className="hidden sm:inline font-bold text-slate-600">:</span>
                          <input
                            id="kyc-postalAddress"
                            type="text"
                            value={formData.postalAddress}
                            onChange={(e) => updateField('postalAddress', e.target.value)}
                            placeholder="Enter postal address"
                            className="flex-1 px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/25"
                          />
                        </div>
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                          <label
                            htmlFor="kyc-emailAddress"
                            className="sm:w-40 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                          >
                            Email Address
                          </label>
                          <span className="hidden sm:inline font-bold text-slate-600">:</span>
                          <input
                            id="kyc-emailAddress"
                            type="email"
                            value={formData.emailAddress}
                            onChange={(e) => updateField('emailAddress', e.target.value)}
                            placeholder="Enter email address"
                            className="flex-1 px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/25"
                          />
                        </div>
                      </div>

                      {/* Row 3 */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 px-2.5 py-1.5 rounded-lg bg-[#E3F0FC]">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                          <label
                            htmlFor="kyc-townCity"
                            className="sm:w-40 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                          >
                            Town / City <span className="text-red-500">*</span>
                          </label>
                          <span className="hidden sm:inline font-bold text-slate-600">:</span>
                          <input
                            id="kyc-townCity"
                            type="text"
                            value={formData.townCity}
                            onChange={(e) => updateField('townCity', e.target.value)}
                            placeholder="Enter town or city"
                            className={`flex-1 px-3 py-1.5 rounded-lg border text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#008CFF]/25 ${
                              stepErrors.townCity
                                ? 'border-rose-400'
                                : 'border-[#8FC0EB] focus:border-[#008CFF]'
                            }`}
                          />
                        </div>
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                          <label
                            htmlFor="kyc-village"
                            className="sm:w-40 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                          >
                            Village
                          </label>
                          <span className="hidden sm:inline font-bold text-slate-600">:</span>
                          <input
                            id="kyc-village"
                            type="text"
                            value={formData.village}
                            onChange={(e) => updateField('village', e.target.value)}
                            placeholder="Enter village"
                            className="flex-1 px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/25"
                          />
                        </div>
                      </div>

                      {/* Row 4 */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 px-2.5 py-1.5 rounded-lg bg-[#F5FAFF]">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                          <label
                            htmlFor="kyc-primaryMobileNumber"
                            className="sm:w-40 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                          >
                            Primary Mobile Number <span className="text-red-500">*</span>
                          </label>
                          <span className="hidden sm:inline font-bold text-slate-600">:</span>
                          <input
                            id="kyc-primaryMobileNumber"
                            type="tel"
                            value={formData.primaryMobileNumber}
                            onChange={(e) => updateField('primaryMobileNumber', e.target.value)}
                            placeholder="Enter primary mobile number"
                            className={`flex-1 px-3 py-1.5 rounded-lg border text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#008CFF]/25 ${
                              stepErrors.primaryMobileNumber
                                ? 'border-rose-400'
                                : 'border-[#8FC0EB] focus:border-[#008CFF]'
                            }`}
                          />
                        </div>
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                          <label
                            htmlFor="kyc-traditionalAuthority"
                            className="sm:w-40 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                          >
                            Traditional Authority
                          </label>
                          <span className="hidden sm:inline font-bold text-slate-600">:</span>
                          <input
                            id="kyc-traditionalAuthority"
                            type="text"
                            value={formData.traditionalAuthority}
                            onChange={(e) => updateField('traditionalAuthority', e.target.value)}
                            placeholder="Enter traditional authority"
                            className="flex-1 px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/25"
                          />
                        </div>
                      </div>

                      {/* Row 5 */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 px-2.5 py-1.5 rounded-lg bg-[#E3F0FC]">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                          <label
                            htmlFor="kyc-district"
                            className="sm:w-40 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                          >
                            District
                          </label>
                          <span className="hidden sm:inline font-bold text-slate-600">:</span>
                          <input
                            id="kyc-district"
                            type="text"
                            value={formData.district}
                            onChange={(e) => updateField('district', e.target.value)}
                            placeholder="Enter district"
                            className="flex-1 px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/25"
                          />
                        </div>
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                          <label
                            htmlFor="kyc-country"
                            className="sm:w-40 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                          >
                            Country
                          </label>
                          <span className="hidden sm:inline font-bold text-slate-600">:</span>
                          <input
                            id="kyc-country"
                            type="text"
                            value={formData.country}
                            onChange={(e) => updateField('country', e.target.value)}
                            placeholder="Enter country"
                            className="flex-1 px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/25"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* B. Identification Details */}
                  <div className="border border-[#CBE0F5] rounded-xl overflow-hidden">
                    <div className="bg-[#CCE5FA] px-4 py-2 text-sm sm:text-base font-extrabold text-[#071B35]">
                      B. Identification Details
                    </div>
                    <div className="p-3 sm:p-3.5 space-y-1">
                      {/* Row 1: ID Type & ID Number */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 px-2.5 py-1.5 rounded-lg bg-[#F5FAFF]">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                          <label
                            htmlFor="kyc-idType"
                            className="sm:w-32 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                          >
                            ID Type <span className="text-red-500">*</span>
                          </label>
                          <span className="hidden sm:inline font-bold text-slate-600">:</span>
                          <select
                            id="kyc-idType"
                            value={formData.idType}
                            onChange={(e) => updateField('idType', e.target.value)}
                            className={`flex-1 px-3 py-1.5 rounded-lg border text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#008CFF]/25 ${
                              stepErrors.idType
                                ? 'border-rose-400'
                                : 'border-[#8FC0EB] focus:border-[#008CFF]'
                            }`}
                          >
                            <option value="National ID">National ID</option>
                          </select>
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                          <label
                            htmlFor="kyc-idNumber"
                            className="sm:w-32 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                          >
                            ID Number <span className="text-red-500">*</span>
                          </label>
                          <span className="hidden sm:inline font-bold text-slate-600">:</span>
                          <input
                            id="kyc-idNumber"
                            type="text"
                            value={formData.idNumber}
                            onChange={(e) => updateField('idNumber', e.target.value)}
                            placeholder={
                              formData.idType === 'National ID'
                                ? 'Enter National ID number'
                                : formData.idType
                                ? `Enter ${formData.idType} number`
                                : 'Enter ID number'
                            }
                            className={`flex-1 px-3 py-1.5 rounded-lg border text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#008CFF]/25 ${
                              stepErrors.idNumber
                                ? 'border-rose-400'
                                : 'border-[#8FC0EB] focus:border-[#008CFF]'
                            }`}
                          />
                        </div>
                      </div>

                      {/* Row 2: Issue Date, Expiry Date, Issuing Authority */}
                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 px-2.5 py-1.5 rounded-lg bg-[#E3F0FC]">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                          <label
                            htmlFor="kyc-issueDate"
                            className="sm:w-28 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                          >
                            Issue Date <span className="text-red-500">*</span>
                          </label>
                          <span className="hidden sm:inline font-bold text-slate-600">:</span>
                          <MaskedDateInput
                            id="kyc-issueDate"
                            value={formData.issueDate}
                            onChange={(maskedValue) => updateField('issueDate', maskedValue)}
                            hasError={Boolean(stepErrors.issueDate)}
                          />
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                          <label
                            htmlFor="kyc-expiryDate"
                            className="sm:w-28 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                          >
                            Expiry Date <span className="text-red-500">*</span>
                          </label>
                          <span className="hidden sm:inline font-bold text-slate-600">:</span>
                          <MaskedDateInput
                            id="kyc-expiryDate"
                            value={formData.expiryDate}
                            onChange={(maskedValue) => updateField('expiryDate', maskedValue)}
                            hasError={Boolean(stepErrors.expiryDate)}
                          />
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                          <label
                            htmlFor="kyc-issuingAuthority"
                            className="sm:w-32 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                          >
                            Issuing Authority <span className="text-red-500">*</span>
                          </label>
                          <span className="hidden sm:inline font-bold text-slate-600">:</span>
                          <input
                            id="kyc-issuingAuthority"
                            type="text"
                            value={formData.issuingAuthority}
                            onChange={(e) => updateField('issuingAuthority', e.target.value)}
                            placeholder="e.g. NRB"
                            className={`flex-1 px-3 py-1.5 rounded-lg border text-xs sm:text-sm bg-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#008CFF]/25 ${
                              stepErrors.issuingAuthority
                                ? 'border-rose-400'
                                : 'border-[#8FC0EB] focus:border-[#008CFF]'
                            }`}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* C. Proof of Residence: Utility Bill Submitted */}
                  <div className="border border-[#CBE0F5] rounded-xl overflow-hidden">
                    <div className="bg-[#CCE5FA] px-4 py-2 text-sm sm:text-base font-extrabold text-[#071B35]">
                      C. Proof of Residence: Utility Bill Submitted
                    </div>
                    <div className="p-3 sm:p-3.5 space-y-2.5 bg-[#F5FAFF]">
                      <div className="px-2.5 space-y-2">
                        <p className="text-xs sm:text-[13px] font-bold text-[#071B35]">
                          Any of the following (select at least one){' '}
                          <span className="text-red-500">*</span>
                        </p>

                        <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5">
                          {UTILITY_OPTIONS.map((opt) => (
                            <label
                              key={opt.id}
                              className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#071B35] cursor-pointer"
                            >
                              <input
                                type="checkbox"
                                checked={formData.utilityBills.includes(opt.id)}
                                onChange={() => toggleUtilityBill(opt.id)}
                                className="w-4 h-4 rounded border-slate-300 accent-[#008CFF] cursor-pointer"
                              />
                              <span>{opt.label}</span>
                            </label>
                          ))}

                          <input
                            type="text"
                            value={formData.utilityOtherSpecify}
                            onChange={(e) => {
                              const val = e.target.value;
                              if (val && !formData.utilityBills.includes('Other')) {
                                setFormData((prev) => ({
                                  ...prev,
                                  utilityBills: [...prev.utilityBills, 'Other'],
                                  utilityOtherSpecify: val,
                                }));
                              } else {
                                updateField('utilityOtherSpecify', val);
                              }
                            }}
                            placeholder="Enter other (e.g. rental agreement)"
                            aria-label="Other proof of residence"
                            className={`flex-1 min-w-[200px] px-3 py-1.5 rounded-lg border text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#008CFF]/25 ${
                              stepErrors.utilityOtherSpecify
                                ? 'border-rose-400'
                                : 'border-[#8FC0EB] focus:border-[#008CFF]'
                            }`}
                          />
                        </div>
                      </div>

                      <div className="px-2.5 py-2 rounded-lg bg-[#E3F0FC] flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-3">
                        <label
                          htmlFor="kyc-utilityAccountNo"
                          className="sm:w-52 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                        >
                          Utility Bill Account Number
                        </label>
                        <span className="hidden sm:inline font-bold text-slate-600">:</span>
                        <input
                          id="kyc-utilityAccountNo"
                          type="text"
                          value={formData.utilityBillAccountNumber}
                          onChange={(e) => updateField('utilityBillAccountNumber', e.target.value)}
                          placeholder="Enter utility bill account number"
                          className="flex-1 max-w-md px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/25"
                        />
                      </div>
                    </div>
                  </div>

                  {/* D. Required Documents (Conditional: appears when ID Type is selected) */}
                  {formData.idType && (
                    <div className="border border-[#CBE0F5] rounded-xl overflow-hidden">
                      <div className="bg-[#CCE5FA] px-4 py-2 text-sm sm:text-base font-extrabold text-[#071B35]">
                        D. Required Documents
                      </div>
                      <div className="p-3.5 sm:p-4 space-y-3">
                        <p className="text-xs sm:text-sm font-medium text-[#071B35]">
                          Upload the following documents to support your application.
                        </p>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          {/* ID Front */}
                          <div className="rounded-xl border border-slate-300 p-4 flex flex-col items-center text-center space-y-2.5 bg-white">
                            <IdCard className="w-8 h-8 text-[#008CFF] stroke-[1.8]" />
                            <h3 className="text-sm font-extrabold text-[#071B35]">
                              {idFrontLabel}
                            </h3>

                            <input
                              ref={frontInputRef}
                              type="file"
                              accept="image/*,.pdf"
                              onChange={(e) => {
                                handleDocFileSelect('idFrontDoc', e.target.files?.[0] || null);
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
                                  'idFrontDoc',
                                  e.dataTransfer.files?.[0] || null
                                );
                              }}
                              className={`w-full rounded-xl border-2 border-dashed p-3.5 cursor-pointer transition-colors flex flex-col items-center justify-center min-h-[104px] ${
                                dragFront
                                  ? 'border-[#007BFF] bg-[#E8F4FF]'
                                  : stepErrors.idFrontDoc
                                  ? 'border-rose-400 bg-rose-50/40'
                                  : 'border-[#66B2FF] bg-[#F4FAFF] hover:bg-[#EAF5FF]'
                              }`}
                            >
                              {formData.idFrontDoc ? (
                                <div className="space-y-1">
                                  <CheckCircle2 className="w-6 h-6 text-emerald-600 mx-auto" />
                                  <p className="text-xs font-bold text-[#071B35] break-all line-clamp-2">
                                    {formData.idFrontDoc.name}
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
                                    Front side of your {formData.idType}
                                  </p>
                                </>
                              )}
                            </div>
                          </div>

                          {/* ID Back */}
                          <div className="rounded-xl border border-slate-300 p-4 flex flex-col items-center text-center space-y-2.5 bg-white">
                            <CreditCard className="w-8 h-8 text-[#008CFF] stroke-[1.8]" />
                            <h3 className="text-sm font-extrabold text-[#071B35]">{idBackLabel}</h3>

                            <input
                              ref={backInputRef}
                              type="file"
                              accept="image/*,.pdf"
                              onChange={(e) => {
                                handleDocFileSelect('idBackDoc', e.target.files?.[0] || null);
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
                                handleDocFileSelect('idBackDoc', e.dataTransfer.files?.[0] || null);
                              }}
                              className={`w-full rounded-xl border-2 border-dashed p-3.5 cursor-pointer transition-colors flex flex-col items-center justify-center min-h-[104px] ${
                                dragBack
                                  ? 'border-[#007BFF] bg-[#E8F4FF]'
                                  : stepErrors.idBackDoc
                                  ? 'border-rose-400 bg-rose-50/40'
                                  : 'border-[#66B2FF] bg-[#F4FAFF] hover:bg-[#EAF5FF]'
                              }`}
                            >
                              {formData.idBackDoc ? (
                                <div className="space-y-1">
                                  <CheckCircle2 className="w-6 h-6 text-emerald-600 mx-auto" />
                                  <p className="text-xs font-bold text-[#071B35] break-all line-clamp-2">
                                    {formData.idBackDoc.name}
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
                                    Back side of your {formData.idType}
                                  </p>
                                </>
                              )}
                            </div>
                          </div>

                          {/* Live Face Photo */}
                          <div className="rounded-xl border border-slate-300 p-4 flex flex-col items-center text-center space-y-2.5 bg-white">
                            <ScanFace className="w-8 h-8 text-[#008CFF] stroke-[1.8]" />
                            <h3 className="text-sm font-extrabold text-[#071B35]">
                              Live Face Photo
                            </h3>

                            <button
                              type="button"
                              onClick={openLiveCamera}
                              className={`w-full rounded-xl border-2 border-dashed p-3.5 cursor-pointer transition-colors flex flex-col items-center justify-center min-h-[104px] ${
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
                                  <Camera className="w-6 h-6 text-[#008CFF] mb-1 stroke-[1.8]" />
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
                  )}
                </div>
              )}

              {/* ==================== STEP 4: RESIDENTIAL & DECLARATION ==================== */}
              {currentStep === 4 && (
                <div className="p-4 sm:p-5 space-y-4">
                  {/* A. Residential Details */}
                  <div className="border border-[#CBE0F5] rounded-xl overflow-hidden">
                    <div className="bg-[#CCE5FA] px-4 py-2 text-sm sm:text-base font-extrabold text-[#071B35]">
                      A. Residential Details
                    </div>
                    <div className="p-2.5 sm:p-3 space-y-1">
                      {/* Row 1: Residence Status */}
                      <div className="px-2.5 py-2 rounded-lg bg-[#F5FAFF] flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                        <div className="flex items-center gap-2 sm:w-52 shrink-0">
                          <span className="text-xs sm:text-[13px] font-bold text-[#071B35]">
                            Residence Status <span className="text-red-500">*</span>
                          </span>
                          <span className="hidden sm:inline font-bold text-slate-600 ml-auto">
                            :
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 flex-1">
                          {(
                            [
                              { id: 'Owner', label: 'Owner' },
                              { id: 'Tenant', label: 'Tenant' },
                              { id: 'Family / Relative', label: 'Family / Relative' },
                            ] as const
                          ).map((opt) => (
                            <label
                              key={opt.id}
                              className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#071B35] cursor-pointer"
                            >
                              <input
                                type="radio"
                                name="kycResidenceStatus"
                                value={opt.id}
                                checked={formData.residenceStatus === opt.id}
                                onChange={() => updateField('residenceStatus', opt.id)}
                                className="w-4 h-4 accent-[#008CFF] cursor-pointer"
                              />
                              <span>{opt.label}</span>
                            </label>
                          ))}
                        </div>
                      </div>

                      {/* Row 2: Type of Residence */}
                      <div className="px-2.5 py-2 rounded-lg bg-[#E3F0FC] flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-3">
                        <div className="flex items-center gap-2 sm:w-52 shrink-0 sm:pt-0.5">
                          <span className="text-xs sm:text-[13px] font-bold text-[#071B35]">
                            Type of Residence <span className="text-red-500">*</span>
                          </span>
                          <span className="hidden sm:inline font-bold text-slate-600 ml-auto">
                            :
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 flex-1">
                          {(
                            [
                              { id: 'Permanent House', label: 'Permanent House' },
                              { id: 'Temporary House', label: 'Temporary House' },
                              { id: 'Apartment', label: 'Apartment' },
                              { id: 'Hotel', label: 'Hotel' },
                              { id: 'Hostel', label: 'Hostel' },
                              { id: 'Company House', label: 'Company House' },
                            ] as const
                          ).map((opt) => (
                            <label
                              key={opt.id}
                              className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#071B35] cursor-pointer"
                            >
                              <input
                                type="radio"
                                name="kycResidenceType"
                                value={opt.id}
                                checked={formData.residenceType === opt.id}
                                onChange={() => updateField('residenceType', opt.id)}
                                className="w-4 h-4 accent-[#008CFF] cursor-pointer"
                              />
                              <span>{opt.label}</span>
                            </label>
                          ))}
                        </div>
                      </div>

                      {/* Row 3: Physical Address / House No. (Full-width single field) */}
                      <div className="px-2.5 py-2 rounded-lg bg-[#F5FAFF] flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                        <label
                          htmlFor="kyc-residenceHouseNo"
                          className="sm:w-52 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0 flex items-center justify-between"
                        >
                          <span>
                            Physical Address / House No. <span className="text-red-500">*</span>
                          </span>
                          <span className="hidden sm:inline font-bold text-slate-600">:</span>
                        </label>
                        <input
                          id="kyc-residenceHouseNo"
                          type="text"
                          value={formData.residenceHouseNo}
                          onChange={(e) => updateField('residenceHouseNo', e.target.value)}
                          placeholder="Enter house number or physical address"
                          className={`flex-1 w-full px-3 py-1.5 rounded-lg border text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#008CFF]/25 ${
                            stepErrors.residenceHouseNo
                              ? 'border-rose-400'
                              : 'border-[#8FC0EB] focus:border-[#008CFF]'
                          }`}
                        />
                      </div>
                    </div>
                  </div>

                  {/* B. Sketch Map of Residence */}
                  <div className="border border-[#CBE0F5] rounded-xl overflow-hidden">
                    <div className="bg-[#CCE5FA] px-4 py-2 text-sm sm:text-base font-extrabold text-[#071B35]">
                      B. Sketch Map of Residence
                    </div>
                    <div className="p-3.5 sm:p-4 space-y-3 bg-white">
                      <p className="text-xs sm:text-sm font-semibold text-[#071B35]">
                        Provide a simple sketch map showing your residence and main road.
                      </p>

                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
                        {/* Left: Sketch Map Upload Dropzone */}
                        <div>
                          <input
                            ref={sketchInputRef}
                            type="file"
                            accept=".png,.jpg,.jpeg,.pdf,image/png,image/jpeg,application/pdf"
                            onChange={(e) => {
                              handleDocFileSelect('sketchMapDoc', e.target.files?.[0] || null);
                              e.target.value = '';
                            }}
                            className="hidden"
                          />

                          <div
                            onClick={() => sketchInputRef.current?.click()}
                            onDragOver={(e) => {
                              e.preventDefault();
                              setDragSketch(true);
                            }}
                            onDragLeave={() => setDragSketch(false)}
                            onDrop={(e) => {
                              e.preventDefault();
                              setDragSketch(false);
                              handleDocFileSelect(
                                'sketchMapDoc',
                                e.dataTransfer.files?.[0] || null
                              );
                            }}
                            className={`h-full min-h-[156px] rounded-xl border-2 border-dashed p-5 cursor-pointer transition-colors flex flex-col items-center justify-center text-center ${
                              dragSketch
                                ? 'border-[#007BFF] bg-[#E8F4FF]'
                                : stepErrors.sketchMapDoc
                                ? 'border-rose-400 bg-rose-50/40'
                                : 'border-[#3B9CFF] bg-[#F4FAFF] hover:bg-[#EAF5FF]'
                            }`}
                          >
                            {formData.sketchMapDoc ? (
                              <div className="space-y-1.5">
                                <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                                <p className="text-xs sm:text-sm font-bold text-[#071B35] break-all">
                                  {formData.sketchMapDoc.name}
                                </p>
                                <span className="inline-block text-xs font-semibold text-[#007BFF] underline">
                                  Click to replace sketch map
                                </span>
                              </div>
                            ) : (
                              <>
                                <MapPin className="w-8 h-8 text-[#007BFF] mb-2 stroke-[1.9]" />
                                <p className="text-sm font-extrabold text-[#071B35]">
                                  Upload Sketch Map <span className="text-red-500">*</span>
                                </p>
                                <p className="text-xs font-medium text-slate-700 mt-0.5">
                                  Drag &amp; drop or click to upload
                                </p>
                                <p className="text-[11px] font-medium text-slate-500 mt-0.5">
                                  (PNG, JPG or PDF. Max size: 10 MB)
                                </p>
                              </>
                            )}
                          </div>
                        </div>

                        {/* Right: Sketch Map Guidelines */}
                        <div className="rounded-xl border border-[#CBE0F5] bg-[#F5FAFF] p-3.5 flex flex-col justify-between gap-2.5">
                          <div className="space-y-1.5">
                            <div className="flex items-center gap-2 text-xs sm:text-sm font-extrabold text-[#007BFF]">
                              <Info className="w-4 h-4 shrink-0" />
                              <span>Sketch Map Guidelines:</span>
                            </div>
                            <ul className="space-y-1 text-xs text-[#071B35] font-medium list-disc pl-5">
                              <li>Draw a simple sketch map on a clean piece of paper.</li>
                              <li>Show your house / residence clearly.</li>
                              <li>Include the main road or access road.</li>
                              <li>
                                You may include a nearby landmark (e.g. school, church, market,
                                hospital).
                              </li>
                            </ul>
                          </div>

                          <div className="rounded-lg bg-[#CCE7FD] px-3 py-1.5 text-[11px] sm:text-xs font-semibold text-[#071B35]">
                            • Take a clear photo or scan of the sketch map and upload it (PNG, JPG or
                            PDF, max 10 MB).
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* C. Declaration */}
                  <div className="border border-[#CBE0F5] rounded-xl overflow-hidden">
                    <div className="bg-[#CCE5FA] px-4 py-2 text-sm sm:text-base font-extrabold text-[#071B35]">
                      C. Declaration
                    </div>
                    <div className="p-3.5 bg-[#F5FAFF]">
                      <label className="flex items-start gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.declarationAccepted}
                          onChange={(e) => updateField('declarationAccepted', e.target.checked)}
                          className="mt-1 w-4 h-4 rounded border-slate-300 accent-[#007BFF] cursor-pointer shrink-0"
                        />
                        <span className="text-xs sm:text-[13.5px] text-[#071B35] leading-relaxed font-medium">
                          I hereby declare that the information provided in this KYC Update Form is
                          true, complete and correct to the best of my knowledge. I understand that
                          any false or misleading information may lead to the suspension or
                          termination of my membership with Polymed SACCO.{' '}
                          <span className="text-red-500">*</span>
                        </span>
                      </label>
                    </div>
                  </div>

                  {/* D. Signature */}
                  <div className="border border-[#CBE0F5] rounded-xl overflow-hidden">
                    <div className="bg-[#CCE5FA] px-4 py-2 text-sm sm:text-base font-extrabold text-[#071B35]">
                      D. Signature
                    </div>
                    <div className="p-3.5 sm:p-4 space-y-2.5 bg-white">
                      <p className="text-xs sm:text-sm font-medium text-[#071B35]">
                        Provide your signature below using your mouse, touch, or stylus.
                      </p>

                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-center gap-4">
                        <canvas
                          ref={canvasRef}
                          width={560}
                          height={120}
                          onPointerDown={handlePointerDown}
                          onPointerMove={handlePointerMove}
                          onPointerUp={handlePointerUp}
                          onPointerLeave={handlePointerUp}
                          className={`w-full max-w-[560px] h-[120px] rounded-xl border-2 bg-white cursor-crosshair touch-none ${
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
                </div>
              )}

              {/* Bottom Navigation Action Bar */}
              <div className="mx-4 sm:mx-5 border-t border-slate-200/80 pt-3 pb-3.5 flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={handlePrevStep}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg text-xs sm:text-sm font-bold transition-colors bg-[#E5EFFB] hover:bg-[#d5e7fa] text-[#071B35] cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>

                {currentStep < 4 ? (
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="inline-flex items-center gap-1.5 px-6 py-2 rounded-lg bg-[#007BFF] hover:bg-[#0069d9] text-white text-xs sm:text-sm font-bold shadow-sm transition-colors cursor-pointer"
                  >
                    <span>
                      {currentStep === 1 && 'Next: Next of Kin & Employment'}
                      {currentStep === 2 && 'Next: Contact & Identification'}
                      {currentStep === 3 && 'Next: Residential & Declaration'}
                    </span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-6 py-2 rounded-lg bg-[#007BFF] hover:bg-[#0069d9] text-white text-xs sm:text-sm font-bold shadow-sm transition-colors cursor-pointer"
                  >
                    <Check className="w-4 h-4 stroke-[2.8]" />
                    <span>Submit KYC Update</span>
                  </button>
                )}
              </div>
            </div>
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

export default KycUpdatePage;
