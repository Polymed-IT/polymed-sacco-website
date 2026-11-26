import React, { useState } from 'react';
import { X, CheckCircle2, Smartphone, Upload, FileText, Trash2, ArrowRight } from 'lucide-react';
import confetti from 'canvas-confetti';

interface MobileBankingApplicationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MobileBankingApplicationModal: React.FC<MobileBankingApplicationModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [referenceNo, setReferenceNo] = useState('');
  const [attachedFiles, setAttachedFiles] = useState<File[]>([]);
  const [formData, setFormData] = useState({
    memberNumber: '',
    fullName: '',
    nationalId: '',
    registeredMobile: '',
    networkOperator: 'Airtel Malawi',
    email: '',
    branchPreference: 'Blantyre Head Office',
    serviceChannel: 'Both USSD (*327#) & Mobile App',
    dailyLimitTier: 'Standard (MWK 250,000 / day)',
    declarationAccepted: false,
  });

  if (!isOpen) return null;

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData((prev) => ({ ...prev, [name]: checked }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleFileAdd = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const incoming = Array.from(e.target.files);
    setAttachedFiles((prev) => [...prev, ...incoming].slice(0, 4));
    e.target.value = '';
  };

  const handleRemoveFile = (index: number) => {
    setAttachedFiles((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ref = `POL-MB-${Math.floor(100000 + Math.random() * 900000)}`;
    setReferenceNo(ref);
    setIsSubmitted(true);
    confetti({
      particleCount: 90,
      spread: 70,
      origin: { y: 0.6 },
    });
  };

  const handleResetAndClose = () => {
    setIsSubmitted(false);
    setReferenceNo('');
    setAttachedFiles([]);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-slate-100 flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="bg-[#03152d] text-white p-6 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-600/30 text-[#00AEEF] border border-blue-500/40 flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl font-bold font-heading">Mobile Banking Registration Form</h3>
              <p className="text-xs text-blue-300">Enrol for Polymed SACCO USSD (*327#) &amp; Mobile App access</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleResetAndClose}
            aria-label="Close mobile banking registration form"
            className="p-2 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Area */}
        <div className="p-6 overflow-y-auto flex-1">
          {isSubmitted ? (
            <div className="text-center py-10 space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h4 className="text-2xl font-bold text-slate-900 font-heading">
                Mobile Banking Registration Submitted!
              </h4>
              <p className="text-slate-600 max-w-md mx-auto text-sm leading-relaxed">
                Thank you <strong className="text-slate-900">{formData.fullName}</strong>. Your mobile banking enrolment for{' '}
                <strong className="text-slate-900">{formData.registeredMobile}</strong> has been submitted for activation. Reference:{' '}
                <span className="font-mono font-bold text-[#00AEEF]">{referenceNo}</span>.
              </p>
              <div className="pt-4">
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="px-8 py-3 rounded-full bg-[#00AEEF] text-white text-sm font-semibold shadow-md hover:bg-[#009cd7] transition-all cursor-pointer"
                >
                  Close & Return
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Member Number *
                  </label>
                  <input
                    type="text"
                    name="memberNumber"
                    required
                    value={formData.memberNumber}
                    onChange={handleChange}
                    placeholder="e.g. POL-4521"
                    className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:ring-2 focus:ring-[#00AEEF] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Full Name (Account Holder) *
                  </label>
                  <input
                    type="text"
                    name="fullName"
                    required
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder="e.g. Thandiwe Mwale"
                    className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:ring-2 focus:ring-[#00AEEF] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    National ID Number *
                  </label>
                  <input
                    type="text"
                    name="nationalId"
                    required
                    value={formData.nationalId}
                    onChange={handleChange}
                    placeholder="e.g. MW-9876543"
                    className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:ring-2 focus:ring-[#00AEEF] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="member@example.com"
                    className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:ring-2 focus:ring-[#00AEEF] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Mobile Number to Link (+265) *
                  </label>
                  <input
                    type="tel"
                    name="registeredMobile"
                    required
                    value={formData.registeredMobile}
                    onChange={handleChange}
                    placeholder="+265 999 123 456"
                    className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:ring-2 focus:ring-[#00AEEF] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Mobile Network Operator *
                  </label>
                  <select
                    name="networkOperator"
                    value={formData.networkOperator}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm bg-white focus:ring-2 focus:ring-[#00AEEF] focus:outline-none"
                  >
                    <option value="Airtel Malawi">Airtel Malawi</option>
                    <option value="TNM Mpamba">TNM Mpamba</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Access Channel *
                  </label>
                  <select
                    name="serviceChannel"
                    value={formData.serviceChannel}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm bg-white focus:ring-2 focus:ring-[#00AEEF] focus:outline-none"
                  >
                    <option value="Both USSD (*327#) & Mobile App">Both USSD (*327#) &amp; Mobile App</option>
                    <option value="USSD (*327#) Only">USSD (*327#) Only</option>
                    <option value="Mobile App Only">Mobile App Only</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Preferred Servicing Branch *
                  </label>
                  <select
                    name="branchPreference"
                    value={formData.branchPreference}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm bg-white focus:ring-2 focus:ring-[#00AEEF] focus:outline-none"
                  >
                    <option value="Blantyre Head Office">Blantyre Head Office</option>
                    <option value="Lilongwe Branch">Lilongwe Branch</option>
                  </select>
                </div>
              </div>

              {/* Supporting Document Upload */}
              <div className="bg-slate-50 rounded-2xl p-4 border border-dashed border-[#00AEEF]/60 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-slate-800">
                      Attach Copy of National ID (for SIM &amp; Account Verification)
                    </p>
                    <p className="text-[11px] text-slate-500">PDF, JPG, PNG (up to 4 files)</p>
                  </div>
                  <label className="px-4 py-2 rounded-full bg-[#00AEEF] hover:bg-[#009cd7] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload</span>
                    <input
                      type="file"
                      multiple
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={handleFileAdd}
                      className="hidden"
                    />
                  </label>
                </div>

                {attachedFiles.length > 0 && (
                  <div className="space-y-1.5">
                    {attachedFiles.map((file, idx) => (
                      <div
                        key={`${file.name}-${idx}`}
                        className="flex items-center justify-between bg-white px-3 py-2 rounded-xl border border-slate-200 text-xs"
                      >
                        <span className="inline-flex items-center gap-2 text-slate-700 font-medium truncate">
                          <FileText className="w-3.5 h-3.5 text-[#00AEEF] shrink-0" />
                          <span className="truncate">{file.name}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveFile(idx)}
                          className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                          aria-label={`Remove ${file.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <label className="flex items-start gap-3 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  name="declarationAccepted"
                  required
                  checked={formData.declarationAccepted}
                  onChange={handleChange}
                  className="mt-1 w-4 h-4 text-[#00AEEF] rounded border-slate-300 focus:ring-[#00AEEF]"
                />
                <span className="text-xs text-slate-600 leading-relaxed">
                  I confirm that the mobile phone number provided is registered in my name and I agree to Polymed SACCO's Mobile Banking terms and security conditions.
                </span>
              </label>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="px-5 py-2.5 rounded-full border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#00AEEF] text-white text-xs font-bold shadow-md hover:bg-[#009cd7] transition-all cursor-pointer"
                >
                  <span>Submit Registration</span>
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
