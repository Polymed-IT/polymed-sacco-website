export function formatMwk(value: number): string {
  const safeValue = Number.isFinite(value) ? value : 0;
  const sign = safeValue < 0 ? '-' : '';
  const absValue = Math.abs(safeValue);
  return `${sign}MWK ${absValue.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function parseNumericField(raw: string): number | null {
  const cleaned = raw.replace(/,/g, '').trim();
  if (cleaned === '') return null;
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : NaN;
}

export function formatMonetaryLive(raw: string): string {
  const sanitized = raw.replace(/[^\d.,-]/g, '');
  if (sanitized === '') return '';
  if (sanitized.startsWith('-')) {
    return sanitized.replace(/,/g, '');
  }

  const withoutCommas = sanitized.replace(/,/g, '');
  const dotIndex = withoutCommas.indexOf('.');
  let intPart = dotIndex >= 0 ? withoutCommas.slice(0, dotIndex) : withoutCommas;
  const decPart =
    dotIndex >= 0 ? withoutCommas.slice(dotIndex + 1).replace(/\./g, '') : null;

  intPart = intPart.replace(/^0+(?=\d)/, '');
  const formattedInt =
    intPart === '' ? (decPart !== null ? '0' : '') : intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  if (decPart !== null) {
    return `${formattedInt}.${decPart.slice(0, 2)}`;
  }
  return formattedInt;
}

export function formatMonetaryOnBlur(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed === '') return '';
  const parsed = parseNumericField(trimmed);
  if (parsed === null || Number.isNaN(parsed) || parsed < 0) {
    return raw;
  }
  return parsed.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function unformatMonetaryOnFocus(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed === '') return '';
  const parsed = parseNumericField(trimmed);
  if (parsed === null || Number.isNaN(parsed) || parsed < 0) {
    return raw;
  }
  const normalized = trimmed.replace(/\.00$/, '');
  return formatMonetaryLive(normalized);
}

export function handleFormattedMonetaryInput(
  inputEl: HTMLInputElement,
  onUpdate: (formattedValue: string) => void
): void {
  const raw = inputEl.value;
  const selStart = inputEl.selectionStart ?? raw.length;
  const nonCommasBeforeCursor = raw.slice(0, selStart).replace(/,/g, '').length;
  const formatted = formatMonetaryLive(raw);

  onUpdate(formatted);

  if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
    window.requestAnimationFrame(() => {
      if (document.activeElement !== inputEl) return;
      let count = 0;
      let nextPos = formatted.length;
      for (let i = 0; i < formatted.length; i += 1) {
        if (formatted[i] !== ',') {
          count += 1;
        }
        if (count >= nonCommasBeforeCursor) {
          nextPos = i + 1;
          break;
        }
      }
      if (nonCommasBeforeCursor === 0) {
        nextPos = 0;
      }
      try {
        inputEl.setSelectionRange(nextPos, nextPos);
      } catch {
        // Ignore selection errors on unsupported input modes
      }
    });
  }
}

export interface CustomDeductionInput {
  id: string;
  name: string;
  amount: string;
}

export interface AffordabilityCalculationInput {
  basicSalary: number;
  monthlyAllowances: number;
  contributesPension: boolean;
  pensionRatePercent: number;
  deductsPaye?: boolean;
  paye: number;
  masm: number;
  staffLoan: number;
  saccoContribution: number;
  saccoLoan: number;
  customDeductions: number[];
  proposedRepayment?: number | null;
}

export interface AffordabilityCalculationResult {
  grossMonthlyIncome: number;
  pensionAmount: number;
  payeAmount: number;
  totalMonthlyDeductions: number;
  netMonthlySalary: number;
  monthlyAffordability: number;
  affordabilityStatus: 'Affordable' | 'Not Affordable' | null;
  maximumLoanAmount: number;
}

/**
 * Malawi Revenue Authority (MRA) progressive monthly PAYE brackets:
 * - First MWK 170,000: 0%
 * - MWK 170,000 to MWK 1,570,000: 30%
 * - MWK 1,570,000 to MWK 10,000,000: 35%
 * - Above MWK 10,000,000: 40%
 */
export function calculatePaye(grossMonthlyIncome: number): number {
  if (!Number.isFinite(grossMonthlyIncome) || grossMonthlyIncome <= 170_000) {
    return 0;
  }
  const band30 = Math.min(grossMonthlyIncome, 1_570_000) - 170_000;
  const band35 = Math.max(0, Math.min(grossMonthlyIncome, 10_000_000) - 1_570_000);
  const band40 = Math.max(0, grossMonthlyIncome - 10_000_000);
  return band30 * 0.3 + band35 * 0.35 + band40 * 0.4;
}

/**
 * Excel-equivalent PV(rate, nper, pmt, fv = 0, type = 0)
 * With negative pmt: returns positive present value.
 */
export function calculatePresentValue(
  ratePerPeriod: number,
  periods: number,
  payment: number
): number {
  if (periods <= 0 || payment <= 0) return 0;
  if (ratePerPeriod === 0) return payment * periods;
  return payment * ((1 - Math.pow(1 + ratePerPeriod, -periods)) / ratePerPeriod);
}

export function computeAffordability(
  input: AffordabilityCalculationInput
): AffordabilityCalculationResult {
  const grossMonthlyIncome = input.basicSalary + input.monthlyAllowances;

  const pensionAmount = input.contributesPension
    ? input.basicSalary * (input.pensionRatePercent / 100)
    : 0;

  const payeAmount =
    input.deductsPaye !== undefined
      ? input.deductsPaye
        ? calculatePaye(grossMonthlyIncome)
        : 0
      : input.paye;

  const customTotal = input.customDeductions.reduce((sum, val) => sum + val, 0);

  const totalMonthlyDeductions =
    pensionAmount +
    payeAmount +
    input.masm +
    input.staffLoan +
    input.saccoContribution +
    input.saccoLoan +
    customTotal;

  const netMonthlySalary = grossMonthlyIncome - totalMonthlyDeductions;

  const monthlyAffordability = Math.max(0, netMonthlySalary - grossMonthlyIncome / 2);

  let affordabilityStatus: 'Affordable' | 'Not Affordable' | null = null;
  if (input.proposedRepayment !== null && input.proposedRepayment !== undefined) {
    affordabilityStatus =
      input.proposedRepayment <= monthlyAffordability ? 'Affordable' : 'Not Affordable';
  }

  // Workbook formula: PV(4.5%, 10, -Affordability, 0, 0)
  const maximumLoanAmount = calculatePresentValue(0.045, 10, monthlyAffordability);

  return {
    grossMonthlyIncome,
    pensionAmount,
    payeAmount,
    totalMonthlyDeductions,
    netMonthlySalary,
    monthlyAffordability,
    affordabilityStatus,
    maximumLoanAmount,
  };
}

export interface LoanCalculationResult {
  monthlyInstalment: number;
  totalPrincipal: number;
  totalInterest: number;
  totalRepayment: number;
  processingFee: number;
  refinanceFee: number;
  insurance: number;
  crbFee: number;
  loanAmountToBeReceived: number;
}

export const FIXED_CRB_FEE_MWK = 1500;
export const LOAN_INTEREST_RATE_OPTIONS = [3, 4.5, 5, 10, 20] as const;

export function calculateInsurance(loanAmount: number, repaymentMonths: number): number {
  if (repaymentMonths >= 1 && repaymentMonths <= 11) {
    if (loanAmount < 500_000) {
      return loanAmount * 0.015;
    }
    if (loanAmount <= 1_000_000) {
      return loanAmount * 0.02;
    }
    if (loanAmount <= 1_500_000) {
      return loanAmount * 0.03;
    }
    return loanAmount * 0.04;
  }

  // 12 to 60 months (inclusive of 12 months)
  return (loanAmount / 1000) * 1.25 * repaymentMonths;
}

export function computeLoanBreakdown(
  loanAmount: number,
  repaymentMonths: number,
  annualInterestRatePercent: number,
  offsetAmount: number
): LoanCalculationResult {
  const monthlyRate = annualInterestRatePercent / 100 / 12;

  // PMT(Annual Interest Rate / 12, Repayment Period, -Loan Amount)
  let monthlyInstalment: number;
  if (monthlyRate === 0) {
    monthlyInstalment = loanAmount / repaymentMonths;
  } else {
    const factor = Math.pow(1 + monthlyRate, repaymentMonths);
    monthlyInstalment = (loanAmount * monthlyRate * factor) / (factor - 1);
  }

  const totalPrincipal = loanAmount;
  const totalRepayment = monthlyInstalment * repaymentMonths;
  const totalInterest = totalRepayment - totalPrincipal;

  const processingFee = loanAmount * 0.045;
  const refinanceFee = offsetAmount > 0 ? offsetAmount * 0.045 : 0;
  const insurance = calculateInsurance(loanAmount, repaymentMonths);
  const crbFee = FIXED_CRB_FEE_MWK;

  const loanAmountToBeReceived =
    loanAmount - offsetAmount - processingFee - refinanceFee - insurance - crbFee;

  return {
    monthlyInstalment,
    totalPrincipal,
    totalInterest,
    totalRepayment,
    processingFee,
    refinanceFee,
    insurance,
    crbFee,
    loanAmountToBeReceived,
  };
}
