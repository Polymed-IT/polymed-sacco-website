import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  ChevronRight,
  ChevronLeft,
  User,
  Briefcase,
  FileText,
  Users,
  UploadCloud,
  Camera,
  RotateCcw,
  Send,
  Check,
  Plus,
  PlusCircle,
  Trash2,
  ArrowLeft,
  AlertCircle,
  X,
  IdCard,
  CreditCard,
  ScanFace,
  CheckCircle2,
  Calendar,
  Receipt,
} from 'lucide-react';

export interface LoanApplicationPageProps {
  onNavigate?: (path: string) => void;
}

type PaymentOptionType = 'BANK' | 'TNM Mpamba' | 'Airtel Money';

interface UploadedDocState {
  name: string;
  previewUrl: string;
  type: string;
}

interface ExistingLoanRow {
  id: string;
  type: string;
  amount: string;
  balance: string;
}

interface CreditReferenceEntry {
  id: string;
  fullName: string;
  relationship: string;
  telephone: string;
  occupation: string;
}

interface CollateralRow {
  id: string;
  description: string;
  estimatedValue: string;
}

interface LoanFormState {
  // Step 1A: Personal Details
  title: string;
  firstNames: string;
  surname: string;
  gender: string;
  dateOfBirth: string;
  maritalStatus: string;
  nationalityType: 'Malawian' | 'Non-Malawian';
  otherNationality: string;
  nationalIdNumber: string;

  // Step 1B: Contact Details
  physicalAddress: string;
  townCity: string;
  mobileNumber: string;
  emailAddress: string;
  village: string;
  traditionalAuthority: string;
  district: string;
  country: string;

  // Step 2: Employment Details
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

  // Step 3A: Loans Information
  selectedLoanTypes: string[];

  // Step 3B: SACCO Account Details (All Optional)
  shares: string;
  savings: string;
  fixedSavings: string;
  existingLoans: ExistingLoanRow[];

  // Step 3C: Loan Applied Details (All Optional)
  appliedLoanType: string;
  appliedLoanAmount: string;
  interestRate: string;
  period: string;
  monthlyDeduction: string;
  paymentMode: string;
  totalRepayment: string;
  maturityDate: string;

  // Step 3D: Payment Options
  paymentOption: PaymentOptionType;
  bankName: string;
  bankAccountNo: string;
  bankBranch: string;
  mobileMoneyNumber: string;

  // Step 4A: Personal Credit References (At least 2)
  references: CreditReferenceEntry[];

  // Step 4B: Collateral / Security (1 row initially)
  collateral: CollateralRow[];

  // Step 4C: Documents
  nationalIdFront: UploadedDocState | null;
  nationalIdBack: UploadedDocState | null;
  liveFacePhoto: string | null;
  payslipDoc: UploadedDocState | null;

  // Step 4D & E: Declaration, Signature, Name & Date
  declarationAccepted: boolean;
  signatureDataUrl: string | null;
  signatureName: string;
  signatureDate: string;
}

const formatTodayDDMMYYYY = (): string => {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = String(now.getFullYear());
  return `${dd}/${mm}/${yyyy}`;
};

const INITIAL_LOAN_FORM_STATE: LoanFormState = {
  title: '',
  firstNames: '',
  surname: '',
  gender: '',
  dateOfBirth: '',
  maritalStatus: '',
  nationalityType: 'Malawian',
  otherNationality: '',
  nationalIdNumber: '',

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

  selectedLoanTypes: [],

  shares: '',
  savings: '',
  fixedSavings: '',
  existingLoans: [],

  appliedLoanType: '',
  appliedLoanAmount: '',
  interestRate: '',
  period: '',
  monthlyDeduction: '',
  paymentMode: '',
  totalRepayment: '',
  maturityDate: '',

  paymentOption: 'BANK',
  bankName: '',
  bankAccountNo: '',
  bankBranch: '',
  mobileMoneyNumber: '',

  references: [
    { id: 'ref-1', fullName: '', relationship: '', telephone: '', occupation: '' },
    { id: 'ref-2', fullName: '', relationship: '', telephone: '', occupation: '' },
  ],

  collateral: [
    { id: 'col-1', description: '', estimatedValue: '' },
  ],

  nationalIdFront: null,
  nationalIdBack: null,
  liveFacePhoto: null,
  payslipDoc: null,

  declarationAccepted: false,
  signatureDataUrl: null,
  signatureName: '',
  signatureDate: formatTodayDDMMYYYY(),
};

const STEPS = [
  { number: 1, label: 'Applicant Information' },
  { number: 2, label: 'Employment Details' },
  { number: 3, label: 'Loan Details' },
  { number: 4, label: 'References & Declaration' },
];

const LOAN_INFO_OPTIONS = [
  'Investment Loan at 4.5%',
  'Maziko Loan at 4.5%',
  'Special Enterprise at 4.5%',
  'Emergency Loan at 4.5%',
  'Material Loan at 4.5%',
  'Farm Inputs Loan at 4.5%',
  'Fertilizer Loan at 4.5%',
  'Ndiphushe Loan at 4.5%',
  'Somemore Loan at 20%',
];

const LOAN_TYPE_DROPDOWN_OPTIONS = [
  'Investment Loan',
  'Maziko Loan',
  'Special Enterprise Loan',
  'Emergency Loan',
  'Material Loan',
  'Farm Inputs Loan',
  'Fertilizer Loan',
  'Ndiphushe Loan',
  'Somemore Loan',
];

const PAYMENT_MODE_OPTIONS = [
  'Payroll Deduction',
  'Bank Standing Order',
  'Direct Deposit',
  'Mobile Money',
];

