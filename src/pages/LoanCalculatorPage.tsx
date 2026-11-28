import React, { useState } from 'react';
import {
  ChevronRight,
  Calculator,
  RotateCcw,
  AlertCircle,
  Info,
  ArrowRight,
} from 'lucide-react';

export interface LoanCalculatorPageProps {
  onNavigate?: (path: string) => void;
}

interface LoanCalculationResult {
  principal: number;
  annualRate: number;
  months: number;
  monthlyRepayment: number;
  totalInterest: number;
  totalRepayment: number;
}

interface FormErrors {
  loanAmount?: string;
  annualInterestRate?: string;
  repaymentPeriod?: string;
}

function formatMwk(value: number): string {
  return `MWK ${value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function computeReducingBalance(
  principal: number,
  annualInterestRate: number,
  repaymentMonths: number
): LoanCalculationResult {
  const monthlyRate = annualInterestRate / 12 / 100;

  let monthlyRepayment: number;
  if (monthlyRate === 0) {
    monthlyRepayment = principal / repaymentMonths;
  } else {
    const compoundFactor = Math.pow(1 + monthlyRate, repaymentMonths);
    monthlyRepayment =
      (principal * monthlyRate * compoundFactor) / (compoundFactor - 1);
  }

  const totalRepayment = monthlyRepayment * repaymentMonths;
  const totalInterest = Math.max(0, totalRepayment - principal);

  return {
    principal,
    annualRate: annualInterestRate,
    months: repaymentMonths,
    monthlyRepayment,
    totalInterest,
    totalRepayment,
  };
}

export const LoanCalculatorPage: React.FC<LoanCalculatorPageProps> = ({ onNavigate }) => {
  const [loanAmount, setLoanAmount] = useState<string>('');
  const [annualInterestRate, setAnnualInterestRate] = useState<string>('');
  const [repaymentPeriod, setRepaymentPeriod] = useState<string>('');
  const [repaymentFrequency] = useState<'Monthly'>('Monthly');
  const [errors, setErrors] = useState<FormErrors>({});
  const [result, setResult] = useState<LoanCalculationResult | null>(null);

  const validateAndParse = (
    amountStr: string,
    rateStr: string,
    periodStr: string
  ): {
    isValid: boolean;
    errors: FormErrors;
    parsed?: { principal: number; rate: number; months: number };
  } => {
    const nextErrors: FormErrors = {};

    const cleanAmount = amountStr.replace(/,/g, '').trim();
    const principal = Number(cleanAmount);
    if (!cleanAmount) {
      nextErrors.loanAmount = 'Please enter a loan amount in MWK.';
    } else if (!Number.isFinite(principal) || principal <= 0) {
      nextErrors.loanAmount = 'Loan amount must be greater than 0 MWK.';
    }

    const cleanRate = rateStr.trim();
    const rate = Number(cleanRate);
    if (cleanRate === '') {
      nextErrors.annualInterestRate = 'Please enter the annual interest rate (%).';
    } else if (!Number.isFinite(rate) || rate < 0 || rate > 500) {
      nextErrors.annualInterestRate =
        'Annual interest rate must be 0% or higher (up to 500%).';
    }

    const cleanPeriod = periodStr.trim();
    const months = Number(cleanPeriod);
    if (!cleanPeriod) {
      nextErrors.repaymentPeriod = 'Please enter a repayment period in months.';
    } else if (!Number.isFinite(months) || !Number.isInteger(months) || months < 1 || months > 600) {
      nextErrors.repaymentPeriod =
        'Repayment period must be a whole number between 1 and 600 months.';
    }

    if (Object.keys(nextErrors).length > 0) {
      return { isValid: false, errors: nextErrors };
    }

    return {
      isValid: true,
      errors: {},
      parsed: { principal, rate, months },
    };
  };

  const handleFieldUpdate = (
    field: 'loanAmount' | 'annualInterestRate' | 'repaymentPeriod',
    rawValue: string
  ) => {
    const nextAmount = field === 'loanAmount' ? rawValue : loanAmount;
    const nextRate = field === 'annualInterestRate' ? rawValue : annualInterestRate;
    const nextPeriod = field === 'repaymentPeriod' ? rawValue : repaymentPeriod;

    if (field === 'loanAmount') setLoanAmount(rawValue);
    if (field === 'annualInterestRate') setAnnualInterestRate(rawValue);
    if (field === 'repaymentPeriod') setRepaymentPeriod(rawValue);

    setErrors((prev) => {
      if (!prev[field]) return prev;
      const copy = { ...prev };
      delete copy[field];
      return copy;
    });

    // If a calculation has already been displayed, keep it synced when valid
    if (result !== null) {
      const check = validateAndParse(nextAmount, nextRate, nextPeriod);
      if (check.isValid && check.parsed) {
        setResult(
          computeReducingBalance(
            check.parsed.principal,
            check.parsed.rate,
            check.parsed.months
          )
        );
      }
    }
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateAndParse(loanAmount, annualInterestRate, repaymentPeriod);
    setErrors(check.errors);

    if (!check.isValid || !check.parsed) {
      setResult(null);
      return;
    }

    setResult(
      computeReducingBalance(
        check.parsed.principal,
        check.parsed.rate,
        check.parsed.months
      )
    );
  };

  const handleReset = () => {
    setLoanAmount('');
    setAnnualInterestRate('');
    setRepaymentPeriod('');
    setErrors({});
    setResult(null);
  };

  return (
    <div className="w-full bg-white min-h-screen text-[#071B35] font-sans antialiased">
      {/* 1. HERO / PAGE HEADING SECTION (Light-Blue Gradient Banner) */}
      <section className="relative w-full bg-gradient-to-r from-[#edf4fe] via-[#f3f7fd] to-[#e8f1fd] overflow-hidden py-8 sm:py-11 border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-slate-500 font-medium mb-4"
          >
            <button
              type="button"
              onClick={() => onNavigate?.('/')}
              className="hover:text-[#00B1F0] transition-colors cursor-pointer"
            >
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-[#00B1F0] font-semibold">Loan Calculator</span>
          </nav>

          {/* Heading & Subtitle */}
          <div className="max-w-2xl space-y-2.5">
            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-black leading-[1.08] font-heading tracking-tight uppercase">
              <span className="text-[#071B35]">LOAN </span>
              <span className="text-[#00B1F0]">CALCULATOR</span>
            </h1>
            <div className="w-16 h-1.5 bg-[#00B1F0] rounded-full" />
            <p className="text-xs sm:text-sm md:text-[15px] text-slate-700 font-normal leading-relaxed pt-1">
              Estimate your monthly loan repayments, total interest payable, and total repayment
              amount using our reducing-balance calculator before submitting an application.
            </p>
          </div>
        </div>
      </section>

      {/* 2. LOAN CALCULATOR SECTION (Light Grey-Blue Background with Rounded White Calculator Card) */}
      <section className="py-10 sm:py-14 bg-[#EEF3F8] border-b border-slate-200/70">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl border border-[#CBE0F5] shadow-md overflow-hidden">
            {/* Sky-Blue Card Banner */}
            <div className="bg-gradient-to-r from-[#0099D8] to-[#00B1F0] text-white px-5 sm:px-7 py-3.5 flex items-center gap-3">
              <Calculator className="w-5 h-5 stroke-[2.2] shrink-0" />
              <h2 className="text-base sm:text-lg font-extrabold font-heading tracking-tight">
                Reducing-Balance Loan Repayment Estimator
              </h2>
            </div>

            <div className="p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start">
              {/* LEFT: Calculator Inputs Form */}
              <form onSubmit={handleCalculate} noValidate className="lg:col-span-7 space-y-5">
                {Object.keys(errors).length > 0 && (
                  <div
                    role="alert"
                    className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2.5 text-xs sm:text-sm text-rose-700 font-medium"
                  >
                    <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                    <span>{Object.values(errors)[0]}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                  {/* Loan Amount (MWK) */}
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="calc-loanAmount"
                      className="block text-xs sm:text-sm font-bold text-[#071B35] mb-1.5"
                    >
                      Loan Amount (MWK) <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="calc-loanAmount"
                      type="text"
                      inputMode="decimal"
                      value={loanAmount}
                      onChange={(e) =>
                        handleFieldUpdate(
                          'loanAmount',
                          e.target.value.replace(/[^\d.,]/g, '')
                        )
                      }
                      placeholder="e.g. 1000000"
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-sm bg-white text-[#071B35] focus:outline-none focus:ring-2 focus:ring-[#00B1F0]/25 ${
                        errors.loanAmount
                          ? 'border-rose-400'
                          : 'border-[#B6D4F1] focus:border-[#00B1F0]'
                      }`}
                    />
                    {errors.loanAmount && (
                      <p className="mt-1 text-xs font-medium text-rose-600">{errors.loanAmount}</p>
                    )}
                  </div>

                  {/* Annual Interest Rate (%) */}
                  <div>
                    <label
                      htmlFor="calc-interestRate"
                      className="block text-xs sm:text-sm font-bold text-[#071B35] mb-1.5"
                    >
                      Annual Interest Rate (%) <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="calc-interestRate"
                      type="text"
                      inputMode="decimal"
                      value={annualInterestRate}
                      onChange={(e) =>
                        handleFieldUpdate(
                          'annualInterestRate',
                          e.target.value.replace(/[^\d.]/g, '')
                        )
                      }
                      placeholder="e.g. 18"
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-sm bg-white text-[#071B35] focus:outline-none focus:ring-2 focus:ring-[#00B1F0]/25 ${
                        errors.annualInterestRate
                          ? 'border-rose-400'
                          : 'border-[#B6D4F1] focus:border-[#00B1F0]'
                      }`}
                    />
                    {errors.annualInterestRate && (
                      <p className="mt-1 text-xs font-medium text-rose-600">
                        {errors.annualInterestRate}
                      </p>
                    )}
                  </div>

                  {/* Repayment Period (months) */}
                  <div>
                    <label
                      htmlFor="calc-repaymentPeriod"
                      className="block text-xs sm:text-sm font-bold text-[#071B35] mb-1.5"
                    >
                      Repayment Period (months) <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="calc-repaymentPeriod"
                      type="text"
                      inputMode="numeric"
                      value={repaymentPeriod}
                      onChange={(e) =>
                        handleFieldUpdate('repaymentPeriod', e.target.value.replace(/\D/g, ''))
                      }
                      placeholder="e.g. 12"
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-sm bg-white text-[#071B35] focus:outline-none focus:ring-2 focus:ring-[#00B1F0]/25 ${
                        errors.repaymentPeriod
                          ? 'border-rose-400'
                          : 'border-[#B6D4F1] focus:border-[#00B1F0]'
                      }`}
                    />
                    {errors.repaymentPeriod && (
                      <p className="mt-1 text-xs font-medium text-rose-600">
                        {errors.repaymentPeriod}
                      </p>
                    )}
                  </div>

                  {/* Repayment Frequency (Monthly) */}
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="calc-frequency"
                      className="block text-xs sm:text-sm font-bold text-[#071B35] mb-1.5"
                    >
                      Repayment Frequency
                    </label>
                    <select
                      id="calc-frequency"
                      value={repaymentFrequency}
                      onChange={() => {}}
                      aria-label="Repayment Frequency"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#B6D4F1] text-sm bg-[#F5F9FD] text-[#071B35] font-semibold focus:outline-none focus:ring-2 focus:ring-[#00B1F0]/25"
                    >
                      <option value="Monthly">Monthly</option>
                    </select>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#00B1F0] hover:bg-[#009cd6] text-white text-sm font-bold shadow-sm transition-colors cursor-pointer"
                  >
                    <Calculator className="w-4 h-4" />
                    <span>Calculate Loan</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-[#00B1F0] bg-white hover:bg-[#EAF5FF] text-[#071B35] text-sm font-bold transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4 text-[#00B1F0]" />
                    <span>Reset Calculator</span>
                  </button>
                </div>
              </form>

              {/* RIGHT: Estimated Results Panel */}
              <div className="lg:col-span-5">
                <div className="rounded-2xl border border-[#CBE0F5] bg-[#EAF3FD] p-5 sm:p-6 space-y-4">
                  <div className="flex items-center justify-between gap-2 border-b border-[#CBE0F5] pb-3">
                    <h3 className="text-base sm:text-lg font-extrabold text-[#071B35] font-heading">
                      Estimated Loan Summary
                    </h3>
                    <span className="text-[11px] font-bold uppercase tracking-wide text-[#0077B6] bg-white px-2.5 py-0.5 rounded-md border border-[#CBE0F5]">
                      Estimate
                    </span>
                  </div>

                  {result ? (
                    <div className="space-y-3.5">
                      {/* Estimated Monthly Repayment */}
                      <div className="bg-white rounded-xl border border-[#CBE0F5] p-4 shadow-2xs">
                        <p className="text-xs font-bold text-slate-600 uppercase tracking-wide">
                          Estimated Monthly Repayment
                        </p>
                        <p className="mt-1 text-2xl sm:text-[26px] font-black text-[#00B1F0] font-heading tabular-nums">
                          {formatMwk(result.monthlyRepayment)}
                        </p>
                      </div>

                      {/* Total Interest Payable (Estimate) */}
                      <div className="bg-white rounded-xl border border-[#CBE0F5] p-3.5 flex items-center justify-between gap-3">
                        <div>
                          <p className="text-xs font-bold text-[#071B35]">
                            Total Interest Payable
                          </p>
                          <p className="text-[11px] text-slate-500">Estimated total interest</p>
                        </div>
                        <p className="text-sm sm:text-base font-extrabold text-[#071B35] tabular-nums text-right">
                          {formatMwk(result.totalInterest)}
                        </p>
                      </div>

                      {/* Total Loan Repayment (Estimate) */}
                      <div className="bg-white rounded-xl border border-[#CBE0F5] p-3.5 flex items-center justify-between gap-3">
                        <div>
                          <p className="text-xs font-bold text-[#071B35]">
                            Total Loan Repayment
                          </p>
                          <p className="text-[11px] text-slate-500">
                            Estimated principal + interest ({result.months}{' '}
                            {result.months === 1 ? 'month' : 'months'})
                          </p>
                        </div>
                        <p className="text-sm sm:text-base font-extrabold text-[#071B35] tabular-nums text-right">
                          {formatMwk(result.totalRepayment)}
                        </p>
                      </div>

                      <div className="pt-1">
                        <button
                          type="button"
                          onClick={() => onNavigate?.('/applications/loan')}
                          className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#00B1F0] hover:bg-[#009cd6] text-white text-sm font-bold transition-colors shadow-xs cursor-pointer"
                        >
                          <span>Proceed to Loan Application</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-white/80 rounded-xl border border-[#CBE0F5] p-5 text-center space-y-2">
                      <Calculator className="w-8 h-8 text-[#00B1F0] mx-auto stroke-[1.8]" />
                      <p className="text-sm font-bold text-[#071B35]">
                        Enter your loan details
                      </p>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        Provide your desired loan amount, annual interest rate, and repayment period,
                        then click <strong>Calculate Loan</strong> to view your estimated repayment
                        figures.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Required Disclaimer */}
            <div className="px-5 sm:px-8 pb-6">
              <div className="rounded-xl bg-[#F5F9FD] border border-[#DCE8F6] px-4 py-3 flex items-start gap-2.5 text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                <Info className="w-4 h-4 text-[#00B1F0] shrink-0 mt-0.5" />
                <p>
                  These calculations are estimates only and do not constitute loan approval. Actual
                  interest rates, repayment terms and eligibility are subject to Polymed SACCO&apos;s
                  lending policies.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. HELPFUL INFORMATION SECTION (White Background) */}
      <section className="py-10 sm:py-12 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-slate-200/80 bg-[#F8FBFF] p-6 sm:p-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-base sm:text-lg font-extrabold text-[#071B35] font-heading">
                Ready to Apply for a Polymed SACCO Loan?
              </h3>
              <p className="text-xs sm:text-sm text-slate-600">
                Complete our online loan application form or contact our Member Relations team for
                personalized guidance.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate?.('/applications/loan')}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#00B1F0] hover:bg-[#009cd6] text-white text-sm font-bold transition-colors shrink-0 cursor-pointer"
            >
              <span>Apply Online</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LoanCalculatorPage;
