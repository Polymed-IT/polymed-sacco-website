import React, { useState } from 'react';
import { X, Calculator, CheckCircle2, Coins, ArrowRight } from 'lucide-react';
import confetti from 'canvas-confetti';

interface LoanApplicationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LoanApplicationModal: React.FC<LoanApplicationModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [loanType, setLoanType] = useState('Development Loan');
  const [principalMWK, setPrincipalMWK] = useState(1500000);
  const [tenureMonths, setTenureMonths] = useState(12);
  const [applicantName, setApplicantName] = useState('');
  const [phone, setPhone] = useState('');
  const [memberNo, setMemberNo] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  if (!isOpen) return null;

  // Interest Rates (Annualized nominal rate for SACCO)
  const getInterestRate = () => {
    switch (loanType) {
      case 'Emergency Loan':
        return 0.12; // 12% p.a.
      case 'Development Loan':
        return 0.14; // 14% p.a.
      case 'Salary Advance':
        return 0.10; // 10% p.a.
      case 'Education Loan':
        return 0.11; // 11% p.a.
      case 'Asset Finance':
        return 0.15; // 15% p.a.
      default:
        return 0.14;
    }
  };

  const annualRate = getInterestRate();
  const monthlyRate = annualRate / 12;

  // Monthly Installment calculation using amortization formula
  const calculateMonthlyInstallment = () => {
    if (monthlyRate === 0) return principalMWK / tenureMonths;
    const numerator = monthlyRate * Math.pow(1 + monthlyRate, tenureMonths);
    const denominator = Math.pow(1 + monthlyRate, tenureMonths) - 1;
    return (principalMWK * numerator) / denominator;
  };

  const monthlyInstallment = Math.round(calculateMonthlyInstallment());
  const totalRepayment = Math.round(monthlyInstallment * tenureMonths);
  const totalInterest = Math.round(totalRepayment - principalMWK);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitted(true);
    confetti({
      particleCount: 120,
      spread: 80,
      origin: { y: 0.6 },
    });
  };

  const handleResetAndClose = () => {
    setIsSubmitted(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-slate-100 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-[#03152d] text-white p-6 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-600/30 text-blue-400 border border-blue-500/40 flex items-center justify-center">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl font-bold font-heading">Apply for a Loan & MWK Calculator</h3>
              <p className="text-xs text-blue-300">Quick processing with friendly repayment terms</p>
            </div>
          </div>
          <button
            onClick={handleResetAndClose}
            className="p-2 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {isSubmitted ? (
            <div className="text-center py-10 space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h4 className="text-2xl font-bold text-slate-900 font-heading">
                Loan Application Received!
              </h4>
              <p className="text-slate-600 max-w-md mx-auto text-sm leading-relaxed">
                Thank you <strong className="text-slate-900">{applicantName}</strong>. Your loan request for{' '}
                <strong className="text-[#00AEEF]">MWK {principalMWK.toLocaleString()}</strong> over {tenureMonths} months has been submitted for swift appraisal. Loan Reference: <span className="font-mono font-bold text-[#00AEEF]">POL-LN-{Math.floor(100000 + Math.random() * 900000)}</span>.
              </p>
              <div className="pt-4">
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="px-8 py-3 rounded-full bg-[#00AEEF] text-white text-sm font-semibold shadow-md hover:bg-[#009cd7] transition-all"
                >
                  Close & Return
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Interactive Calculator Section */}
              <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200/80 space-y-4">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                  <Coins className="w-4 h-4 text-[#00AEEF]" /> MWK Loan Repayment Calculator
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Loan Product Type
                    </label>
                    <select
                      value={loanType}
                      onChange={(e) => setLoanType(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-[#00AEEF] focus:outline-none"
                    >
                      <option value="Emergency Loan">Emergency Loan (12% p.a.)</option>
                      <option value="Development Loan">Development Loan (14% p.a.)</option>
                      <option value="Salary Advance">Salary Advance (10% p.a.)</option>
                      <option value="Education Loan">Education Savings Loan (11% p.a.)</option>
                      <option value="Asset Finance">Asset Financing (15% p.a.)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Loan Tenure (Months)
                    </label>
                    <select
                      value={tenureMonths}
                      onChange={(e) => setTenureMonths(Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-[#00AEEF] focus:outline-none"
                    >
                      <option value={3}>3 Months</option>
                      <option value={6}>6 Months</option>
                      <option value={12}>12 Months (1 Year)</option>
                      <option value={24}>24 Months (2 Years)</option>
                      <option value={36}>36 Months (3 Years)</option>
                      <option value={48}>48 Months (4 Years)</option>
                    </select>
                  </div>
                </div>

                {/* Amount Slider */}
                <div>
                  <div className="flex justify-between items-center mb-1 text-xs font-bold text-slate-700">
                    <span>Desired Loan Amount</span>
                    <span className="text-[#00AEEF] text-base font-extrabold">
                      MWK {principalMWK.toLocaleString()}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={100000}
                    max={15000000}
                    step={100000}
                    value={principalMWK}
                    onChange={(e) => setPrincipalMWK(Number(e.target.value))}
                    className="w-full accent-[#00AEEF] h-2 bg-slate-200 rounded-lg cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 font-medium mt-1">
                    <span>MWK 100,000</span>
                    <span>MWK 15,000,000</span>
                  </div>
                </div>

                {/* Live Calculation Results Card */}
                <div className="bg-white rounded-xl p-4 border border-[#E8F7FF] shadow-sm grid grid-cols-3 gap-2 text-center divide-x divide-slate-100">
                  <div>
                    <span className="block text-[11px] text-slate-500 font-semibold">Monthly Installment</span>
                    <span className="text-sm sm:text-base font-extrabold text-[#00AEEF]">
                      MWK {monthlyInstallment.toLocaleString()}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[11px] text-slate-500 font-semibold">Total Interest</span>
                    <span className="text-sm sm:text-base font-bold text-slate-700">
                      MWK {totalInterest.toLocaleString()}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[11px] text-slate-500 font-semibold">Total Repayable</span>
                    <span className="text-sm sm:text-base font-bold text-slate-800">
                      MWK {totalRepayment.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Applicant Info Section */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Applicant Information
                </h4>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={applicantName}
                    onChange={(e) => setApplicantName(e.target.value)}
                    placeholder="e.g. Grace Banda"
                    className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Phone Number (+265) *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+265 888 123 456"
                      className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-600 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Polymed SACCO Member Number (Optional)
                    </label>
                    <input
                      type="text"
                      value={memberNo}
                      onChange={(e) => setMemberNo(e.target.value)}
                      placeholder="e.g. POL-8910"
                      className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-600 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="px-5 py-2.5 rounded-full border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#00AEEF] text-white text-xs font-bold shadow-md hover:bg-[#009cd7] transition-all cursor-pointer"
                >
                  <span>Submit Loan Application</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