const RELATIONSHIP_OPTIONS = [
  'Spouse',
  'Parent',
  'Child',
  'Sibling',
  'Relative',
  'Colleague',
  'Supervisor',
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

export const LoanApplicationPage: React.FC<LoanApplicationPageProps> = ({ onNavigate }) => {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [maxStepReached, setMaxStepReached] = useState<number>(1);
  const [maxCompletedStep, setMaxCompletedStep] = useState<number>(0);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [formData, setFormData] = useState<LoanFormState>(INITIAL_LOAN_FORM_STATE);
  const [stepErrors, setStepErrors] = useState<Record<string, string>>({});
  const [referenceNo, setReferenceNo] = useState<string>('');
  const [submittedDate, setSubmittedDate] = useState<string>('');
  const submissionTokenRef = useRef<string>(
    `loan-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
  );

  // Drag & Input Refs for Document Uploads
  const [dragFront, setDragFront] = useState(false);
  const [dragBack, setDragBack] = useState(false);
  const [dragPayslip, setDragPayslip] = useState(false);
  const frontInputRef = useRef<HTMLInputElement>(null);
  const backInputRef = useRef<HTMLInputElement>(null);
  const payslipInputRef = useRef<HTMLInputElement>(null);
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

  const updateField = <K extends keyof LoanFormState>(field: K, value: LoanFormState[K]) => {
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
    options?: { allowEmpty?: boolean; allowFuture?: boolean }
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
      if (!formData.firstNames.trim()) errors.firstNames = 'First name is required.';
      if (!formData.surname.trim()) errors.surname = 'Surname is required.';
      if (!formData.gender) errors.gender = 'Please select gender.';
      const dobError = validateDateDDMMYYYY(formData.dateOfBirth, 'Date of Birth');
      if (dobError) errors.dateOfBirth = dobError;
      if (!formData.maritalStatus) errors.maritalStatus = 'Please select marital status.';
      if (formData.nationalityType === 'Non-Malawian' && !formData.otherNationality.trim()) {
        errors.otherNationality = 'Please specify your nationality.';
      }
      if (!formData.physicalAddress.trim()) errors.physicalAddress = 'Physical address is required.';
      if (!formData.townCity.trim()) errors.townCity = 'Town/City is required.';
      if (!formData.mobileNumber.trim()) errors.mobileNumber = 'Mobile number is required.';
      if (!formData.district.trim()) errors.district = 'District is required.';
      if (!formData.country.trim()) errors.country = 'Country is required.';
    } else if (step === 2) {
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
      // Sections A (read-only info), B and C are optional / non-blocking.
      // Validate Maturity Date format only if user actually entered a value.
      if (formData.maturityDate.trim()) {
        const maturityError = validateDateDDMMYYYY(formData.maturityDate, 'Maturity Date', {
          allowEmpty: true,
          allowFuture: true,
        });
        if (maturityError) errors.maturityDate = maturityError;
      }

      if (formData.paymentOption === 'BANK') {
        if (!formData.bankName.trim()) errors.bankName = 'Name of Bank is required.';
        if (!formData.bankAccountNo.trim()) errors.bankAccountNo = 'Account No. is required.';
        if (!formData.bankBranch.trim()) errors.bankBranch = 'Branch is required.';
      } else {
        const digits = formData.mobileMoneyNumber.replace(/\D/g, '');
        if (digits.length < 7) {
          errors.mobileMoneyNumber = `Please enter a valid ${formData.paymentOption} mobile number.`;
        }
      }
    } else if (step === 4) {
      for (let i = 0; i < formData.references.length; i++) {
        const ref = formData.references[i];
        if (!ref.fullName.trim()) {
          errors[`ref-${ref.id}-fullName`] = `Full Name for Reference ${i + 1} is required.`;
          break;
        }
        if (!ref.relationship) {
          errors[`ref-${ref.id}-relationship`] = `Relationship for Reference ${i + 1} is required.`;
          break;
        }
        if (!ref.telephone.trim()) {
          errors[`ref-${ref.id}-telephone`] = `Telephone Number for Reference ${i + 1} is required.`;
          break;
        }
      }

      if (!formData.nationalIdFront) {
        errors.nationalIdFront = 'Please upload the front side of your National ID.';
      }
      if (!formData.nationalIdBack) {
        errors.nationalIdBack = 'Please upload the back side of your National ID.';
      }
      if (!formData.liveFacePhoto) {
        errors.liveFacePhoto = 'Please take or upload a live picture.';
      }
      if (!formData.declarationAccepted) {
        errors.declarationAccepted = 'You must agree to the loan declaration before submitting.';
      }
      if (!formData.signatureDataUrl) {
        errors.signatureDataUrl = 'Please provide your signature.';
      }
      if (!formData.signatureName.trim()) {
        errors.signatureName = 'Applicant Name is required.';
      }
      const sigDateError = validateDateDDMMYYYY(formData.signatureDate, 'Date', {
        allowFuture: true,
      });
      if (sigDateError) errors.signatureDate = sigDateError;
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
    const nextStep = Math.min(4, currentStep + 1);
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

  const handleSubmitLoanApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setSubmitError(null);
    if (!validateStep(4)) {
      scrollToFormTop();
      return;
    }

    const sanitizedPayload: LoanFormState =
      formData.employmentStatus === 'Employed'
        ? {
            ...formData,
            employmentNo:
              formData.employmentType === 'Civil Servant' ? formData.employmentNo : '',
            sourceOfFunds: '',
            typeOfBusiness: '',
            netMonthlyIncome: '',
          }
        : {
            ...formData,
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
      const response = await fetch('/api/loan-application', {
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
            : 'We could not save your loan application. Please review your details and try again.'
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
      submissionTokenRef.current = `loan-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      scrollToFormTop();
    } catch {
      setSubmitError(
        'Network error while saving your loan application. Your details have been kept—please try again.'
      );
      scrollToFormTop();
    } finally {
      setIsSubmitting(false);
    }
  };

  // Existing Loans Management (Section 3B)
  const addExistingLoan = () => {
    setFormData((prev) => ({
      ...prev,
      existingLoans: [
        ...prev.existingLoans,
        {
          id: `ex-loan-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          type: '',
          amount: '',
          balance: '',
        },
      ],
    }));
  };

  const updateExistingLoan = (
    id: string,
    field: keyof Omit<ExistingLoanRow, 'id'>,
    value: string
  ) => {
    setFormData((prev) => ({
      ...prev,
      existingLoans: prev.existingLoans.map((row) =>
        row.id === id ? { ...row, [field]: value } : row
      ),
    }));
  };

  const removeExistingLoan = (id: string) => {
    setFormData((prev) => ({
      ...prev,
      existingLoans: prev.existingLoans.filter((row) => row.id !== id),
    }));
  };

  // Personal Credit References Management (Section 4A)
  const handleAddReference = () => {
    setFormData((prev) => ({
      ...prev,
      references: [
        ...prev.references,
        {
          id: `ref-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          fullName: '',
          relationship: '',
          telephone: '',
          occupation: '',
        },
      ],
    }));
  };

  const handleUpdateReference = (
    id: string,
    field: keyof Omit<CreditReferenceEntry, 'id'>,
    value: string
  ) => {
    setFormData((prev) => ({
      ...prev,
      references: prev.references.map((row) =>
        row.id === id ? { ...row, [field]: value } : row
      ),
    }));
    const errKey = `ref-${id}-${field}`;
    if (stepErrors[errKey]) {
      setStepErrors((prev) => {
        const next = { ...prev };
        delete next[errKey];
        return next;
      });
    }
  };

  const handleRemoveReference = (id: string) => {
    setFormData((prev) => {
      if (prev.references.length <= 2) return prev;
      return {
        ...prev,
        references: prev.references.filter((row) => row.id !== id),
      };
    });
  };

  // Collateral / Security Management (Section 4B)
  const handleAddCollateral = () => {
    setFormData((prev) => ({
      ...prev,
      collateral: [
        ...prev.collateral,
        {
          id: `col-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          description: '',
          estimatedValue: '',
        },
      ],
    }));
  };

  const handleUpdateCollateral = (
    id: string,
    field: keyof Omit<CollateralRow, 'id'>,
    value: string
  ) => {
    setFormData((prev) => ({
      ...prev,
      collateral: prev.collateral.map((row) =>
        row.id === id ? { ...row, [field]: value } : row
      ),
    }));
  };

  const handleRemoveCollateral = (id: string) => {
    setFormData((prev) => {
      if (prev.collateral.length <= 1) return prev;
      return {
        ...prev,
        collateral: prev.collateral.filter((row) => row.id !== id),
      };
    });
  };

  // Document File Handler
  const handleDocFileSelect = (
    target: 'nationalIdFront' | 'nationalIdBack' | 'payslipDoc',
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
      updateField(target, {
        name: file.name,
        previewUrl,
        type: file.type,
      });
    };
    reader.readAsDataURL(file);
  };

  // Camera Handlers
  const openLiveCamera = async () => {
    setCameraError(null);
    setCapturedPreview(null);
    setIsCameraModalOpen(true);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError('Camera API is unavailable on this browser. You can upload a clear photo instead.');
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
        'Camera access was denied or no camera was detected. You may upload a clear face photo instead.'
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
      {/* 1. HERO BANNER (Follows exact KYC / Membership page heading design without logos) */}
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
            <span className="text-[#008CFF] font-semibold">Loan Application</span>
          </nav>

          {/* Hero Title & Subtitle */}
          <div className="max-w-xl space-y-2.5">
            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-black leading-[1.06] font-heading tracking-tight">
              <span className="block text-[#071B35]">Loan Application</span>
              <span className="block text-[#008CFF]">Form</span>
            </h1>
            <p className="text-xs sm:text-sm md:text-[15px] text-[#071B35] font-medium leading-relaxed">
              Apply for a loan with Polymed SACCO by completing the form below.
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

          <div className="grid grid-cols-4 relative z-10">
            {STEPS.map((step) => {
              const isCompleted = isSubmitted || step.number <= maxCompletedStep;
              const isActive =
                isCompleted ||
                (!isSubmitted && currentStep === step.number) ||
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
          /* FINAL CONFIRMATION SCREEN (Exact KYC confirmation design) */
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
                Loan Application Submitted Successfully!
              </h2>
              <div className="w-28 h-1 bg-[#008CFF] mx-auto rounded-full mt-3" />
            </div>

            {/* Thank you & Review Message */}
            <p className="text-sm sm:text-[15.5px] font-medium text-[#071B35] leading-relaxed max-w-xl mx-auto">
              Thank you! Your loan application has been received by{' '}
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
          <form onSubmit={handleSubmitLoanApplication} noValidate className="space-y-5">
            <div className="bg-white rounded-2xl border border-[#CBE0F5] shadow-md overflow-hidden">
              {/* Step Blue Banner Header */}
              <div className="bg-gradient-to-r from-[#007BFF] to-[#008CFF] text-white px-5 sm:px-6 py-3.5 flex items-center gap-3">
                {currentStep === 1 && <User className="w-5 h-5 stroke-[2.2] shrink-0" />}
                {currentStep === 2 && <Briefcase className="w-5 h-5 stroke-[2.2] shrink-0" />}
                {currentStep === 3 && <FileText className="w-5 h-5 stroke-[2.2] shrink-0" />}
                {currentStep === 4 && <Users className="w-5 h-5 stroke-[2.2] shrink-0" />}
                <h2 className="text-base sm:text-lg font-extrabold font-heading tracking-tight">
                  {currentStep === 1 && 'Step 1: Applicant Information'}
                  {currentStep === 2 && 'Step 2: Employment Details'}
                  {currentStep === 3 && 'Step 3: Loan Details'}
                  {currentStep === 4 && 'Step 4: References & Declaration'}
                </h2>
              </div>

              {/* Global Validation / Submission Error Banner */}
              {(Object.keys(stepErrors).length > 0 || submitError) && (
                <div className="mx-5 sm:mx-6 mt-5 p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2.5 text-xs sm:text-sm text-rose-700 font-medium">
                  <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                  <span>{submitError || Object.values(stepErrors)[0]}</span>
                </div>
              )}

              {/* ==================== STEP 1: APPLICANT INFORMATION ==================== */}
              {currentStep === 1 && (
                <div className="p-4 sm:p-6 space-y-6">
                  {/* A. Personal Details */}
                  <div className="border border-[#CBE0F5] rounded-xl overflow-hidden">
                    <div className="bg-[#CCE5FA] px-4 py-2 text-sm sm:text-base font-extrabold text-[#071B35]">
                      A. Personal Details
                    </div>
                    <div className="p-2.5 sm:p-3 space-y-1">
                      {/* Row 1: Title */}
                      <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-1.5 md:gap-3 px-3 py-1.5 rounded-lg bg-[#E3F0FC]">
                        <label
                          htmlFor="loan-title"
                          className="md:col-span-3 text-xs sm:text-sm font-bold text-[#071B35] flex items-center justify-between"
                        >
                          <span>
                            Title <span className="text-red-500">*</span>
                          </span>
                          <span className="hidden md:inline font-bold text-slate-600">:</span>
                        </label>
                        <div className="md:col-span-9">
                          <select
                            id="loan-title"
                            value={formData.title}
                            onChange={(e) => updateField('title', e.target.value)}
                            className={`w-full px-3 py-1.5 rounded-lg border text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#008CFF]/25 ${
                              stepErrors.title
                                ? 'border-rose-400'
                                : 'border-[#8FC0EB] focus:border-[#008CFF]'
                            }`}
                          >
                            <option value="">Select title</option>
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
                      <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-1.5 md:gap-3 px-3 py-1.5 rounded-lg bg-white">
                        <label
                          htmlFor="loan-firstNames"
                          className="md:col-span-3 text-xs sm:text-sm font-bold text-[#071B35] flex items-center justify-between"
                        >
                          <span>
                            First Name <span className="text-red-500">*</span>
                          </span>
                          <span className="hidden md:inline font-bold text-slate-600">:</span>
                        </label>
                        <div className="md:col-span-9">
                          <input
                            id="loan-firstNames"
                            type="text"
                            value={formData.firstNames}
                            onChange={(e) => updateField('firstNames', e.target.value)}
                            placeholder="Enter first name"
                            className={`w-full px-3 py-1.5 rounded-lg border text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#008CFF]/25 ${
                              stepErrors.firstNames
                                ? 'border-rose-400'
                                : 'border-[#8FC0EB] focus:border-[#008CFF]'
                            }`}
                          />
                        </div>
                      </div>

                      {/* Row 3: Surname */}
                      <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-1.5 md:gap-3 px-3 py-1.5 rounded-lg bg-[#E3F0FC]">
                        <label
                          htmlFor="loan-surname"
                          className="md:col-span-3 text-xs sm:text-sm font-bold text-[#071B35] flex items-center justify-between"
                        >
                          <span>
                            Surname <span className="text-red-500">*</span>
                          </span>
                          <span className="hidden md:inline font-bold text-slate-600">:</span>
                        </label>
                        <div className="md:col-span-9">
                          <input
                            id="loan-surname"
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

                      {/* Row 4: Gender */}
                      <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-1.5 md:gap-3 px-3 py-1.5 rounded-lg bg-white">
                        <span className="md:col-span-3 text-xs sm:text-sm font-bold text-[#071B35] flex items-center justify-between">
                          <span>
                            Gender <span className="text-red-500">*</span>
                          </span>
                          <span className="hidden md:inline font-bold text-slate-600">:</span>
                        </span>
                        <div className="md:col-span-9 flex flex-wrap items-center gap-6 py-0.5">
                          {(['Male', 'Female'] as const).map((option) => (
                            <label
                              key={option}
                              className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#071B35] cursor-pointer"
                            >
                              <input
                                type="radio"
                                name="loanGender"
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

                      {/* Row 5: Date of Birth */}
                      <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-1.5 md:gap-3 px-3 py-1.5 rounded-lg bg-[#E3F0FC]">
                        <label
                          htmlFor="loan-dob"
                          className="md:col-span-3 text-xs sm:text-sm font-bold text-[#071B35] flex items-center justify-between"
                        >
                          <span>
                            Date of Birth <span className="text-red-500">*</span>
                          </span>
                          <span className="hidden md:inline font-bold text-slate-600">:</span>
                        </label>
                        <div className="md:col-span-9">
                          <MaskedDateInput
                            id="loan-dob"
                            value={formData.dateOfBirth}
                            onChange={(maskedValue) => updateField('dateOfBirth', maskedValue)}
                            hasError={Boolean(stepErrors.dateOfBirth)}
                          />
                        </div>
                      </div>

                      {/* Row 6: Marital Status */}
                      <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-1.5 md:gap-3 px-3 py-1.5 rounded-lg bg-white">
                        <label
                          htmlFor="loan-maritalStatus"
                          className="md:col-span-3 text-xs sm:text-sm font-bold text-[#071B35] flex items-center justify-between"
                        >
                          <span>
                            Marital Status <span className="text-red-500">*</span>
                          </span>
                          <span className="hidden md:inline font-bold text-slate-600">:</span>
                        </label>
                        <div className="md:col-span-9">
                          <select
                            id="loan-maritalStatus"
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
                            <option value="Widowed">Widowed</option>
                            <option value="Divorced">Divorced</option>
                          </select>
                        </div>
                      </div>

                      {/* Row 7: Nationality */}
                      <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-1.5 md:gap-3 px-3 py-1.5 rounded-lg bg-[#E3F0FC]">
                        <span className="md:col-span-3 text-xs sm:text-sm font-bold text-[#071B35] flex items-center justify-between">
                          <span>
                            Nationality <span className="text-red-500">*</span>
                          </span>
                          <span className="hidden md:inline font-bold text-slate-600">:</span>
                        </span>
                        <div className="md:col-span-9 flex flex-wrap items-center gap-6 py-0.5">
                          {(['Malawian', 'Non-Malawian'] as const).map((option) => (
                            <label
                              key={option}
                              className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#071B35] cursor-pointer"
                            >
                              <input
                                type="radio"
                                name="loanNationalityType"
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

                      {/* Conditional Row: Specify Nationality */}
                      {formData.nationalityType === 'Non-Malawian' && (
                        <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-1.5 md:gap-3 px-3 py-1.5 rounded-lg bg-white">
                          <label
                            htmlFor="loan-otherNationality"
                            className="md:col-span-3 text-xs sm:text-sm font-bold text-[#071B35] flex items-center justify-between"
                          >
                            <span>
                              Specify Nationality <span className="text-red-500">*</span>
                            </span>
                            <span className="hidden md:inline font-bold text-slate-600">:</span>
                          </label>
                          <div className="md:col-span-9">
                            <input
                              id="loan-otherNationality"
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

                      {/* Row 8: National ID Number */}
                      <div
                        className={`grid grid-cols-1 md:grid-cols-12 items-center gap-1.5 md:gap-3 px-3 py-1.5 rounded-lg ${
                          formData.nationalityType === 'Non-Malawian'
                            ? 'bg-[#E3F0FC]'
                            : 'bg-white'
                        }`}
                      >
                        <label
                          htmlFor="loan-nationalIdNumber"
                          className="md:col-span-3 text-xs sm:text-sm font-bold text-[#071B35] flex items-center justify-between"
                        >
                          <span>National ID No.</span>
                          <span className="hidden md:inline font-bold text-slate-600">:</span>
                        </label>
                        <div className="md:col-span-9">
                          <input
                            id="loan-nationalIdNumber"
                            type="text"
                            value={formData.nationalIdNumber}
                            onChange={(e) => updateField('nationalIdNumber', e.target.value)}
                            placeholder="Enter National ID number"
                            className="w-full px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/25"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* B. Contact Details */}
                  <div className="border border-[#CBE0F5] rounded-xl overflow-hidden">
                    <div className="bg-[#CCE5FA] px-4 py-2 text-sm sm:text-base font-extrabold text-[#071B35]">
                      B. Contact Details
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
                                : 'border-[#8FC0EB] focus:border-[#008CFF]'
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
                                : 'border-[#8FC0EB] focus:border-[#008CFF]'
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
                                : 'border-[#8FC0EB] focus:border-[#008CFF]'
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
                            className="flex-1 px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/30"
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
                            className="flex-1 px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/30"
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
                            className="flex-1 px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/30"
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
                                : 'border-[#8FC0EB] focus:border-[#008CFF]'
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
                                : 'border-[#8FC0EB] focus:border-[#008CFF]'
                            }`}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ==================== STEP 2: EMPLOYMENT DETAILS ==================== */}
              {currentStep === 2 && (
                <div className="p-4 sm:p-6 space-y-6">
                  <div className="border border-[#CBE0F5] rounded-xl overflow-hidden">
                    <div className="bg-[#CCE5FA] px-4 py-2 text-sm sm:text-base font-extrabold text-[#071B35]">
                      A. Employment Details
                    </div>
                    <div className="p-3 sm:p-4 space-y-1.5">
                      {/* Row 1: Employment Status */}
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
                                name="loanEmploymentStatus"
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
                                      name="loanEmploymentType"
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
                                  htmlFor="loan-employmentNo"
                                  className="sm:w-48 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                                >
                                  Employment Number <span className="text-red-500">*</span>
                                </label>
                                <span className="hidden sm:inline font-bold text-slate-600">:</span>
                                <input
                                  id="loan-employmentNo"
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
                                htmlFor="loan-designation"
                                className="sm:w-44 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                              >
                                Designation / Job Title
                              </label>
                              <span className="hidden sm:inline font-bold text-slate-600">:</span>
                              <input
                                id="loan-designation"
                                type="text"
                                value={formData.designation}
                                onChange={(e) => updateField('designation', e.target.value)}
                                placeholder="Enter designation or job title"
                                className="flex-1 px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/25"
                              />
                            </div>
                            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                              <label
                                htmlFor="loan-employerName"
                                className="sm:w-48 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                              >
                                Company / Organisation Name
                              </label>
                              <span className="hidden sm:inline font-bold text-slate-600">:</span>
                              <input
                                id="loan-employerName"
                                type="text"
                                value={formData.employerName}
                                onChange={(e) => updateField('employerName', e.target.value)}
                                placeholder="Enter company or organisation"
                                className="flex-1 px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/25"
                              />
                            </div>
                          </div>

                          {/* Row 4 */}
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 px-2.5 py-2 rounded-lg bg-[#F1F6FC]">
                            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                              <label
                                htmlFor="loan-employerAddress"
                                className="sm:w-44 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                              >
                                Employer&apos;s Address
                              </label>
                              <span className="hidden sm:inline font-bold text-slate-600">:</span>
                              <input
                                id="loan-employerAddress"
                                type="text"
                                value={formData.employerAddress}
                                onChange={(e) => updateField('employerAddress', e.target.value)}
                                placeholder="Enter employer's address"
                                className="flex-1 px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/25"
                              />
                            </div>
                            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                              <label
                                htmlFor="loan-employerTel"
                                className="sm:w-48 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                              >
                                Employer&apos;s Telephone Number
                              </label>
                              <span className="hidden sm:inline font-bold text-slate-600">:</span>
                              <input
                                id="loan-employerTel"
                                type="tel"
                                value={formData.employerTel}
                                onChange={(e) => updateField('employerTel', e.target.value)}
                                placeholder="Enter telephone number"
                                className="flex-1 px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/25"
                              />
                            </div>
                          </div>

                          {/* Row 5 */}
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 px-2.5 py-2 rounded-lg bg-white">
                            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                              <label
                                htmlFor="loan-employerBusiness"
                                className="sm:w-44 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                              >
                                Industry / Sector of Employer
                              </label>
                              <span className="hidden sm:inline font-bold text-slate-600">:</span>
                              <input
                                id="loan-employerBusiness"
                                type="text"
                                value={formData.employerBusiness}
                                onChange={(e) => updateField('employerBusiness', e.target.value)}
                                placeholder="Enter industry or sector"
                                className="flex-1 px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/25"
                              />
                            </div>
                            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                              <label
                                htmlFor="loan-employmentStartDate"
                                className="sm:w-48 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                              >
                                Employment Start Date
                              </label>
                              <span className="hidden sm:inline font-bold text-slate-600">:</span>
                              <MaskedDateInput
                                id="loan-employmentStartDate"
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
                                htmlFor="loan-currency"
                                className="sm:w-44 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                              >
                                Currency
                              </label>
                              <span className="hidden sm:inline font-bold text-slate-600">:</span>
                              <select
                                id="loan-currency"
                                value={formData.currency}
                                onChange={(e) => updateField('currency', e.target.value)}
                                className="flex-1 px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white font-semibold text-[#071B35] focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/25"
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
                                htmlFor="loan-grossSalary"
                                className="sm:w-48 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                              >
                                Gross Salary
                              </label>
                              <span className="hidden sm:inline font-bold text-slate-600">:</span>
                              <input
                                id="loan-grossSalary"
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
                                htmlFor="loan-sourceOfFunds"
                                className="sm:w-44 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                              >
                                Source of Funds / Income
                              </label>
                              <span className="hidden sm:inline font-bold text-slate-600">:</span>
                              <input
                                id="loan-sourceOfFunds"
                                type="text"
                                value={formData.sourceOfFunds}
                                onChange={(e) => updateField('sourceOfFunds', e.target.value)}
                                placeholder="Enter source of funds or income"
                                className="flex-1 px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/25"
                              />
                            </div>
                            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                              <label
                                htmlFor="loan-typeOfBusiness"
                                className="sm:w-48 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                              >
                                Type of Business
                              </label>
                              <span className="hidden sm:inline font-bold text-slate-600">:</span>
                              <input
                                id="loan-typeOfBusiness"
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
                                htmlFor="loan-netMonthlyIncome"
                                className="sm:w-44 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                              >
                                Net Monthly Income
                              </label>
                              <span className="hidden sm:inline font-bold text-slate-600">:</span>
                              <input
                                id="loan-netMonthlyIncome"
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

              {/* ==================== STEP 3: LOAN DETAILS ==================== */}
              {currentStep === 3 && (
                <div className="p-4 sm:p-6 space-y-6">
                  {/* A. Loans Information (Read-only) */}
                  <div className="border border-[#CBE0F5] rounded-xl overflow-hidden">
                    <div className="bg-[#CCE5FA] px-4 py-2 text-sm sm:text-base font-extrabold text-[#071B35]">
                      A. Loans Information
                    </div>
                    <div className="p-3 sm:p-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                        {LOAN_INFO_OPTIONS.map((option) => {
                          const [loanName, interestRate] = option.split(' at ');
                          return (
                            <div
                              key={option}
                              className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg border bg-[#E9F3FC] border-[#D3E6F9] text-[#071B35]"
                            >
                              <span className="text-xs sm:text-[13px] font-bold leading-snug">
                                {loanName}
                              </span>
                              {interestRate && (
                                <span className="text-xs sm:text-[13px] font-extrabold text-[#007BFF] tabular-nums shrink-0 leading-snug">
                                  {interestRate}
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* B. SACCO Account Details (All fields OPTIONAL) */}
                  <div className="border border-[#CBE0F5] rounded-xl overflow-hidden">
                    <div className="bg-[#CCE5FA] px-4 py-2 text-sm sm:text-base font-extrabold text-[#071B35]">
                      B. SACCO Account Details
                    </div>
                    <div className="p-3 sm:p-4 space-y-2.5">
                      {/* Shares, Savings, Fixed Savings */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 px-2.5 py-2 rounded-lg bg-white">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                          <label
                            htmlFor="loan-shares"
                            className="sm:w-24 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                          >
                            Shares
                          </label>
                          <span className="hidden sm:inline font-bold text-slate-600">:</span>
                          <input
                            id="loan-shares"
                            type="text"
                            value={formData.shares}
                            onChange={(e) => updateField('shares', e.target.value)}
                            placeholder="Enter shares amount"
                            className="flex-1 min-w-0 px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/25"
                          />
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                          <label
                            htmlFor="loan-savings"
                            className="sm:w-24 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                          >
                            Savings
                          </label>
                          <span className="hidden sm:inline font-bold text-slate-600">:</span>
                          <input
                            id="loan-savings"
                            type="text"
                            value={formData.savings}
                            onChange={(e) => updateField('savings', e.target.value)}
                            placeholder="Enter savings amount"
                            className="flex-1 min-w-0 px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/25"
                          />
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                          <label
                            htmlFor="loan-fixedSavings"
                            className="sm:w-28 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                          >
                            Fixed Savings
                          </label>
                          <span className="hidden sm:inline font-bold text-slate-600">:</span>
                          <input
                            id="loan-fixedSavings"
                            type="text"
                            value={formData.fixedSavings}
                            onChange={(e) => updateField('fixedSavings', e.target.value)}
                            placeholder="Enter fixed savings amount"
                            className="flex-1 min-w-0 px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/25"
                          />
                        </div>
                      </div>

                      {/* Subheader: Existing Loans (if any) */}
                      <div className="bg-[#D4EAFB] px-3 py-1.5 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <span className="text-xs sm:text-[13px] font-extrabold text-[#071B35]">
                          Existing Loans (if any)
                        </span>
                        <button
                          type="button"
                          onClick={addExistingLoan}
                          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#008CFF] hover:bg-[#007BFF] text-white text-xs font-bold transition-colors cursor-pointer shrink-0 self-start sm:self-auto"
                        >
                          <PlusCircle className="w-3.5 h-3.5" />
                          <span>Add Existing Loan</span>
                        </button>
                      </div>

                      {/* Dynamic Existing Loan Rows */}
                      {formData.existingLoans.length > 0 && (
                        <div className="space-y-1.5">
                          {formData.existingLoans.map((loanRow, idx) => (
                            <div
                              key={loanRow.id}
                              className={`grid grid-cols-1 lg:grid-cols-12 gap-3 px-2.5 py-2 rounded-lg items-center ${
                                idx % 2 === 0 ? 'bg-white' : 'bg-[#F1F6FC]'
                              }`}
                            >
                              <div className="lg:col-span-1 text-xs sm:text-[13px] font-extrabold text-[#071B35]">
                                Loan {idx + 1}
                              </div>

                              <div className="lg:col-span-4 flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                                <label
                                  htmlFor={`existing-loan-type-${loanRow.id}`}
                                  className="sm:w-20 lg:w-auto whitespace-nowrap text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                                >
                                  Loan Type
                                </label>
                                <span className="hidden sm:inline font-bold text-slate-600">:</span>
                                <select
                                  id={`existing-loan-type-${loanRow.id}`}
                                  value={loanRow.type}
                                  onChange={(e) =>
                                    updateExistingLoan(loanRow.id, 'type', e.target.value)
                                  }
                                  className="flex-1 min-w-0 px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/25"
                                >
                                  <option value="">Select loan type</option>
                                  {LOAN_TYPE_DROPDOWN_OPTIONS.map((t) => (
                                    <option key={t} value={t}>
                                      {t}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              <div className="lg:col-span-3 flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                                <label
                                  htmlFor={`existing-loan-amount-${loanRow.id}`}
                                  className="sm:w-16 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                                >
                                  Amount
                                </label>
                                <span className="hidden sm:inline font-bold text-slate-600">:</span>
                                <input
                                  id={`existing-loan-amount-${loanRow.id}`}
                                  type="number"
                                  inputMode="decimal"
                                  min="0"
                                  step="any"
                                  value={loanRow.amount}
                                  onChange={(e) =>
                                    updateExistingLoan(loanRow.id, 'amount', e.target.value)
                                  }
                                  placeholder="Enter amount"
                                  className="flex-1 min-w-0 px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/25"
                                />
                              </div>

                              <div className="lg:col-span-3 flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                                <label
                                  htmlFor={`existing-loan-balance-${loanRow.id}`}
                                  className="sm:w-16 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                                >
                                  Balance
                                </label>
                                <span className="hidden sm:inline font-bold text-slate-600">:</span>
                                <input
                                  id={`existing-loan-balance-${loanRow.id}`}
                                  type="number"
                                  inputMode="decimal"
                                  min="0"
                                  step="any"
                                  value={loanRow.balance}
                                  onChange={(e) =>
                                    updateExistingLoan(loanRow.id, 'balance', e.target.value)
                                  }
                                  placeholder="Enter balance"
                                  className="flex-1 min-w-0 px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/25"
                                />
                              </div>

                              <div className="lg:col-span-1 flex justify-end">
                                <button
                                  type="button"
                                  onClick={() => removeExistingLoan(loanRow.id)}
                                  aria-label={`Delete existing loan ${idx + 1}`}
                                  className="inline-flex items-center justify-center gap-1.5 px-3 lg:px-0 lg:w-8 h-8 rounded-lg border border-rose-300 text-rose-500 hover:bg-rose-50 text-xs font-bold transition-colors cursor-pointer shrink-0"
                                >
                                  <Trash2 className="w-4 h-4" />
                                  <span className="lg:hidden">Delete</span>
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* C. Loan Applied Details (All fields OPTIONAL) */}
                  <div className="border border-[#CBE0F5] rounded-xl overflow-hidden">
                    <div className="bg-[#CCE5FA] px-4 py-2 text-sm sm:text-base font-extrabold text-[#071B35]">
                      C. Loan Applied Details
                    </div>
                    <div className="p-3 sm:p-4 space-y-2">
                      {/* Row 1 */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 px-2.5 py-2 rounded-lg bg-white">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                          <label
                            htmlFor="loan-appliedLoanType"
                            className="sm:w-44 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                          >
                            Loan Type
                          </label>
                          <span className="hidden sm:inline font-bold text-slate-600">:</span>
                          <select
                            id="loan-appliedLoanType"
                            value={formData.appliedLoanType}
                            onChange={(e) => updateField('appliedLoanType', e.target.value)}
                            className="flex-1 px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/25"
                          >
                            <option value="">Select loan type</option>
                            {LOAN_TYPE_DROPDOWN_OPTIONS.map((t) => (
                              <option key={t} value={t}>
                                {t}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                          <label
                            htmlFor="loan-appliedLoanAmount"
                            className="sm:w-40 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                          >
                            Loan Amount
                          </label>
                          <span className="hidden sm:inline font-bold text-slate-600">:</span>
                          <input
                            id="loan-appliedLoanAmount"
                            type="text"
                            value={formData.appliedLoanAmount}
                            onChange={(e) => updateField('appliedLoanAmount', e.target.value)}
                            placeholder="Enter loan amount"
                            className="flex-1 px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/25"
                          />
                        </div>
                      </div>

                      {/* Row 2 */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 px-2.5 py-2 rounded-lg bg-[#F1F6FC]">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                          <label
                            htmlFor="loan-interestRate"
                            className="sm:w-44 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                          >
                            Interest Rate
                          </label>
                          <span className="hidden sm:inline font-bold text-slate-600">:</span>
                          <input
                            id="loan-interestRate"
                            type="text"
                            value={formData.interestRate}
                            onChange={(e) => updateField('interestRate', e.target.value)}
                            placeholder="Enter interest rate"
                            className="flex-1 px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/25"
                          />
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                          <label
                            htmlFor="loan-period"
                            className="sm:w-40 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                          >
                            Period
                          </label>
                          <span className="hidden sm:inline font-bold text-slate-600">:</span>
                          <input
                            id="loan-period"
                            type="text"
                            value={formData.period}
                            onChange={(e) => updateField('period', e.target.value)}
                            placeholder="Enter period (e.g. 12 months)"
                            className="flex-1 px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/25"
                          />
                        </div>
                      </div>

                      {/* Row 3 */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 px-2.5 py-2 rounded-lg bg-white">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                          <label
                            htmlFor="loan-monthlyDeduction"
                            className="sm:w-44 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                          >
                            Monthly Deduction
                          </label>
                          <span className="hidden sm:inline font-bold text-slate-600">:</span>
                          <input
                            id="loan-monthlyDeduction"
                            type="text"
                            value={formData.monthlyDeduction}
                            onChange={(e) => updateField('monthlyDeduction', e.target.value)}
                            placeholder="Enter monthly deduction"
                            className="flex-1 px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/25"
                          />
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                          <label
                            htmlFor="loan-paymentMode"
                            className="sm:w-40 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                          >
                            Payment Mode
                          </label>
                          <span className="hidden sm:inline font-bold text-slate-600">:</span>
                          <select
                            id="loan-paymentMode"
                            value={formData.paymentMode}
                            onChange={(e) => updateField('paymentMode', e.target.value)}
                            className="flex-1 px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/25"
                          >
                            <option value="">Select payment mode</option>
                            {PAYMENT_MODE_OPTIONS.map((m) => (
                              <option key={m} value={m}>
                                {m}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Row 4 */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 px-2.5 py-2 rounded-lg bg-[#F1F6FC]">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                          <label
                            htmlFor="loan-totalRepayment"
                            className="sm:w-44 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                          >
                            Total Amount To Be Repaid
                          </label>
                          <span className="hidden sm:inline font-bold text-slate-600">:</span>
                          <input
                            id="loan-totalRepayment"
                            type="text"
                            value={formData.totalRepayment}
                            onChange={(e) => updateField('totalRepayment', e.target.value)}
                            placeholder="Enter total amount to be repaid"
                            className="flex-1 px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/25"
                          />
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                          <label
                            htmlFor="loan-maturityDate"
                            className="sm:w-40 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                          >
                            Maturity Date
                          </label>
                          <span className="hidden sm:inline font-bold text-slate-600">:</span>
                          <MaskedDateInput
                            id="loan-maturityDate"
                            value={formData.maturityDate}
                            onChange={(maskedValue) => updateField('maturityDate', maskedValue)}
                            hasError={Boolean(stepErrors.maturityDate)}
                          />
                        </div>
                      </div>

                      {/* Bottom Fee Summary Bar */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                        <div className="bg-[#D9ECFD] border border-[#CBE0F5] rounded-lg px-4 py-2 flex items-center justify-between text-xs sm:text-[13px] font-extrabold text-[#071B35]">
                          <span>Loan Processing Fee :</span>
                          <span className="text-[#007BFF] font-black">4.5%</span>
                        </div>
                        <div className="bg-[#D9ECFD] border border-[#CBE0F5] rounded-lg px-4 py-2 flex items-center justify-between text-xs sm:text-[13px] font-extrabold text-[#071B35]">
                          <span>Loan Recovery Fee :</span>
                          <span className="text-[#007BFF] font-black">4.5%</span>
                        </div>
                        <div className="bg-[#D9ECFD] border border-[#CBE0F5] rounded-lg px-4 py-2 flex items-center justify-between text-xs sm:text-[13px] font-extrabold text-[#071B35]">
                          <span>Shares Recover Fee :</span>
                          <span className="text-[#007BFF] font-black">10%</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* D. Payment Options */}
                  <div className="border border-[#CBE0F5] rounded-xl overflow-hidden">
                    <div className="bg-[#CCE5FA] px-4 py-2 text-sm sm:text-base font-extrabold text-[#071B35]">
                      D. Payment Options
                    </div>
                    <div className="p-3 sm:p-4 space-y-2">
                      {/* Radio Row: BANK, TNM Mpamba, Airtel Money */}
                      <div className="px-2.5 py-2 rounded-lg bg-white flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                        <span className="sm:w-36 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0">
                          Payment Option <span className="text-red-500">*</span>
                        </span>
                        <span className="hidden sm:inline font-bold text-slate-600">:</span>
                        <div className="flex flex-wrap items-center gap-6 sm:gap-10">
                          {(['BANK', 'TNM Mpamba', 'Airtel Money'] as const).map((option) => (
                            <label
                              key={option}
                              className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#071B35] cursor-pointer"
                            >
                              <input
                                type="radio"
                                name="loanPaymentOption"
                                value={option}
                                checked={formData.paymentOption === option}
                                onChange={() => {
                                  updateField('paymentOption', option);
                                  setStepErrors((prev) => {
                                    const next = { ...prev };
                                    delete next.bankName;
                                    delete next.bankAccountNo;
                                    delete next.bankBranch;
                                    delete next.mobileMoneyNumber;
                                    return next;
                                  });
                                }}
                                className="w-4 h-4 accent-[#008CFF] cursor-pointer"
                              />
                              <span>{option}</span>
                            </label>
                          ))}
                        </div>
                      </div>

                      {formData.paymentOption === 'BANK' ? (
                        <>
                          {/* BANK Row 1 */}
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 px-2.5 py-2 rounded-lg bg-[#F1F6FC]">
                            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                              <label
                                htmlFor="loan-bankName"
                                className="sm:w-36 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                              >
                                Name of Bank <span className="text-red-500">*</span>
                              </label>
                              <span className="hidden sm:inline font-bold text-slate-600">:</span>
                              <input
                                id="loan-bankName"
                                type="text"
                                value={formData.bankName}
                                onChange={(e) => updateField('bankName', e.target.value)}
                                placeholder="Enter name of bank"
                                className={`flex-1 px-3 py-1.5 rounded-lg border text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#008CFF]/25 ${
                                  stepErrors.bankName
                                    ? 'border-rose-400'
                                    : 'border-[#8FC0EB] focus:border-[#008CFF]'
                                }`}
                              />
                            </div>

                            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                              <label
                                htmlFor="loan-bankAccountNo"
                                className="sm:w-32 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                              >
                                Account No. <span className="text-red-500">*</span>
                              </label>
                              <span className="hidden sm:inline font-bold text-slate-600">:</span>
                              <input
                                id="loan-bankAccountNo"
                                type="text"
                                value={formData.bankAccountNo}
                                onChange={(e) => updateField('bankAccountNo', e.target.value)}
                                placeholder="Enter account number"
                                className={`flex-1 px-3 py-1.5 rounded-lg border text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#008CFF]/25 ${
                                  stepErrors.bankAccountNo
                                    ? 'border-rose-400'
                                    : 'border-[#8FC0EB] focus:border-[#008CFF]'
                                }`}
                              />
                            </div>
                          </div>

                          {/* BANK Row 2 */}
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 px-2.5 py-2 rounded-lg bg-white">
                            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                              <label
                                htmlFor="loan-bankBranch"
                                className="sm:w-36 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                              >
                                Branch <span className="text-red-500">*</span>
                              </label>
                              <span className="hidden sm:inline font-bold text-slate-600">:</span>
                              <input
                                id="loan-bankBranch"
                                type="text"
                                value={formData.bankBranch}
                                onChange={(e) => updateField('bankBranch', e.target.value)}
                                placeholder="Enter branch"
                                className={`flex-1 px-3 py-1.5 rounded-lg border text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#008CFF]/25 ${
                                  stepErrors.bankBranch
                                    ? 'border-rose-400'
                                    : 'border-[#8FC0EB] focus:border-[#008CFF]'
                                }`}
                              />
                            </div>
                          </div>
                        </>
                      ) : (
                        <div className="space-y-3 pt-1">
                          {/* Mobile Money Number (+265 prefix) */}
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 px-2.5 py-2 rounded-lg bg-[#F1F6FC]">
                            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                              <label
                                htmlFor="loan-mobileMoneyNumber"
                                className="sm:w-36 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                              >
                                {formData.paymentOption} No. <span className="text-red-500">*</span>
                              </label>
                              <span className="hidden sm:inline font-bold text-slate-600">:</span>
                              <div
                                className={`flex-1 flex items-center rounded-lg border bg-white overflow-hidden focus-within:ring-2 focus-within:ring-[#008CFF]/25 ${
                                  stepErrors.mobileMoneyNumber
                                    ? 'border-rose-400'
                                    : 'border-[#8FC0EB] focus-within:border-[#008CFF]'
                                }`}
                              >
                                <span className="px-3 py-1.5 bg-[#E3F1FD] border-r border-[#CBE0F5] text-xs sm:text-sm font-extrabold text-[#071B35] select-none shrink-0">
                                  +265
                                </span>
                                <input
                                  id="loan-mobileMoneyNumber"
                                  type="tel"
                                  inputMode="numeric"
                                  value={formData.mobileMoneyNumber}
                                  onChange={(e) =>
                                    updateField(
                                      'mobileMoneyNumber',
                                      e.target.value.replace(/[^\d\s]/g, '')
                                    )
                                  }
                                  placeholder="e.g. 888123456"
                                  className="flex-1 px-3 py-1.5 text-xs sm:text-sm bg-white focus:outline-none"
                                />
                              </div>
                            </div>
                          </div>

                          {/* Important Mobile Money Verification Warning */}
                          <div className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 sm:p-4">
                            <div className="space-y-1 text-left">
                              <h4 className="text-xs sm:text-sm font-extrabold text-amber-900">
                                Important: Please Verify Your Mobile Number
                              </h4>
                              <p className="text-xs sm:text-[13px] text-amber-900/90 leading-relaxed font-medium">
                                Please ensure that you enter the correct mobile money number.
                                Double-check every digit before submitting. Polymed SACCO will not
                                be held responsible for payments sent to an incorrect number due to
                                errors or omitted digits provided by the applicant.
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* ==================== STEP 4: REFERENCES & DECLARATION ==================== */}
              {currentStep === 4 && (
                <div className="p-4 sm:p-6 space-y-6">
                  {/* A. Personal Credit References (At least two) */}
                  <div className="border border-[#CBE0F5] rounded-xl overflow-hidden">
                    <div className="bg-[#CCE5FA] px-4 py-2 text-sm sm:text-base font-extrabold text-[#071B35]">
                      A. Personal Credit References (At least two)
                    </div>
                    <div className="p-3 sm:p-4 space-y-4">
                      {formData.references.map((refEntry, idx) => (
                        <div
                          key={refEntry.id}
                          className="border border-[#D5E7F8] rounded-xl overflow-hidden bg-white"
                        >
                          <div className="bg-[#EDF5FD] px-3.5 py-2 flex items-center justify-between border-b border-[#D5E7F8]">
                            <span className="text-xs sm:text-sm font-extrabold text-[#071B35]">
                              Reference {idx + 1}
                            </span>
                            {idx >= 2 && (
                              <button
                                type="button"
                                onClick={() => handleRemoveReference(refEntry.id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-rose-300 bg-white text-rose-600 hover:bg-rose-50 text-xs font-bold transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Remove</span>
                              </button>
                            )}
                          </div>

                          <div className="p-2.5 sm:p-3 space-y-1.5">
                            {/* Row 1 */}
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 px-2 py-1.5 rounded-lg bg-white">
                              <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                                <label className="sm:w-36 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0">
                                  Full Name <span className="text-red-500">*</span>
                                </label>
                                <span className="hidden sm:inline font-bold text-slate-600">:</span>
                                <input
                                  type="text"
                                  value={refEntry.fullName}
                                  onChange={(e) =>
                                    handleUpdateReference(refEntry.id, 'fullName', e.target.value)
                                  }
                                  placeholder="Enter full name"
                                  className={`flex-1 px-3 py-1.5 rounded-lg border text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#008CFF]/25 ${
                                    stepErrors[`ref-${refEntry.id}-fullName`]
                                      ? 'border-rose-400'
                                      : 'border-[#8FC0EB] focus:border-[#008CFF]'
                                  }`}
                                />
                              </div>

                              <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                                <label className="sm:w-36 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0">
                                  Relationship <span className="text-red-500">*</span>
                                </label>
                                <span className="hidden sm:inline font-bold text-slate-600">:</span>
                                <select
                                  value={refEntry.relationship}
                                  onChange={(e) =>
                                    handleUpdateReference(
                                      refEntry.id,
                                      'relationship',
                                      e.target.value
                                    )
                                  }
                                  className={`flex-1 px-3 py-1.5 rounded-lg border text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#008CFF]/25 ${
                                    stepErrors[`ref-${refEntry.id}-relationship`]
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

                            {/* Row 2 */}
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 px-2 py-1.5 rounded-lg bg-[#F1F6FC]">
                              <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                                <label className="sm:w-36 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0">
                                  Telephone Number <span className="text-red-500">*</span>
                                </label>
                                <span className="hidden sm:inline font-bold text-slate-600">:</span>
                                <input
                                  type="tel"
                                  value={refEntry.telephone}
                                  onChange={(e) =>
                                    handleUpdateReference(refEntry.id, 'telephone', e.target.value)
                                  }
                                  placeholder="Enter telephone number"
                                  className={`flex-1 px-3 py-1.5 rounded-lg border text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#008CFF]/25 ${
                                    stepErrors[`ref-${refEntry.id}-telephone`]
                                      ? 'border-rose-400'
                                      : 'border-[#8FC0EB] focus:border-[#008CFF]'
                                  }`}
                                />
                              </div>

                              <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                                <label className="sm:w-36 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0">
                                  Occupation
                                </label>
                                <span className="hidden sm:inline font-bold text-slate-600">:</span>
                                <input
                                  type="text"
                                  value={refEntry.occupation}
                                  onChange={(e) =>
                                    handleUpdateReference(
                                      refEntry.id,
                                      'occupation',
                                      e.target.value
                                    )
                                  }
                                  placeholder="Enter occupation"
                                  className="flex-1 px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF] focus:ring-2 focus:ring-[#008CFF]/25"
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}

                      <div>
                        <button
                          type="button"
                          onClick={handleAddReference}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#008CFF] hover:bg-[#007BFF] text-white text-xs sm:text-sm font-bold shadow-sm transition-colors cursor-pointer"
                        >
                          <Plus className="w-4 h-4 stroke-[2.5]" />
                          <span>Add Another Reference</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* B. Collateral / Security (1 row initially + Add Collateral) */}
                  <div className="border border-[#CBE0F5] rounded-xl overflow-hidden bg-white">
                    <div className="bg-[#CCE5FA] px-4 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <span className="text-sm sm:text-base font-extrabold text-[#071B35]">
                        B. Collateral / Security
                      </span>
                      <button
                        type="button"
                        onClick={handleAddCollateral}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#008CFF] hover:bg-[#007BFF] text-white text-xs font-bold transition-colors cursor-pointer shrink-0 self-start sm:self-auto"
                      >
                        <PlusCircle className="w-3.5 h-3.5" />
                        <span>Add Collateral</span>
                      </button>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse min-w-[540px]">
                        <thead>
                          <tr className="bg-[#007BFF] text-white text-xs sm:text-[13px] font-bold">
                            <th className="py-2.5 px-3 text-center w-12">#</th>
                            <th className="py-2.5 px-3">Collateral / Security Description</th>
                            <th className="py-2.5 px-3">Estimated Value (MWK)</th>
                            <th className="py-2.5 px-3 w-12 text-center" />
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {formData.collateral.map((row, idx) => (
                            <tr
                              key={row.id}
                              className={idx % 2 === 0 ? 'bg-white' : 'bg-[#F8FBFF]'}
                            >
                              <td className="py-2.5 px-3 text-center font-bold text-xs sm:text-sm text-[#071B35] tabular-nums">
                                {idx + 1}
                              </td>
                              <td className="py-2 px-2">
                                <input
                                  type="text"
                                  value={row.description}
                                  onChange={(e) =>
                                    handleUpdateCollateral(row.id, 'description', e.target.value)
                                  }
                                  placeholder="Enter collateral description"
                                  className="w-full px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF]"
                                />
                              </td>
                              <td className="py-2 px-2">
                                <input
                                  type="text"
                                  value={row.estimatedValue}
                                  onChange={(e) =>
                                    handleUpdateCollateral(row.id, 'estimatedValue', e.target.value)
                                  }
                                  placeholder="Enter estimated value"
                                  className="w-full px-3 py-1.5 rounded-lg border border-[#8FC0EB] text-xs sm:text-sm bg-white focus:outline-none focus:border-[#008CFF]"
                                />
                              </td>
                              <td className="py-2 px-2 text-center">
                                {idx >= 1 && (
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveCollateral(row.id)}
                                    aria-label={`Remove collateral ${idx + 1}`}
                                    className="w-8 h-8 rounded-lg border border-rose-300 text-rose-500 hover:bg-rose-50 inline-flex items-center justify-center transition-colors cursor-pointer"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* C. Required Documents & Optional Payslip */}
                  <div className="border border-[#CBE0F5] rounded-xl overflow-hidden">
                    <div className="bg-[#CCE5FA] px-4 py-2 text-sm sm:text-base font-extrabold text-[#071B35]">
                      C. Required &amp; Supporting Documents
                    </div>
                    <div className="p-4 space-y-4">
                      <p className="text-xs sm:text-sm font-medium text-[#071B35]">
                        Upload your National ID (Front &amp; Back) and take a live picture. You may
                        also attach a recent payslip if available.
                      </p>

                      {/* 3 Required Documents */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {/* National ID (Front) */}
                        <div className="rounded-xl border border-slate-300 p-4 flex flex-col items-center text-center space-y-3 bg-white">
                          <IdCard className="w-9 h-9 text-[#008CFF] stroke-[1.8]" />
                          <h3 className="text-sm sm:text-[15px] font-extrabold text-[#071B35]">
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
                            className={`w-full rounded-xl border-2 border-dashed p-4 cursor-pointer transition-colors flex flex-col items-center justify-center min-h-[112px] ${
                              dragFront
                                ? 'border-[#007BFF] bg-blue-50'
                                : stepErrors.nationalIdFront
                                ? 'border-rose-400 bg-rose-50/40'
                                : 'border-[#66B2FF] bg-[#F4FAFF] hover:bg-[#EAF5FF]'
                            }`}
                          >
                            {formData.nationalIdFront ? (
                              <div className="flex flex-col items-center gap-1.5">
                                <CheckCircle2 className="w-7 h-7 text-emerald-600" />
                                <span className="text-xs font-bold text-[#071B35] break-all line-clamp-2">
                                  {formData.nationalIdFront.name}
                                </span>
                                <span className="text-[11px] font-semibold text-[#008CFF]">
                                  Click to replace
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
                            className={`w-full rounded-xl border-2 border-dashed p-4 cursor-pointer transition-colors flex flex-col items-center justify-center min-h-[112px] ${
                              dragBack
                                ? 'border-[#007BFF] bg-blue-50'
                                : stepErrors.nationalIdBack
                                ? 'border-rose-400 bg-rose-50/40'
                                : 'border-[#66B2FF] bg-[#F4FAFF] hover:bg-[#EAF5FF]'
                            }`}
                          >
                            {formData.nationalIdBack ? (
                              <div className="flex flex-col items-center gap-1.5">
                                <CheckCircle2 className="w-7 h-7 text-emerald-600" />
                                <span className="text-xs font-bold text-[#071B35] break-all line-clamp-2">
                                  {formData.nationalIdBack.name}
                                </span>
                                <span className="text-[11px] font-semibold text-[#008CFF]">
                                  Click to replace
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

                        {/* Live Picture */}
                        <div className="rounded-xl border border-slate-300 p-4 flex flex-col items-center text-center space-y-3 bg-white">
                          <ScanFace className="w-9 h-9 text-[#008CFF] stroke-[1.8]" />
                          <h3 className="text-sm sm:text-[15px] font-extrabold text-[#071B35]">
                            Live Picture <span className="text-red-500">*</span>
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
                                  Take a live picture using your device camera
                                </p>
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Separate Optional Payslip Upload */}
                      <div className="rounded-xl border border-[#CBE0F5] bg-[#F8FBFF] p-4 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <Receipt className="w-5 h-5 text-[#008CFF] stroke-[2]" />
                            <h3 className="text-sm sm:text-[15px] font-extrabold text-[#071B35]">
                              Payslip (Optional)
                            </h3>
                          </div>
                          <span className="text-[11px] font-bold text-slate-600">
                            Optional — does not block submission
                          </span>
                        </div>

                        <input
                          ref={payslipInputRef}
                          type="file"
                          accept="image/*,.pdf"
                          onChange={(e) => {
                            handleDocFileSelect('payslipDoc', e.target.files?.[0] || null);
                            e.target.value = '';
                          }}
                          className="hidden"
                        />

                        <div
                          onClick={() => payslipInputRef.current?.click()}
                          onDragOver={(e) => {
                            e.preventDefault();
                            setDragPayslip(true);
                          }}
                          onDragLeave={() => setDragPayslip(false)}
                          onDrop={(e) => {
                            e.preventDefault();
                            setDragPayslip(false);
                            handleDocFileSelect('payslipDoc', e.dataTransfer.files?.[0] || null);
                          }}
                          className={`w-full rounded-xl border-2 border-dashed px-4 py-4 cursor-pointer transition-colors flex flex-col sm:flex-row items-center justify-center gap-3 text-center sm:text-left ${
                            dragPayslip
                              ? 'border-[#007BFF] bg-blue-50'
                              : 'border-[#66B2FF] bg-white hover:bg-[#EAF5FF]'
                          }`}
                        >
                          {formData.payslipDoc ? (
                            <div className="flex items-center gap-2.5">
                              <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                              <div>
                                <p className="text-xs sm:text-sm font-bold text-[#071B35]">
                                  {formData.payslipDoc.name}
                                </p>
                                <p className="text-[11px] font-semibold text-[#008CFF]">
                                  Click to replace or drag a different file
                                </p>
                              </div>
                            </div>
                          ) : (
                            <>
                              <UploadCloud className="w-6 h-6 text-[#008CFF] shrink-0 stroke-[1.8]" />
                              <div>
                                <p className="text-xs sm:text-sm font-semibold text-[#071B35]">
                                  Drag &amp; drop or click to upload your latest payslip (PDF, JPG,
                                  PNG — Max 10 MB)
                                </p>
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* D. Detailed Loan Declaration */}
                  <div className="border border-[#CBE0F5] rounded-xl overflow-hidden">
                    <div className="bg-[#CCE5FA] px-4 py-2 text-sm sm:text-base font-extrabold text-[#071B35]">
                      D. Declaration
                    </div>
                    <div className="p-4 space-y-3">
                      <div className="rounded-xl bg-[#F4F9FF] border border-[#D7E8F9] p-3.5 text-xs sm:text-[13px] text-[#071B35] leading-relaxed space-y-2">
                        <p className="font-bold">Applicant Loan Agreement &amp; Declaration:</p>
                        <p>
                          1. I hereby declare that all the information provided in this Loan
                          Application Form is true, complete, and accurate to the best of my
                          knowledge and belief.
                        </p>
                        <p>
                          2. I authorize Polymed SACCO to verify the details supplied herein with
                          my employer, credit reference bureaus, referees, and financial
                          institutions, and to deduct approved loan repayments, interest, and
                          applicable fees from my salary, savings, shares, or pledged collateral in
                          accordance with Polymed SACCO&apos;s By-Laws and Credit Policy.
                        </p>
                        <p>
                          3. I understand that any false or misleading information may result in the
                          rejection of this application, immediate recall of any facility granted, or
                          disciplinary action under the SACCO&apos;s governing rules.
                        </p>
                      </div>

                      <label className="flex items-start gap-3 cursor-pointer pt-1">
                        <input
                          type="checkbox"
                          checked={formData.declarationAccepted}
                          onChange={(e) => updateField('declarationAccepted', e.target.checked)}
                          className="mt-1 w-4 h-4 rounded border-slate-300 accent-[#007BFF] cursor-pointer shrink-0"
                        />
                        <span className="text-xs sm:text-[13.5px] text-[#071B35] leading-relaxed font-semibold">
                          I have read, understood, and agree to the detailed Loan Declaration and
                          Polymed SACCO lending terms above. <span className="text-red-500">*</span>
                        </span>
                      </label>
                    </div>
                  </div>

                  {/* E. Applicant Signature, Name & Date */}
                  <div className="border border-[#CBE0F5] rounded-xl overflow-hidden">
                    <div className="bg-[#CCE5FA] px-4 py-2 text-sm sm:text-base font-extrabold text-[#071B35]">
                      E. Applicant Signature &amp; Date
                    </div>
                    <div className="p-4 space-y-4">
                      <p className="text-xs sm:text-sm font-medium text-[#071B35]">
                        Provide your signature below using your mouse, touch, or stylus.{' '}
                        <span className="text-red-500">*</span>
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

                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 px-2.5 py-2 rounded-lg bg-[#F1F6FC]">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                          <label
                            htmlFor="loan-signatureName"
                            className="sm:w-36 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                          >
                            Applicant Name <span className="text-red-500">*</span>
                          </label>
                          <span className="hidden sm:inline font-bold text-slate-600">:</span>
                          <input
                            id="loan-signatureName"
                            type="text"
                            value={formData.signatureName}
                            onChange={(e) => updateField('signatureName', e.target.value)}
                            placeholder="Enter full name of applicant"
                            className={`flex-1 px-3 py-1.5 rounded-lg border text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#008CFF]/25 ${
                              stepErrors.signatureName
                                ? 'border-rose-400'
                                : 'border-[#8FC0EB] focus:border-[#008CFF]'
                            }`}
                          />
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                          <label
                            htmlFor="loan-signatureDate"
                            className="sm:w-28 text-xs sm:text-[13px] font-bold text-[#071B35] shrink-0"
                          >
                            Date <span className="text-red-500">*</span>
                          </label>
                          <span className="hidden sm:inline font-bold text-slate-600">:</span>
                          <MaskedDateInput
                            id="loan-signatureDate"
                            value={formData.signatureDate}
                            onChange={(maskedValue) => updateField('signatureDate', maskedValue)}
                            hasError={Boolean(stepErrors.signatureDate)}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Bottom Navigation Action Bar Inside Card */}
              <div className="px-4 sm:px-6 pb-5 pt-2 flex items-center justify-between gap-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={handlePrevStep}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg text-xs sm:text-sm font-bold transition-colors bg-[#E5EFFB] hover:bg-[#d5e7fa] text-[#071B35] cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>

                {currentStep < 4 ? (
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-lg bg-[#007BFF] hover:bg-[#0069d9] text-white text-xs sm:text-sm font-bold shadow-sm transition-colors cursor-pointer"
                  >
                    <span>
                      {currentStep === 1 && 'Next: Employment Details'}
                      {currentStep === 2 && 'Next: Loan Details'}
                      {currentStep === 3 && 'Next: References & Declaration'}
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
                    <span>
                      {isSubmitting ? 'Submitting Loan Application...' : 'Submit Loan Application'}
                    </span>
                  </button>
                )}
              </div>
            </div>
          </form>
        )}
      </section>

      {/* Live Picture Camera Capture Modal */}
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
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs sm:text-sm text-amber-800 space-y-3">
                  <p>{cameraError}</p>
                  <input
                    ref={cameraFallbackInputRef}
                    type="file"
                    accept="image/*"
                    capture="user"
                    onChange={(e) => handleFallbackPhotoUpload(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => cameraFallbackInputRef.current?.click()}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#007BFF] text-white font-bold text-xs sm:text-sm hover:bg-[#0069d9] transition-colors cursor-pointer"
                  >
                    Upload Face Photo Instead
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

export default LoanApplicationPage;
