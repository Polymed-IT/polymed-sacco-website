import React, { useState } from 'react';
import { X, CheckCircle2, User, Briefcase, CreditCard, Shield, ChevronRight, ChevronLeft } from 'lucide-react';
import confetti from 'canvas-confetti';

interface MemberApplicationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MemberApplicationModal: React.FC<MemberApplicationModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [step, setStep] = useState(1);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    nationalId: '',
    phone: '',
    email: '',
    employmentSector: 'Civil Service',
    employerName: '',
    monthlyIncomeMWK: '250000',
    initialSharesMWK: '50000',
    monthlySavingsMWK: '20000',
    nextOfKinName: '',
    nextOfKinPhone: '',
    agreeTerms: false,
  });

  if (!isOpen) return null;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData((prev) => ({ ...prev, [name]: checked }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 3) {
      setStep(step + 1);
    } else {
      // Submit form
      setIsSubmitted(true);
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });
    }
  };

  const handleResetAndClose = () => {
    setStep(1);
    setIsSubmitted(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-slate-100 flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="bg-[#03152d] text-white p-6 flex items-center justify-between border-b border-slate-800">
          <div>
            <h3 className="text-xl font-bold font-heading">Polymed SACCO Membership Application</h3>
            <p className="text-xs text-blue-300">Join over 10,000 members across Malawi</p>
          </div>
          <button
            onClick={handleResetAndClose}
            className="p-2 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Area */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {isSubmitted ? (
            <div className="text-center py-10 space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h4 className="text-2xl font-bold text-slate-900 font-heading">
                Application Submitted Successfully!
              </h4>
              <p className="text-slate-600 max-w-md mx-auto text-sm leading-relaxed">
                Zikomo! Thank you <strong className="text-slate-900">{formData.fullName}</strong>. Your membership request has been submitted to Polymed SACCO Blantyre Head Office. Reference: <span className="font-mono font-bold text-blue-700">POL-MBR-{Math.floor(100000 + Math.random() * 900000)}</span>.
              </p>
              <div className="pt-4">
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="px-8 py-3 rounded-full bg-[#00AEEF] text-white text-sm font-semibold shadow-md hover:bg-[#009cd7] transition-all"
                >
                  Return to Portal
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Step Progress Bar */}
              <div className="flex items-center justify-between px-4 pb-4 border-b border-slate-100 text-xs font-semibold text-slate-500">
                <span className={`flex items-center gap-1.5 ${step >= 1 ? 'text-[#00AEEF]' : ''}`}>
                  <User className="w-4 h-4" /> 1. Personal Details
                </span>
                <span className={`flex items-center gap-1.5 ${step >= 2 ? 'text-[#00AEEF]' : ''}`}>
                  <Briefcase className="w-4 h-4" /> 2. Employment & Savings
                </span>
                <span className={`flex items-center gap-1.5 ${step >= 3 ? 'text-[#00AEEF]' : ''}`}>
                  <Shield className="w-4 h-4" /> 3. Verification & Submit
                </span>
              </div>

              <form onSubmit={handleNext} className="space-y-4">
                {step === 1 && (
                  <div className="space-y-4 animate-in fade-in duration-200">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                        Full Name (as on National ID) *
                      </label>
                      <input
                        type="text"
                        name="fullName"
                        required
                        value={formData.fullName}
                        onChange={handleInputChange}
                        placeholder="e.g. Kondwani Phiri"
                        className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-600 focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                          National ID / Passport Number *
                        </label>
                        <input
                          type="text"
                          name="nationalId"
                          required
                          value={formData.nationalId}
                          onChange={handleInputChange}
                          placeholder="e.g. 12A34567"
                          className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-600 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                          Phone Number (+265) *
                        </label>
                        <input
                          type="tel"
                          name="phone"
                          required
                          value={formData.phone}
                          onChange={handleInputChange}
                          placeholder="+265 999 123 456"
                          className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-600 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                        Email Address
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="kondwani@example.com"
                        className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-600 focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-4 animate-in fade-in duration-200">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                          Employment Sector *
                        </label>
                        <select
                          name="employmentSector"
                          value={formData.employmentSector}
                          onChange={handleInputChange}
                          className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-600 focus:outline-none bg-white"
                        >
                          <option value="Civil Service">Civil Servant (Government)</option>
                          <option value="Healthcare">Healthcare Worker</option>
                          <option value="Teaching/Education">Teaching / Education</option>
                          <option value="Private Sector">Private Sector Employee</option>
                          <option value="Business Owner">Business Owner / Trader</option>
                          <option value="Community Group">Community Group Member</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                          Employer / Business Name *
                        </label>
                        <input
                          type="text"
                          name="employerName"
                          required
                          value={formData.employerName}
                          onChange={handleInputChange}
                          placeholder="e.g. Ministry of Health"
                          className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-600 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                          Initial Share Capital (MWK) *
                        </label>
                        <input
                          type="number"
                          name="initialSharesMWK"
                          required
                          value={formData.initialSharesMWK}
                          onChange={handleInputChange}
                          className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-600 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                          Monthly Savings Plan (MWK) *
                        </label>
                        <input
                          type="number"
                          name="monthlySavingsMWK"
                          required
                          value={formData.monthlySavingsMWK}
                          onChange={handleInputChange}
                          className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-600 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div className="space-y-4 animate-in fade-in duration-200">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                          Next of Kin Full Name *
                        </label>
                        <input
                          type="text"
                          name="nextOfKinName"
                          required
                          value={formData.nextOfKinName}
                          onChange={handleInputChange}
                          placeholder="e.g. Mary Phiri"
                          className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-600 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                          Next of Kin Phone *
                        </label>
                        <input
                          type="tel"
                          name="nextOfKinPhone"
                          required
                          value={formData.nextOfKinPhone}
                          onChange={handleInputChange}
                          placeholder="+265 888 765 432"
                          className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-600 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="pt-2">
                      <label className="flex items-start gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          name="agreeTerms"
                          required
                          checked={formData.agreeTerms}
                          onChange={handleInputChange}
                          className="mt-1 w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                        />
                        <span className="text-xs text-slate-600 leading-relaxed">
                          I declare that the information supplied is true and accurate. I agree to abide by the Polymed SACCO By-Laws and monthly share contribution requirements.
                        </span>
                      </label>
                    </div>
                  </div>
                )}

                {/* Navigation Buttons */}
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  {step > 1 ? (
                    <button
                      type="button"
                      onClick={() => setStep(step - 1)}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" /> Previous
                    </button>
                  ) : (
                    <div />
                  )}

                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-[#00AEEF] text-white text-xs font-bold shadow-md hover:bg-[#009cd7] transition-all cursor-pointer"
                  >
                    <span>{step === 3 ? 'Submit Registration' : 'Continue'}</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
