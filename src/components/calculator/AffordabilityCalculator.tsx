import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Calculator, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  CustomDeductionInput,
  computeAffordability,
  formatMonetaryOnBlur,
  formatMwk,
  handleFormattedMonetaryInput,
  parseNumericField,
  unformatMonetaryOnFocus,
} from '../../utils/calculatorFormulas';

export interface AffordabilityState {
  basicSalary: string;
  monthlyAllowances: string;
  contributesPension: boolean;
  pensionRate: string;
  deductsPaye: boolean;
  customDeductions: CustomDeductionInput[];
}

export const INITIAL_AFFORDABILITY_STATE: AffordabilityState = {
  basicSalary: '',
  monthlyAllowances: '',
  contributesPension: false,
  pensionRate: '5',
  deductsPaye: false,
  customDeductions: [],
};

interface AffordabilityCalculatorProps {
  state: AffordabilityState;
  step: 1 | 2;
  onStepChange: (step: 1 | 2) => void;
  onFieldChange: <K extends keyof AffordabilityState>(
    field: K,
    value: AffordabilityState[K]
  ) => void;
  onAddCustomDeduction: () => void;
  onUpdateCustomDeduction: (id: string, field: 'name' | 'amount', value: string) => void;
  onDeleteCustomDeduction: (id: string) => void;
  onReset: () => void;
}

interface ParsedFieldResult {
  value: number | null;
  error: string | null;
}

function validateNonNegativeField(
  raw: string,
  options?: { max?: number; maxLabel?: string }
): ParsedFieldResult {
  const trimmed = raw.trim();
  if (trimmed === '') {
    return { value: null, error: null };
  }

  const parsed = parseNumericField(trimmed);
  if (parsed === null || Number.isNaN(parsed)) {
    return { value: null, error: 'Please enter a valid numerical amount.' };
  }

  if (parsed < 0) {
    return { value: null, error: 'Negative values are not allowed.' };
  }

  if (options?.max !== undefined && parsed > options.max) {
    return {
      value: null,
      error: options.maxLabel || `Value cannot exceed ${options.max}.`,
    };
  }

  return { value: parsed, error: null };
}

const DEDUCTION_INACTIVITY_MS = 8000;

