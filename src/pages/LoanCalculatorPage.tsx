import React, { useState } from 'react';
import { ArrowRight, ChevronRight } from 'lucide-react';
import {
  AffordabilityCalculator,
  AffordabilityState,
  INITIAL_AFFORDABILITY_STATE,
} from '../components/calculator/AffordabilityCalculator';
import {
  INITIAL_LOAN_CALCULATOR_STATE,
  LoanCalculator,
  LoanCalculatorErrors,
  LoanCalculatorState,
  validateLoanCalculatorState,
} from '../components/calculator/LoanCalculator';
import {
  LoanCalculationResult,
  computeLoanBreakdown,
  formatMonetaryOnBlur,
  parseNumericField,
} from '../utils/calculatorFormulas';

export interface LoanCalculatorPageProps {
  onNavigate?: (path: string) => void;
}

type CalculatorTab = 'affordability' | 'loan';

export const LoanCalculatorPage: React.FC<LoanCalculatorPageProps> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState<CalculatorTab>('affordability');

  // Lifted state for Affordability Calculator (preserved across tab switches)
  const [affordabilityState, setAffordabilityState] = useState<AffordabilityState>(() => ({
    ...INITIAL_AFFORDABILITY_STATE,
    customDeductions: [],
  }));
  const [affordabilityStep, setAffordabilityStep] = useState<1 | 2>(1);

  // Lifted state for Loan Calculator (preserved across tab switches)
  const [loanState, setLoanState] = useState<LoanCalculatorState>(() => ({
    ...INITIAL_LOAN_CALCULATOR_STATE,
  }));
  const [loanErrors, setLoanErrors] = useState<LoanCalculatorErrors>({});
  const [loanResult, setLoanResult] = useState<LoanCalculationResult | null>(null);
  const [loanStep, setLoanStep] = useState<1 | 2>(1);

  // Affordability handlers
  const handleAffordabilityFieldChange = <K extends keyof AffordabilityState>(
    field: K,
    value: AffordabilityState[K]
  ) => {
    setAffordabilityState((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleAddCustomDeduction = () => {
    setAffordabilityState((prev) => ({
      ...prev,
      customDeductions: [
        ...prev.customDeductions,
        {
          id: `deduction-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name: '',
          amount: '',
        },
      ],
    }));
  };

  const handleUpdateCustomDeduction = (
    id: string,
    field: 'name' | 'amount',
    value: string
  ) => {
    setAffordabilityState((prev) => ({
      ...prev,
      customDeductions: prev.customDeductions.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      ),
    }));
  };

  const handleDeleteCustomDeduction = (id: string) => {
    setAffordabilityState((prev) => ({
      ...prev,
      customDeductions: prev.customDeductions.filter((item) => item.id !== id),
    }));
  };

  const handleResetAffordability = () => {
    setAffordabilityState({
      ...INITIAL_AFFORDABILITY_STATE,
      customDeductions: [],
    });
    setAffordabilityStep(1);
  };

  // Loan Calculator handlers
  const handleLoanFieldChange = <K extends keyof LoanCalculatorState>(
    field: K,
    value: LoanCalculatorState[K]
  ) => {
    setLoanState((prev) => ({
      ...prev,
      [field]: value,
    }));

    if (field === 'repaymentPeriod') {
      const parsedMonths = parseNumericField(value);
      if (parsedMonths !== null && !Number.isNaN(parsedMonths) && parsedMonths > 60) {
        setLoanErrors((prev) => ({
          ...prev,
          repaymentPeriod: 'Maximum repayment period is 60 months.',
        }));
        setLoanResult(null);
        return;
      }
    }

    setLoanErrors((prev) => {
      if (!prev[field]) return prev;
      const copy = { ...prev };
      delete copy[field];
      return copy;
    });
  };

  const handleCalculateLoan = (e: React.FormEvent) => {
    e.preventDefault();
    const outcome = validateLoanCalculatorState(loanState);
    setLoanErrors(outcome.errors);

    if (!outcome.isValid || !outcome.parsed) {
      setLoanResult(null);
      return;
    }

    setLoanState((prev) => ({
      ...prev,
      loanAmount: formatMonetaryOnBlur(prev.loanAmount),
      loanOffsetAmount:
        prev.loanOffsetAmount.trim() !== ''
          ? formatMonetaryOnBlur(prev.loanOffsetAmount)
          : '',
    }));

    setLoanResult(
      computeLoanBreakdown(
        outcome.parsed.loanAmount,
        outcome.parsed.repaymentMonths,
        outcome.parsed.annualInterestRate,
        outcome.parsed.offsetAmount
      )
    );
    setLoanStep(2);
  };

  const handleResetLoan = () => {
    setLoanState({ ...INITIAL_LOAN_CALCULATOR_STATE });
    setLoanErrors({});
    setLoanResult(null);
    setLoanStep(1);
  };

  return (
    <div className="w-full bg-white min-h-screen text-[#071B35] font-sans antialiased">
      {/* 1. HERO / PAGE HEADING SECTION */}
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
              Check your borrowing affordability and estimate your monthly loan repayments, applicable
              fees and net loan disbursement before submitting an application.
            </p>
          </div>
        </div>
      </section>

      {/* 2. SWITCHABLE TWO-STEP CALCULATOR SECTION */}
      <section className="py-6 sm:py-8 bg-[#EEF3F8] border-b border-slate-200/70">
        <div className="max-w-xl mx-auto px-4 sm:px-6 space-y-4">
          {/* Two Switchable Calculator Tabs */}
          <div
            role="tablist"
            aria-label="Polymed SACCO Calculators"
            className="w-full bg-white rounded-xl sm:rounded-full border border-[#CBE0F5] shadow-xs p-1 grid grid-cols-1 sm:grid-cols-2 gap-1 sm:gap-0 items-center"
          >
            <div className="sm:px-0.5">
              <button
                type="button"
                role="tab"
                id="tab-affordability-calculator"
                aria-selected={activeTab === 'affordability'}
                aria-controls="panel-affordability-calculator"
                onClick={() => setActiveTab('affordability')}
                className={`w-full rounded-lg sm:rounded-full px-4 py-2 text-xs sm:text-sm font-bold transition-colors duration-200 cursor-pointer text-center ${
                  activeTab === 'affordability'
                    ? 'bg-[#00B1F0] text-white shadow-xs'
                    : 'bg-transparent text-[#071B35] hover:bg-[#F4F8FD]'
                }`}
              >
                Affordability Calculator
              </button>
            </div>

            <div className="relative flex items-center sm:px-0.5">
              <span
                aria-hidden="true"
                className="hidden sm:block absolute left-0 top-1/2 -translate-y-1/2 h-5 w-px bg-slate-200"
              />
              <button
                type="button"
                role="tab"
                id="tab-loan-calculator"
                aria-selected={activeTab === 'loan'}
                aria-controls="panel-loan-calculator"
                onClick={() => setActiveTab('loan')}
                className={`w-full rounded-lg sm:rounded-full px-4 py-2 text-xs sm:text-sm font-bold transition-colors duration-200 cursor-pointer text-center ${
                  activeTab === 'loan'
                    ? 'bg-[#00B1F0] text-white shadow-xs'
                    : 'bg-transparent text-[#071B35] hover:bg-[#F4F8FD]'
                }`}
              >
                Loan Calculator
              </button>
            </div>
          </div>

          {/* Render ONLY Selected Calculator */}
          {activeTab === 'affordability' ? (
            <div
              role="tabpanel"
              id="panel-affordability-calculator"
              aria-labelledby="tab-affordability-calculator"
            >
              <AffordabilityCalculator
                state={affordabilityState}
                step={affordabilityStep}
                onStepChange={setAffordabilityStep}
                onFieldChange={handleAffordabilityFieldChange}
                onAddCustomDeduction={handleAddCustomDeduction}
                onUpdateCustomDeduction={handleUpdateCustomDeduction}
                onDeleteCustomDeduction={handleDeleteCustomDeduction}
                onReset={handleResetAffordability}
              />
            </div>
          ) : (
            <div
              role="tabpanel"
              id="panel-loan-calculator"
              aria-labelledby="tab-loan-calculator"
            >
              <LoanCalculator
                state={loanState}
                errors={loanErrors}
                result={loanResult}
                step={loanStep}
                onStepChange={setLoanStep}
                onFieldChange={handleLoanFieldChange}
                onCalculate={handleCalculateLoan}
                onReset={handleResetLoan}
              />
            </div>
          )}
        </div>
      </section>

      {/* 3. HELPFUL INFORMATION SECTION */}
      <section className="py-10 sm:py-12 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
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
