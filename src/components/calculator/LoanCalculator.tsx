import React from 'react';
import { ArrowLeft, Calculator, RotateCcw } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  LOAN_INTEREST_RATE_OPTIONS,
  LoanCalculationResult,
  formatMonetaryOnBlur,
  formatMwk,
  handleFormattedMonetaryInput,
  parseNumericField,
  unformatMonetaryOnFocus,
} from '../../utils/calculatorFormulas';

export interface LoanCalculatorState {
  loanAmount: string;
  repaymentPeriod: string;
  interestRate: string;
  loanOffsetAmount: string;
}

export interface LoanCalculatorErrors {
  loanAmount?: string;
  repaymentPeriod?: string;
  interestRate?: string;
  loanOffsetAmount?: string;
}

export const INITIAL_LOAN_CALCULATOR_STATE: LoanCalculatorState = {
  loanAmount: '',
  repaymentPeriod: '',
  interestRate: '',
  loanOffsetAmount: '',
};

export interface LoanValidationOutcome {
  isValid: boolean;
  errors: LoanCalculatorErrors;
  parsed?: {
    loanAmount: number;
    repaymentMonths: number;
    annualInterestRate: number;
    offsetAmount: number;
  };
}

export function validateLoanCalculatorState(
  state: LoanCalculatorState
): LoanValidationOutcome {
  const errors: LoanCalculatorErrors = {};

  // 1. Loan Amount (MWK)
  const parsedAmount = parseNumericField(state.loanAmount);
  if (parsedAmount === null) {
    errors.loanAmount = 'Please enter a loan amount.';
  } else if (Number.isNaN(parsedAmount)) {
    errors.loanAmount = 'Please enter a valid numerical loan amount.';
  } else if (parsedAmount < 0) {
    errors.loanAmount = 'Loan amount cannot be negative.';
  } else if (parsedAmount === 0) {
    errors.loanAmount = 'Loan amount must be greater than zero.';
  }

  // 2. Repayment Period (Months): integer 1–60
  const cleanPeriod = state.repaymentPeriod.trim();
  const parsedMonths = parseNumericField(cleanPeriod);
  if (parsedMonths === null) {
    errors.repaymentPeriod = 'Please enter a repayment period in months.';
  } else if (Number.isNaN(parsedMonths)) {
    errors.repaymentPeriod = 'Please enter a whole number between 1 and 60 months.';
  } else if (parsedMonths < 0) {
    errors.repaymentPeriod = 'Repayment period cannot be negative.';
  } else if (parsedMonths > 60) {
    errors.repaymentPeriod = 'Maximum repayment period is 60 months.';
  } else if (!Number.isInteger(parsedMonths) || parsedMonths < 1) {
    errors.repaymentPeriod = 'Please enter a whole number between 1 and 60 months.';
  }

  // 3. Interest Rate (%): 3, 4.5, 5, 10, 20
  const parsedRate = parseNumericField(state.interestRate);
  if (parsedRate === null || state.interestRate === '') {
    errors.interestRate = 'Please select an interest rate.';
  } else if (
    !LOAN_INTEREST_RATE_OPTIONS.includes(
      parsedRate as (typeof LOAN_INTEREST_RATE_OPTIONS)[number]
    )
  ) {
    errors.interestRate = 'Please select a valid interest rate.';
  }

  // 4. Loan Offset Amount (MWK) – Optional (blank -> 0, cannot be negative)
  let offsetAmount = 0;
  if (state.loanOffsetAmount.trim() !== '') {
    const parsedOffset = parseNumericField(state.loanOffsetAmount);
    if (parsedOffset === null || Number.isNaN(parsedOffset)) {
      errors.loanOffsetAmount = 'Please enter a valid numerical offset amount.';
    } else if (parsedOffset < 0) {
      errors.loanOffsetAmount = 'Loan offset amount cannot be negative.';
    } else {
      offsetAmount = parsedOffset;
    }
  }

  if (
    Object.keys(errors).length > 0 ||
    parsedAmount === null ||
    parsedMonths === null ||
    parsedRate === null
  ) {
    return { isValid: false, errors };
  }

  return {
    isValid: true,
    errors: {},
    parsed: {
      loanAmount: parsedAmount,
      repaymentMonths: parsedMonths,
      annualInterestRate: parsedRate,
      offsetAmount,
    },
  };
}

interface LoanCalculatorProps {
  state: LoanCalculatorState;
  errors: LoanCalculatorErrors;
  result: LoanCalculationResult | null;
  step: 1 | 2;
  onStepChange: (step: 1 | 2) => void;
  onFieldChange: <K extends keyof LoanCalculatorState>(
    field: K,
    value: LoanCalculatorState[K]
  ) => void;
  onCalculate: (e: React.FormEvent) => void;
  onReset: () => void;
}