export const AffordabilityCalculator: React.FC<AffordabilityCalculatorProps> = ({
  state,
  step,
  onStepChange,
  onFieldChange,
  onAddCustomDeduction,
  onUpdateCustomDeduction,
  onDeleteCustomDeduction,
  onReset,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const [focusedRowId, setFocusedRowId] = useState<string | null>(null);
  const interactedRowIdsRef = useRef<Set<string>>(new Set());
  const inactivityTimersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
  const onDeleteRef = useRef(onDeleteCustomDeduction);
  onDeleteRef.current = onDeleteCustomDeduction;

  useEffect(() => {
    const activeIds = new Set(state.customDeductions.map((item) => item.id));

    for (const [rowId, timer] of inactivityTimersRef.current.entries()) {
      if (!activeIds.has(rowId)) {
        clearTimeout(timer);
        inactivityTimersRef.current.delete(rowId);
      }
    }

    for (const rowId of Array.from(interactedRowIdsRef.current)) {
      if (!activeIds.has(rowId)) {
        interactedRowIdsRef.current.delete(rowId);
      }
    }

    for (const item of state.customDeductions) {
      const hasEnteredData = item.name.trim() !== '' || item.amount.trim() !== '';
      if (hasEnteredData) {
        interactedRowIdsRef.current.add(item.id);
      }

      const isProtected =
        hasEnteredData ||
        interactedRowIdsRef.current.has(item.id) ||
        focusedRowId === item.id;

      if (isProtected) {
        const existingTimer = inactivityTimersRef.current.get(item.id);
        if (existingTimer) {
          clearTimeout(existingTimer);
          inactivityTimersRef.current.delete(item.id);
        }
      } else if (!inactivityTimersRef.current.has(item.id)) {
        const timer = setTimeout(() => {
          inactivityTimersRef.current.delete(item.id);
          if (!interactedRowIdsRef.current.has(item.id)) {
            onDeleteRef.current(item.id);
          }
        }, DEDUCTION_INACTIVITY_MS);
        inactivityTimersRef.current.set(item.id, timer);
      }
    }
  }, [state.customDeductions, focusedRowId]);

  useEffect(() => {
    const timersMap = inactivityTimersRef.current;
    return () => {
      for (const timer of timersMap.values()) {
        clearTimeout(timer);
      }
      timersMap.clear();
    };
  }, []);

  const parsedFields = useMemo(() => {
    const basicSalary = validateNonNegativeField(state.basicSalary);
    const monthlyAllowances = validateNonNegativeField(state.monthlyAllowances);
    const pensionRate = state.contributesPension
      ? validateNonNegativeField(state.pensionRate, {
          max: 100,
          maxLabel: 'Pension rate cannot exceed 100%.',
        })
      : { value: 0, error: null };
    const customDeductions = state.customDeductions.map((item) => ({
      id: item.id,
      parsed: validateNonNegativeField(item.amount),
    }));

    const hasStep1Errors =
      Boolean(basicSalary.error) ||
      Boolean(monthlyAllowances.error) ||
      Boolean(pensionRate.error) ||
      customDeductions.some((item) => Boolean(item.parsed.error));

    return {
      basicSalary,
      monthlyAllowances,
      pensionRate,
      customDeductions,
      hasStep1Errors,
    };
  }, [state]);

  const result = useMemo(() => {
    return computeAffordability({
      basicSalary: parsedFields.basicSalary.value ?? 0,
      monthlyAllowances: parsedFields.monthlyAllowances.value ?? 0,
      contributesPension: state.contributesPension,
      pensionRatePercent: parsedFields.pensionRate.value ?? 0,
      deductsPaye: state.deductsPaye,
      paye: 0,
      masm: 0,
      staffLoan: 0,
      saccoContribution: 0,
      saccoLoan: 0,
      customDeductions: parsedFields.customDeductions.map(
        (item) => item.parsed.value ?? 0
      ),
      proposedRepayment: null,
    });
  }, [parsedFields, state.contributesPension, state.deductsPaye]);

  const handleCalculateAffordability = (e: React.FormEvent) => {
    e.preventDefault();
    if (parsedFields.hasStep1Errors) {
      return;
    }

    if (state.basicSalary.trim() !== '') {
      onFieldChange('basicSalary', formatMonetaryOnBlur(state.basicSalary));
    }
    if (state.monthlyAllowances.trim() !== '') {
      onFieldChange('monthlyAllowances', formatMonetaryOnBlur(state.monthlyAllowances));
    }
    state.customDeductions.forEach((deduction) => {
      if (deduction.amount.trim() !== '') {
        onUpdateCustomDeduction(
          deduction.id,
          'amount',
          formatMonetaryOnBlur(deduction.amount)
        );
      }
    });

    onStepChange(2);
  };

  const handleResetAll = () => {
    for (const timer of inactivityTimersRef.current.values()) {
      clearTimeout(timer);
    }
    inactivityTimersRef.current.clear();
    interactedRowIdsRef.current.clear();
    setFocusedRowId(null);
    onReset();
  };

  const compactInputClass = (hasError: boolean) =>
    `w-full h-8 px-2.5 rounded-md border text-[13px] bg-white text-[#071B35] font-medium placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00B1F0]/25 transition-colors tabular-nums ${
      hasError ? 'border-rose-400' : 'border-[#9EC2E3] focus:border-[#0088D8]'
    }`;

  const sectionHeaderClass =
    'bg-gradient-to-r from-[#AEE2FF] via-[#8ED4FC] to-[#5BC0FA] rounded-lg px-3 py-1.5 text-[13px] sm:text-sm font-extrabold text-[#003B7A] font-heading tracking-tight';

  const sanitizeNumericInput = (raw: string) => raw.replace(/[^\d.,-]/g, '');

  return (
    <div className="bg-white rounded-xl border border-[#CBE0F5] shadow-sm overflow-hidden">
      {/* Clean Empty Sky-Blue Header */}
      <div
        className="bg-[#00B1F0] h-10 w-full"
        aria-hidden="true"
      />

      <div className="p-3.5 sm:p-4">
        <AnimatePresence mode="wait" initial={false}>
          {step === 1 ? (
            <motion.form
              key="affordability-step-1"
              onSubmit={handleCalculateAffordability}
              noValidate
              initial={shouldReduceMotion ? false : { opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, x: -12 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="space-y-3"
            >
              {parsedFields.hasStep1Errors && (
                <div
                  role="alert"
                  className="rounded-md bg-rose-50 border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-700"
                >
                  Please correct the highlighted field values before calculating affordability.
                </div>
              )}

              {/* 1. Income Details */}
              <div className="space-y-2">
                <div className={sectionHeaderClass}>
                  <h3>Income Details</h3>
                </div>

                <div className="space-y-1.5 px-0.5">
                  <div>
                    <div className="grid grid-cols-1 sm:grid-cols-[1fr_200px] gap-1 sm:gap-3 items-center">
                      <label
                        htmlFor="aff-basic-salary"
                        className="text-xs sm:text-[13px] font-semibold text-[#071B35]"
                      >
                        Basic Salary (MWK)
                      </label>
                      <input
                        id="aff-basic-salary"
                        type="text"
                        inputMode="decimal"
                        value={state.basicSalary}
                        onFocus={() =>
                          onFieldChange(
                            'basicSalary',
                            unformatMonetaryOnFocus(state.basicSalary)
                          )
                        }
                        onBlur={() =>
                          onFieldChange(
                            'basicSalary',
                            formatMonetaryOnBlur(state.basicSalary)
                          )
                        }
                        onChange={(e) =>
                          handleFormattedMonetaryInput(e.currentTarget, (val) =>
                            onFieldChange('basicSalary', val)
                          )
                        }
                        placeholder="0.00"
                        className={compactInputClass(Boolean(parsedFields.basicSalary.error))}
                      />
                    </div>
                    {parsedFields.basicSalary.error && (
                      <p className="mt-0.5 text-[11px] font-medium text-rose-600 sm:text-right">
                        {parsedFields.basicSalary.error}
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="grid grid-cols-1 sm:grid-cols-[1fr_200px] gap-1 sm:gap-3 items-center">
                      <label
                        htmlFor="aff-monthly-allowances"
                        className="text-xs sm:text-[13px] font-semibold text-[#071B35]"
                      >
                        Monthly Allowances (MWK)
                      </label>
                      <input
                        id="aff-monthly-allowances"
                        type="text"
                        inputMode="decimal"
                        value={state.monthlyAllowances}
                        onFocus={() =>
                          onFieldChange(
                            'monthlyAllowances',
                            unformatMonetaryOnFocus(state.monthlyAllowances)
                          )
                        }
                        onBlur={() =>
                          onFieldChange(
                            'monthlyAllowances',
                            formatMonetaryOnBlur(state.monthlyAllowances)
                          )
                        }
                        onChange={(e) =>
                          handleFormattedMonetaryInput(e.currentTarget, (val) =>
                            onFieldChange('monthlyAllowances', val)
                          )
                        }
                        placeholder="0.00"
                        className={compactInputClass(
                          Boolean(parsedFields.monthlyAllowances.error)
                        )}
                      />
                    </div>
                    {parsedFields.monthlyAllowances.error && (
                      <p className="mt-0.5 text-[11px] font-medium text-rose-600 sm:text-right">
                        {parsedFields.monthlyAllowances.error}
                      </p>
                    )}
                  </div>

                  <div className="rounded-md bg-gradient-to-r from-[#D5EFFF] to-[#B5E2FF] px-3 py-1.5 flex items-center justify-between gap-3">
                    <span className="text-xs sm:text-[13px] font-bold text-[#071B35]">
                      Gross Monthly Income
                    </span>
                    <span className="text-xs sm:text-sm font-extrabold text-[#0044AA] tabular-nums text-right">
                      {formatMwk(result.grossMonthlyIncome)}
                    </span>
                  </div>
                </div>
              </div>

              {/* 2. Pension Contribution */}
              <div className="space-y-2">
                <div className={sectionHeaderClass}>
                  <h3>Pension Contribution</h3>
                </div>

                <div className="space-y-1.5 px-0.5">
                  <div className="grid grid-cols-1 sm:grid-cols-[1fr_200px] gap-1.5 sm:gap-3 items-center py-0.5">
                    <p className="text-xs sm:text-[13px] font-semibold text-[#071B35]">
                      Does the member contribute to a pension?
                    </p>
                    <div
                      role="radiogroup"
                      aria-label="Does the member contribute to a pension?"
                      className="flex items-center gap-5"
                    >
                      <button
                        type="button"
                        role="radio"
                        aria-checked={state.contributesPension}
                        onClick={() => onFieldChange('contributesPension', true)}
                        className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-semibold text-[#071B35] cursor-pointer"
                      >
                        <span
                          aria-hidden="true"
                          className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${
                            state.contributesPension
                              ? 'border-[#0055CC] bg-white'
                              : 'border-slate-400 bg-white'
                          }`}
                        >
                          {state.contributesPension && (
                            <span className="w-2 h-2 rounded-full bg-[#0055CC]" />
                          )}
                        </span>
                        <span>Yes</span>
                      </button>

                      <button
                        type="button"
                        role="radio"
                        aria-checked={!state.contributesPension}
                        onClick={() => onFieldChange('contributesPension', false)}
                        className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-semibold text-[#071B35] cursor-pointer"
                      >
                        <span
                          aria-hidden="true"
                          className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${
                            !state.contributesPension
                              ? 'border-[#0055CC] bg-white'
                              : 'border-slate-400 bg-white'
                          }`}
                        >
                          {!state.contributesPension && (
                            <span className="w-2 h-2 rounded-full bg-[#0055CC]" />
                          )}
                        </span>
                        <span>No</span>
                      </button>
                    </div>
                  </div>

                  {state.contributesPension && (
                    <>
                      <div>
                        <div className="grid grid-cols-1 sm:grid-cols-[1fr_200px] gap-1 sm:gap-3 items-center">
                          <label
                            htmlFor="aff-pension-rate"
                            className="text-xs sm:text-[13px] font-semibold text-[#071B35]"
                          >
                            Pension Rate (%)
                          </label>
                          <input
                            id="aff-pension-rate"
                            type="text"
                            inputMode="decimal"
                            value={state.pensionRate}
                            onChange={(e) =>
                              onFieldChange('pensionRate', sanitizeNumericInput(e.target.value))
                            }
                            placeholder="5"
                            className={compactInputClass(Boolean(parsedFields.pensionRate.error))}
                          />
                        </div>
                        {parsedFields.pensionRate.error && (
                          <p className="mt-0.5 text-[11px] font-medium text-rose-600 sm:text-right">
                            {parsedFields.pensionRate.error}
                          </p>
                        )}
                      </div>

                      <div className="rounded-md bg-gradient-to-r from-[#D5EFFF] to-[#B5E2FF] px-3 py-1.5 flex items-center justify-between gap-3">
                        <span className="text-xs sm:text-[13px] font-bold text-[#071B35]">
                          Pension Amount
                        </span>
                        <span className="text-xs sm:text-sm font-extrabold text-[#0044AA] tabular-nums text-right">
                          {formatMwk(result.pensionAmount)}
                        </span>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* 3. PAYE */}
              <div className="space-y-2">
                <div className={sectionHeaderClass}>
                  <h3>PAYE</h3>
                </div>

                <div className="space-y-1.5 px-0.5">
                  <div className="grid grid-cols-1 sm:grid-cols-[1fr_200px] gap-1.5 sm:gap-3 items-center py-0.5">
                    <p className="text-xs sm:text-[13px] font-semibold text-[#071B35]">
                      Does your employer deduct PAYE from your salary?
                    </p>
                    <div
                      role="radiogroup"
                      aria-label="Does your employer deduct PAYE from your salary?"
                      className="flex items-center gap-5"
                    >
                      <button
                        type="button"
                        role="radio"
                        aria-checked={state.deductsPaye}
                        onClick={() => onFieldChange('deductsPaye', true)}
                        className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-semibold text-[#071B35] cursor-pointer"
                      >
                        <span
                          aria-hidden="true"
                          className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${
                            state.deductsPaye
                              ? 'border-[#0055CC] bg-white'
                              : 'border-slate-400 bg-white'
                          }`}
                        >
                          {state.deductsPaye && (
                            <span className="w-2 h-2 rounded-full bg-[#0055CC]" />
                          )}
                        </span>
                        <span>Yes</span>
                      </button>

                      <button
                        type="button"
                        role="radio"
                        aria-checked={!state.deductsPaye}
                        onClick={() => onFieldChange('deductsPaye', false)}
                        className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-semibold text-[#071B35] cursor-pointer"
                      >
                        <span
                          aria-hidden="true"
                          className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${
                            !state.deductsPaye
                              ? 'border-[#0055CC] bg-white'
                              : 'border-slate-400 bg-white'
                          }`}
                        >
                          {!state.deductsPaye && (
                            <span className="w-2 h-2 rounded-full bg-[#0055CC]" />
                          )}
                        </span>
                        <span>No</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* 4. Monthly Deductions (Dynamic Rows Only) */}
              <div className="space-y-2">
                <div className={sectionHeaderClass}>
                  <h3>Monthly Deductions</h3>
                </div>

                {state.customDeductions.length > 0 && (
                  <div className="space-y-1.5 px-0.5">
                    <div className="hidden sm:grid sm:grid-cols-[1fr_140px_32px] gap-2 text-[11px] font-bold text-[#004A99]">
                      <span>Deduction Type</span>
                      <span>Amount (MWK)</span>
                      <span className="sr-only">Delete</span>
                    </div>

                    {state.customDeductions.map((deduction, index) => {
                      const customErr =
                        parsedFields.customDeductions[index]?.parsed.error ?? null;
                      return (
                        <div key={deduction.id}>
                          <div className="grid grid-cols-1 sm:grid-cols-[1fr_140px_auto] gap-1.5 sm:gap-2 items-center">
                            <input
                              id={`custom-deduction-name-${deduction.id}`}
                              type="text"
                              aria-label={`Deduction Type ${index + 1}`}
                              value={deduction.name}
                              onFocus={() => setFocusedRowId(deduction.id)}
                              onBlur={() =>
                                setFocusedRowId((curr) =>
                                  curr === deduction.id ? null : curr
                                )
                              }
                              onChange={(e) =>
                                onUpdateCustomDeduction(deduction.id, 'name', e.target.value)
                              }
                              placeholder="Enter deduction type (e.g. MASM, Staff Loan, SACCO Contribution)"
                              className={compactInputClass(false)}
                            />
                            <div className="grid grid-cols-[1fr_auto] sm:contents gap-1.5 items-center">
                              <input
                                id={`custom-deduction-amount-${deduction.id}`}
                                type="text"
                                inputMode="decimal"
                                aria-label={`Amount (MWK) ${index + 1}`}
                                value={deduction.amount}
                                onFocus={() => {
                                  setFocusedRowId(deduction.id);
                                  onUpdateCustomDeduction(
                                    deduction.id,
                                    'amount',
                                    unformatMonetaryOnFocus(deduction.amount)
                                  );
                                }}
                                onBlur={() => {
                                  setFocusedRowId((curr) =>
                                    curr === deduction.id ? null : curr
                                  );
                                  onUpdateCustomDeduction(
                                    deduction.id,
                                    'amount',
                                    formatMonetaryOnBlur(deduction.amount)
                                  );
                                }}
                                onChange={(e) =>
                                  handleFormattedMonetaryInput(e.currentTarget, (val) =>
                                    onUpdateCustomDeduction(deduction.id, 'amount', val)
                                  )
                                }
                                placeholder="Enter amount"
                                className={compactInputClass(Boolean(customErr))}
                              />
                              <button
                                type="button"
                                onClick={() => onDeleteCustomDeduction(deduction.id)}
                                aria-label="Delete"
                                title="Delete"
                                className="h-8 px-2.5 sm:w-8 sm:px-0 inline-flex items-center justify-center gap-1 rounded-md border border-rose-200 bg-white hover:bg-rose-50 text-rose-600 text-xs font-semibold transition-colors cursor-pointer shrink-0"
                              >
                                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                <span className="sm:hidden">Delete</span>
                              </button>
                            </div>
                          </div>
                          {customErr && (
                            <p className="mt-0.5 text-[11px] font-medium text-rose-600 sm:text-right">
                              {customErr}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                <button
                  type="button"
                  onClick={onAddCustomDeduction}
                  className="w-full h-8 px-3 rounded-md border border-[#00B1F0] bg-[#EBF9FF] hover:bg-[#D6F2FE] text-[#0074A3] text-xs sm:text-[13px] font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />
                  <span>Add Monthly Deduction</span>
                </button>
              </div>

              {/* Step 1 Bottom Actions */}
              <div className="pt-1 grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-2">
                <button
                  type="submit"
                  className="w-full h-9 px-4 rounded-md bg-[#00B1F0] hover:bg-[#009CD6] text-white text-xs sm:text-[13px] font-bold inline-flex items-center justify-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
                >
                  <Calculator className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Calculate Affordability</span>
                </button>

                <button
                  type="button"
                  onClick={handleResetAll}
                  className="h-9 px-4 rounded-md border border-[#00B1F0] bg-white hover:bg-[#EBF9FF] text-[#0074A3] text-xs sm:text-[13px] font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Clear / Reset</span>
                </button>
              </div>
            </motion.form>
          ) : (
            <motion.div
              key="affordability-step-2"
              initial={shouldReduceMotion ? false : { opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, x: 12 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="space-y-3"
            >
              {/* 1. Calculation Summary */}
              <div className="space-y-2">
                <div className={sectionHeaderClass}>
                  <h3>Calculation Summary</h3>
                </div>

                <div className="space-y-1.5 px-0.5">
                  <div className="grid grid-cols-[1fr_auto] gap-3 items-center py-0.5">
                    <span className="text-xs sm:text-[13px] font-semibold text-[#071B35]">
                      Gross Monthly Income
                    </span>
                    <span className="min-w-[160px] sm:min-w-[190px] rounded-md bg-[#E8F4FE] px-3 py-1 text-xs sm:text-[13px] font-bold text-[#071B35] tabular-nums text-right">
                      {formatMwk(result.grossMonthlyIncome)}
                    </span>
                  </div>

                  <div className="grid grid-cols-[1fr_auto] gap-3 items-center py-0.5">
                    <span className="text-xs sm:text-[13px] font-semibold text-[#071B35]">
                      Total Monthly Deductions
                    </span>
                    <span className="min-w-[160px] sm:min-w-[190px] rounded-md bg-[#FCE8EC] px-3 py-1 text-xs sm:text-[13px] font-extrabold text-[#881326] tabular-nums text-right">
                      {formatMwk(result.totalMonthlyDeductions)}
                    </span>
                  </div>

                  <div className="grid grid-cols-[1fr_auto] gap-3 items-center py-0.5">
                    <span className="text-xs sm:text-[13px] font-bold text-[#071B35]">
                      Net Monthly Salary
                    </span>
                    <span className="min-w-[160px] sm:min-w-[190px] rounded-md bg-[#E8F7EE] px-3 py-1 text-xs sm:text-[13px] font-extrabold text-[#071B35] tabular-nums text-right">
                      {formatMwk(result.netMonthlySalary)}
                    </span>
                  </div>
                </div>
              </div>

              {/* 2. Prominent Two-Result Structure: Affordability & Maximum Loan */}
              <div className="grid grid-cols-1 gap-2 w-full">
                {[
                  {
                    label: 'Affordability',
                    value: result.monthlyAffordability,
                    cardClass: 'bg-[#ECF9F1] border-[#B7E4C7]',
                    labelClass: 'text-[#14532D]',
                    valueClass: 'text-[#15803D]',
                  },
                  {
                    label: 'Maximum Loan',
                    value: result.maximumLoanAmount,
                    cardClass:
                      'bg-gradient-to-r from-[#DFF3FF] to-[#CBE9FD] border-[#9BD4FA]',
                    labelClass: 'text-[#003B7A]',
                    valueClass: 'text-[#003377]',
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className={`w-full min-h-[48px] rounded-lg border px-4 py-2.5 grid grid-cols-[1fr_auto] items-center gap-4 ${item.cardClass}`}
                  >
                    <span
                      className={`text-sm sm:text-[15px] font-extrabold leading-none text-left ${item.labelClass}`}
                    >
                      {item.label}
                    </span>
                    <span
                      className={`text-lg sm:text-xl font-black font-heading tabular-nums leading-none text-right whitespace-nowrap ${item.valueClass}`}
                    >
                      {formatMwk(item.value)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Step 2 Actions: Back / Edit Details + Clear / Reset */}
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
                  onClick={handleResetAll}
                  className="h-9 px-4 rounded-md border border-[#00B1F0] bg-white hover:bg-[#EBF9FF] text-[#0074A3] text-xs sm:text-[13px] font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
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