export const LoanCalculator: React.FC<LoanCalculatorProps> = ({
  state,
  errors,
  result,
  step,
  onStepChange,
  onFieldChange,
  onCalculate,
  onReset,
}) => {
  const shouldReduceMotion = useReducedMotion();

  const compactInputClass = (hasError: boolean) =>
    `w-full h-9 px-3 rounded-md border text-[13px] bg-white text-[#071B35] font-medium placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0088D8]/25 transition-colors ${
      hasError ? 'border-rose-400' : 'border-[#B6CEE4] focus:border-[#0088D8]'
    }`;

  const sectionHeaderClass =
    'bg-gradient-to-r from-[#BEE7FF] to-[#98D8FD] rounded-lg px-3.5 py-1.5 text-[14px] sm:text-[15px] font-extrabold text-[#004A99] font-heading tracking-tight';

  const sanitizeIntegerInput = (raw: string) => raw.replace(/[^\d-]/g, '');

  const repaymentRows: Array<{ label: string; value: number }> = result
    ? [
        { label: 'Monthly Instalment', value: result.monthlyInstalment },
        { label: 'Total Principal', value: result.totalPrincipal },
        { label: 'Total Interest', value: result.totalInterest },
        { label: 'Total Repayment', value: result.totalRepayment },
      ]
    : [];

  const feeRows: Array<{ label: string; value: number }> = result
    ? [
        { label: 'Processing Fee (4.5%)', value: result.processingFee },
        ...(result.refinanceFee > 0
          ? [{ label: 'Refinance Fee (4.5% of Offset)', value: result.refinanceFee }]
          : []),
        { label: 'Insurance', value: result.insurance },
        { label: 'CRB Fee', value: result.crbFee },
      ]
    : [];

  const activeStep: 1 | 2 = step === 2 && result !== null ? 2 : 1;

  return (
    <div className="bg-white rounded-xl border border-[#CBE0F5] shadow-sm overflow-hidden">
      {/* Clean Empty Sky-Blue Header Bar */}
      <div
        className="bg-[#00B1F0] text-white px-4 py-2.5 min-h-[58px] w-full"
        aria-hidden="true"
      />

      <div className="p-3.5 sm:p-4">
        <AnimatePresence mode="wait" initial={false}>
          {activeStep === 1 ? (
            <motion.form
              key="loan-step-1"
              onSubmit={onCalculate}
              noValidate
              initial={shouldReduceMotion ? false : { opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, x: -12 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="space-y-3"
            >
              <div className={sectionHeaderClass}>
                <h3>Loan Details</h3>
              </div>

              <div className="space-y-2.5 px-0.5">
                {/* 1. Loan Amount (MWK) */}
                <div>
                  <label
                    htmlFor="loan-calc-amount"
                    className="block text-xs sm:text-[13px] font-bold text-[#071B35] mb-1"
                  >
                    Loan Amount (MWK) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="loan-calc-amount"
                    type="text"
                    inputMode="decimal"
                    value={state.loanAmount}
                    onFocus={() =>
                      onFieldChange('loanAmount', unformatMonetaryOnFocus(state.loanAmount))
                    }
                    onBlur={() =>
                      onFieldChange('loanAmount', formatMonetaryOnBlur(state.loanAmount))
                    }
                    onChange={(e) =>
                      handleFormattedMonetaryInput(e.currentTarget, (val) =>
                        onFieldChange('loanAmount', val)
                      )
                    }
                    placeholder="Enter loan amount"
                    className={compactInputClass(Boolean(errors.loanAmount))}
                  />
                  {errors.loanAmount && (
                    <p className="mt-0.5 text-[11px] font-medium text-rose-600">
                      {errors.loanAmount}
                    </p>
                  )}
                </div>

                {/* 2. Repayment Period (Months) */}
                <div>
                  <label
                    htmlFor="loan-calc-period"
                    className="block text-xs sm:text-[13px] font-bold text-[#071B35] mb-1"
                  >
                    Repayment Period (Months) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="loan-calc-period"
                    type="text"
                    inputMode="numeric"
                    value={state.repaymentPeriod}
                    onChange={(e) =>
                      onFieldChange('repaymentPeriod', sanitizeIntegerInput(e.target.value))
                    }
                    placeholder="Enter number of months"
                    className={compactInputClass(Boolean(errors.repaymentPeriod))}
                  />
                  <p className="mt-0.5 text-[11px] font-semibold text-rose-600">
                    Maximum: 60 months
                  </p>
                  {errors.repaymentPeriod && (
                    <p className="mt-0.5 text-[11px] font-medium text-rose-600">
                      {errors.repaymentPeriod}
                    </p>
                  )}
                </div>

                {/* 3. Interest Rate (%) */}
                <div>
                  <label
                    htmlFor="loan-calc-rate"
                    className="block text-xs sm:text-[13px] font-bold text-[#071B35] mb-1"
                  >
                    Interest Rate (%) <span className="text-rose-500">*</span>
                  </label>
                  <select
                    id="loan-calc-rate"
                    value={state.interestRate}
                    onChange={(e) => onFieldChange('interestRate', e.target.value)}
                    className={compactInputClass(Boolean(errors.interestRate))}
                  >
                    <option value="">Select interest rate</option>
                    {LOAN_INTEREST_RATE_OPTIONS.map((rate) => (
                      <option key={rate} value={String(rate)}>
                        {rate}%
                      </option>
                    ))}
                  </select>
                  {errors.interestRate && (
                    <p className="mt-0.5 text-[11px] font-medium text-rose-600">
                      {errors.interestRate}
                    </p>
                  )}
                </div>

                {/* 4. Loan Offset Amount (MWK) – Optional */}
                <div>
                  <label
                    htmlFor="loan-calc-offset"
                    className="block text-xs sm:text-[13px] font-bold text-[#071B35] mb-1"
                  >
                    Loan Offset Amount (MWK) – Optional
                  </label>
                  <input
                    id="loan-calc-offset"
                    type="text"
                    inputMode="decimal"
                    value={state.loanOffsetAmount}
                    onFocus={() =>
                      onFieldChange(
                        'loanOffsetAmount',
                        unformatMonetaryOnFocus(state.loanOffsetAmount)
                      )
                    }
                    onBlur={() =>
                      onFieldChange(
                        'loanOffsetAmount',
                        formatMonetaryOnBlur(state.loanOffsetAmount)
                      )
                    }
                    onChange={(e) =>
                      handleFormattedMonetaryInput(e.currentTarget, (val) =>
                        onFieldChange('loanOffsetAmount', val)
                      )
                    }
                    placeholder="Enter existing loan balance, if any"
                    className={compactInputClass(Boolean(errors.loanOffsetAmount))}
                  />
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    Leave blank if you have no existing loan to offset.
                  </p>
                  {errors.loanOffsetAmount && (
                    <p className="mt-0.5 text-[11px] font-medium text-rose-600">
                      {errors.loanOffsetAmount}
                    </p>
                  )}
                </div>
              </div>

              {/* Step 1 Action Buttons */}
              <div className="pt-1 grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-2">
                <button
                  type="submit"
                  className="w-full h-9 px-4 rounded-md bg-[#00B1F0] hover:bg-[#009CD6] text-white text-xs sm:text-[13px] font-bold inline-flex items-center justify-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
                >
                  <Calculator className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Calculate Loan</span>
                </button>

                <button
                  type="button"
                  onClick={onReset}
                  className="h-9 px-4 rounded-md border border-[#96B8D9] bg-white hover:bg-[#F0F7FF] text-[#003B7A] text-xs sm:text-[13px] font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Clear / Reset</span>
                </button>
              </div>
            </motion.form>
          ) : (
            <motion.div
              key="loan-step-2"
              initial={shouldReduceMotion ? false : { opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, x: 12 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="space-y-3"
            >
              <div className={sectionHeaderClass}>
                <h3>Loan Summary</h3>
              </div>

              {result && (
                <div className="space-y-2.5">
                  <div className="space-y-1.5">
                    {repaymentRows.map((row) => (
                      <div
                        key={row.label}
                        className="rounded-md bg-[#E8F7EE] px-3 py-2 min-h-[36px] grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3"
                      >
                        <span className="text-[13px] font-bold text-[#071B35] leading-none text-left">
                          {row.label}
                        </span>
                        <span className="text-[13px] font-bold text-[#14532D] leading-none tabular-nums text-right whitespace-nowrap">
                          {formatMwk(row.value)}
                        </span>
                      </div>
                    ))}

                    <div className="border-t border-[#DCEAF8] my-1.5" />

                    {feeRows.map((row) => (
                      <div
                        key={row.label}
                        className="rounded-md bg-[#FCE8EC] px-3 py-2 min-h-[36px] grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3"
                      >
                        <span className="text-[13px] font-bold text-[#071B35] leading-none text-left">
                          {row.label}
                        </span>
                        <span className="text-[13px] font-bold text-[#881326] leading-none tabular-nums text-right whitespace-nowrap">
                          {formatMwk(row.value)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Highlighted Final Result: Loan Amount to be Received */}
                  <div className="rounded-lg bg-gradient-to-b from-[#CCEFFF] to-[#ADE2FF] border border-[#92D2FA] px-3.5 py-2.5">
                    <p className="text-xs sm:text-[13px] font-bold text-[#004A99]">
                      Loan Amount to be Received
                    </p>
                    <p className="text-xl sm:text-2xl font-black text-[#003377] font-heading tabular-nums leading-tight mt-0.5">
                      {formatMwk(result.loanAmountToBeReceived)}
                    </p>
                  </div>
                </div>
              )}

              {/* Step 2 Action Buttons: Back / Edit Details + Clear / Reset */}
              <div className="pt-0.5 grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-2">
                <button
                  type="button"
                  onClick={() => onStepChange(1)}
                  className="w-full h-9 px-4 rounded-md bg-[#00B1F0] hover:bg-[#009CD6] text-white text-xs sm:text-[13px] font-bold inline-flex items-center justify-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Back / Edit Details</span>
                </button>

                <button
                  type="button"
                  onClick={onReset}
                  className="h-9 px-4 rounded-md border border-[#96B8D9] bg-white hover:bg-[#F0F7FF] text-[#003B7A] text-xs sm:text-[13px] font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Clear / Reset</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
