import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User,
  Users,
  Briefcase,
  Landmark,
  FileCheck,
  ChevronRight,
  ChevronLeft,
  ArrowRight,
  Info,
  CheckCircle2,
  Lock,
  Coins,
  Smartphone,
  Clock,
  ShieldCheck,
  Check,
  Copy,
  Calendar,
  Home,
} from 'lucide-react';

interface ApplyLoanPageProps {
  onNavigate?: (path: string) => void;
}

const loanTypeOptions = [
  'Emergency Loan',
  'Somemore Loan',
  'Ndipushe Loan',
  'Farm Inputs Loan',
  'Investment Loan',
  'Material Loan',
  'Special Enterprise Loan',
  'Business Loan',
  'Maziko Loan',
];

const promotionsData = [
  {
    id: 'promo-1',
    title: 'Bank with Ease',
    highlightTitle: 'Anywhere, Anytime',
    description: 'Use Polymed SACCO Mobile Banking for fast, secure and convenient transactions.',
    badge1: 'Secure',
    badge2: 'Fast',
    badge3: 'Convenient',
    ctaText: 'Register Today',
    badge1Icon: Lock,
    badge2Icon: Clock,
    badge3Icon: Smartphone,
    phoneScreenTitle: 'Polymed SACCO Mobile Banking',
  },
  {
    id: 'promo-2',
    title: 'Grow Your Capital with',
    highlightTitle: '12% Annual Dividends',
    description: 'Maximize your investment with higher yields and competitive returns on member shares for 2026.',
    badge1: 'High Yield',
    badge2: 'Guaranteed',
    badge3: 'Transparent',
    ctaText: 'Learn More',
    badge1Icon: Coins,
    badge2Icon: ShieldCheck,
    badge3Icon: Landmark,
    phoneScreenTitle: 'Dividend & Share Capital',
  },
  {
    id: 'promo-3',
    title: 'Instant Emergency',
    highlightTitle: 'Mobile Loans',
    description: 'Access short-term salary advances directly on your mobile device in under 15 minutes.',
    badge1: 'Instant',
    badge2: '24/7 Access',
    badge3: 'Zero Hassle',
    ctaText: 'Apply Mobile Loan',
    badge1Icon: Clock,
    badge2Icon: Smartphone,
    badge3Icon: Check,
    phoneScreenTitle: 'Instant Emergency Loan',
  },
];

export const ApplyLoanPage: React.FC<ApplyLoanPageProps> = ({ onNavigate }) => {
  // Form State
  const [firstName, setFirstName] = useState('');
  const [surname, setSurname] = useState('');
  const [phone, setPhone] = useState('');
  const [isMember, setIsMember] = useState<'yes' | 'no'>('yes');
  const [isEmployed, setIsEmployed] = useState<'yes' | 'no'>('yes');
  const [selectedLoanType, setSelectedLoanType] = useState('');
  const [declarationConfirmed, setDeclarationConfirmed] = useState(false);

  // Validation / Submission State
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Reference Code & Copy State
  const [referenceCode, setReferenceCode] = useState('PM-LD-20260801-000001');
  const [copied, setCopied] = useState(false);

  // Promotions Carousel State
  const [activeSlide, setActiveSlide] = useState(0);

  const nextSlide = () => {
    setActiveSlide((prev) => (prev + 1) % promotionsData.length);
  };

  const prevSlide = () => {
    setActiveSlide((prev) => (prev - 1 + promotionsData.length) % promotionsData.length);
  };

  const currentPromo = promotionsData[activeSlide];

  const handleCopyRef = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(referenceCode);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const newErrors: { [key: string]: string } = {};

    if (!firstName.trim()) {
      newErrors.firstName = 'First Name is required';
    }
    if (!surname.trim()) {
      newErrors.surname = 'Surname is required';
    }
    if (!phone.trim()) {
      newErrors.phone = 'Phone Number is required';
    }
    if (!selectedLoanType) {
      newErrors.loanType = 'Please select a loan type';
    }
    if (!declarationConfirmed) {
      newErrors.declaration = 'You must confirm the declaration to proceed';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    setTimeout(() => {
      const generatedRef = `PM-LD-20260801-${Math.floor(100000 + Math.random() * 900000)}`;
      setReferenceCode(generatedRef);
      setIsSubmitting(false);
      setIsSubmitted(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 800);
  };

  if (isSubmitted) {
    return (
      <div className="w-full bg-slate-50 min-h-screen">
        <section className="relative w-full bg-gradient-to-b from-[#edf4fe] via-[#f3f7fd] to-slate-50 py-10 sm:py-14 text-center">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            
            {/* Breadcrumbs */}
            <div className="flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm text-slate-500 font-medium mb-2">
              <button
                type="button"
                onClick={() => onNavigate && onNavigate('/')}
                className="hover:text-[#1a56db] transition-colors cursor-pointer"
              >
                Home
              </button>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              <button
                type="button"
                onClick={() => onNavigate && onNavigate('/member-portal')}
                className="hover:text-[#1a56db] transition-colors cursor-pointer"
              >
                Member Portal
              </button>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              <button
                type="button"
                onClick={() => setIsSubmitted(false)}
                className="hover:text-[#1a56db] transition-colors cursor-pointer"
              >
                Apply for a Loan
              </button>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-[#1a56db] font-semibold">Loan Request Submitted</span>
            </div>

            {/* Green Check Icon Badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-[#e6f4ea] text-[#108e48] border border-emerald-200/80 flex items-center justify-center mx-auto shadow-xs"
            >
              <Check className="w-10 h-10 sm:w-12 sm:h-12 stroke-[3]" />
            </motion.div>

            {/* Thank You & Subtitle */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="space-y-2.5"
            >
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#0f172a] font-heading tracking-tight">
                Thank You!
              </h1>
              
              <p className="text-lg sm:text-xl font-bold text-[#108e48]">
                Your loan request has been submitted successfully.
              </p>

              <p className="text-slate-600 text-sm sm:text-base font-normal max-w-xl mx-auto leading-relaxed">
                Our Loans Officers will review your application and contact you{' '}
                <span className="font-bold text-slate-900">within 15–30 minutes</span> during official business hours.
              </p>
            </motion.div>

            {/* Reference Number Card */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
              className="max-w-2xl mx-auto bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 text-center space-y-4 shadow-xs"
            >
              <h3 className="text-sm sm:text-base font-bold text-slate-700">
                Reference Number
              </h3>

              <div className="flex items-center justify-center gap-3 sm:gap-4 flex-wrap">
                <span className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#108e48] tracking-tight font-mono">
                  {referenceCode}
                </span>

                <button
                  type="button"
                  onClick={handleCopyRef}
                  className="px-4 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-[#1a56db] font-bold text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer shadow-2xs"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-600" />
                      <span className="text-emerald-600 font-bold">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <p className="text-xs sm:text-sm text-slate-500 font-normal">
                Please keep this reference number for future enquiries regarding your request.
              </p>
            </motion.div>

            {/* Business Hours Card */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.3 }}
              className="max-w-2xl mx-auto bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 space-y-4 shadow-xs text-left"
            >
              <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                <Clock className="w-6 h-6 text-[#1a56db]" />
                <h3 className="text-lg font-bold text-[#1a56db] font-heading">
                  Business Hours
                </h3>
              </div>

              <div className="space-y-0 text-xs sm:text-sm">
                <div className="py-3.5 flex items-center justify-between border-b border-slate-100">
                  <div className="flex items-center gap-3 font-bold text-slate-800">
                    <Calendar className="w-4 h-4 text-[#1a56db]" />
                    <span>Monday – Friday</span>
                  </div>
                  <span className="font-medium text-slate-700">08:00 AM - 04:00 PM</span>
                </div>

                <div className="py-3.5 flex items-center justify-between border-b border-slate-100">
                  <div className="flex items-center gap-3 font-bold text-slate-800">
                    <Calendar className="w-4 h-4 text-[#1a56db]" />
                    <span>Saturday</span>
                  </div>
                  <span className="font-medium text-slate-700">08:00 AM - 11:00 AM</span>
                </div>

                <div className="py-3.5 flex items-center justify-between border-b border-slate-100">
                  <div className="flex items-center gap-3 font-bold text-slate-800">
                    <Calendar className="w-4 h-4 text-[#1a56db]" />
                    <span>Sunday</span>
                  </div>
                  <span className="font-bold text-red-600">Closed</span>
                </div>

                <div className="pt-3.5 flex items-center justify-between">
                  <div className="flex items-center gap-3 font-bold text-slate-800">
                    <Calendar className="w-4 h-4 text-[#1a56db]" />
                    <span>Public Holidays</span>
                  </div>
                  <span className="font-bold text-red-600">Closed</span>
                </div>
              </div>
            </motion.div>

            {/* Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.4 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-2xl mx-auto pt-2 pb-4"
            >
              <button
                type="button"
                onClick={() => onNavigate && onNavigate('/member-portal')}
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-[#1a56db] hover:bg-[#1242b3] text-white font-bold text-sm sm:text-base shadow-md shadow-blue-900/15 flex items-center justify-center gap-2.5 transition-all cursor-pointer hover:shadow-lg"
              >
                <User className="w-5 h-5" />
                <span>Return to Member Portal</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate && onNavigate('/')}
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-white hover:bg-slate-50 border-2 border-[#1a56db] text-[#1a56db] font-bold text-sm sm:text-base flex items-center justify-center gap-2.5 transition-all cursor-pointer shadow-2xs"
              >
                <Home className="w-5 h-5" />
                <span>Back to Homepage</span>
              </button>
            </motion.div>

          </div>
        </section>

        {/* PROMOTIONS CAROUSEL SECTION */}
        <section className="py-12 bg-slate-50 border-t border-slate-200/60">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="text-center space-y-1">
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 font-heading">
                Latest Promotions
              </h3>
              <p className="text-xs sm:text-sm text-slate-600">
                Discover more ways Polymed SACCO can help you grow.
              </p>
            </div>

            <div className="relative max-w-4xl mx-auto">
              <div className="bg-gradient-to-r from-[#0d3b9e] via-[#1a56db] to-[#0d2a75] rounded-3xl p-6 sm:p-8 md:p-10 text-white shadow-xl relative overflow-hidden">
                <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  
                  <div className="md:col-span-7 space-y-4 text-left">
                    <div className="space-y-1">
                      <h3 className="text-2xl sm:text-3xl font-black font-heading leading-tight text-white">
                        {currentPromo.title} <br />
                        <span className="text-amber-300">{currentPromo.highlightTitle}</span>
                      </h3>
                      <p className="text-xs sm:text-sm text-blue-100 leading-relaxed max-w-md">
                        {currentPromo.description}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs pt-1">
                      <div className="flex items-center gap-1.5 bg-white/10 backdrop-blur-xs px-3 py-1.5 rounded-full border border-white/20 font-medium">
                        <currentPromo.badge1Icon className="w-3.5 h-3.5 text-amber-300" />
                        <span>{currentPromo.badge1}</span>
                      </div>
                      <div className="flex items-center gap-1.5 bg-white/10 backdrop-blur-xs px-3 py-1.5 rounded-full border border-white/20 font-medium">
                        <currentPromo.badge2Icon className="w-3.5 h-3.5 text-amber-300" />
                        <span>{currentPromo.badge2}</span>
                      </div>
                      <div className="flex items-center gap-1.5 bg-white/10 backdrop-blur-xs px-3 py-1.5 rounded-full border border-white/20 font-medium">
                        <currentPromo.badge3Icon className="w-3.5 h-3.5 text-amber-300" />
                        <span>{currentPromo.badge3}</span>
                      </div>
                    </div>

                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => onNavigate && onNavigate('/products')}
                        className="px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-900 font-bold text-xs sm:text-sm flex items-center gap-2 transition-colors cursor-pointer shadow-md"
                      >
                        <span>{currentPromo.ctaText}</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="md:col-span-5 flex justify-center">
                    <motion.div
                      key={currentPromo.id}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.3 }}
                      className="relative w-48 sm:w-56 bg-slate-950 rounded-[28px] p-2.5 border-4 border-slate-800 shadow-2xl shadow-black/60"
                    >
                      <div className="w-16 h-3 bg-slate-900 rounded-b-xl mx-auto mb-2" />
                      <div className="bg-gradient-to-b from-[#103260] to-[#0a1e3a] rounded-[20px] p-3 text-center space-y-3 border border-blue-500/20">
                        <div className="space-y-0.5 py-1">
                          <div className="w-7 h-7 rounded-full bg-blue-500/20 border border-blue-400/40 text-blue-300 flex items-center justify-center mx-auto text-[10px] font-black">
                            PS
                          </div>
                          <h4 className="text-[10px] font-black text-white tracking-wider uppercase">
                            Polymed SACCO
                          </h4>
                          <p className="text-[9px] text-blue-200 font-medium">
                            {currentPromo.phoneScreenTitle}
                          </p>
                        </div>

                        <div className="grid grid-cols-2 gap-1.5 text-[9px]">
                          <div className="bg-white/10 rounded-lg p-2 flex flex-col items-center gap-0.5 border border-white/10">
                            <Coins className="w-3.5 h-3.5 text-blue-300" />
                            <span className="font-semibold text-slate-100">Check Balance</span>
                          </div>
                          <div className="bg-white/10 rounded-lg p-2 flex flex-col items-center gap-0.5 border border-white/10">
                            <Landmark className="w-3.5 h-3.5 text-emerald-300" />
                            <span className="font-semibold text-slate-100">Transfer Funds</span>
                          </div>
                          <div className="bg-white/10 rounded-lg p-2 flex flex-col items-center gap-0.5 border border-white/10">
                            <Smartphone className="w-3.5 h-3.5 text-amber-300" />
                            <span className="font-semibold text-slate-100">Pay Bills</span>
                          </div>
                          <div className="bg-white/10 rounded-lg p-2 flex flex-col items-center gap-0.5 border border-white/10">
                            <ShieldCheck className="w-3.5 h-3.5 text-purple-300" />
                            <span className="font-semibold text-slate-100">Loan Services</span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  </div>

                </div>
              </div>

              <button
                type="button"
                onClick={prevSlide}
                aria-label="Previous Slide"
                className="absolute left-2 sm:-left-4 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white text-slate-800 shadow-xl border border-slate-200 flex items-center justify-center hover:bg-slate-100 hover:text-[#1a56db] transition-all cursor-pointer z-20"
              >
                <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
              </button>

              <button
                type="button"
                onClick={nextSlide}
                aria-label="Next Slide"
                className="absolute right-2 sm:-right-4 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white text-slate-800 shadow-xl border border-slate-200 flex items-center justify-center hover:bg-slate-100 hover:text-[#1a56db] transition-all cursor-pointer z-20"
              >
                <ChevronRight className="w-5 h-5 stroke-[2.5]" />
              </button>

              <div className="flex items-center justify-center gap-2 pt-4">
                {promotionsData.map((promo, idx) => (
                  <button
                    key={promo.id + '-dot-ln-sub'}
                    type="button"
                    onClick={() => setActiveSlide(idx)}
                    className={`transition-all cursor-pointer ${
                      activeSlide === idx
                        ? 'w-7 h-2.5 rounded-full bg-[#1a56db]'
                        : 'w-2.5 h-2.5 rounded-full bg-slate-300 hover:bg-slate-400'
                    }`}
                    aria-label={`Go to slide ${idx + 1}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="w-full bg-slate-50 min-h-screen">
      
      {/* HEADER SECTION WITH BREADCRUMBS & TITLE */}
      <section className="relative w-full bg-gradient-to-b from-[#edf4fe] via-[#f3f7fd] to-slate-50 py-10 sm:py-14 text-center border-b border-slate-200/60">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          
          {/* Breadcrumbs */}
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm text-slate-500 font-medium mb-3">
            <button
              type="button"
              onClick={() => onNavigate && onNavigate('/')}
              className="hover:text-[#1a56db] transition-colors cursor-pointer"
            >
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <button
              type="button"
              onClick={() => onNavigate && onNavigate('/member-portal')}
              className="hover:text-[#1a56db] transition-colors cursor-pointer"
            >
              Member Portal
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-[#1a56db] font-semibold">Apply for a Loan</span>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#0f172a] font-heading tracking-tight">
              Apply for a Loan
            </h1>
            
            {/* Blue Underline Accent */}
            <div className="w-16 h-1 bg-[#1a56db] rounded-full mx-auto mt-3 mb-3" />

            <p className="text-slate-600 text-sm sm:text-base md:text-lg max-w-2xl mx-auto font-normal leading-relaxed">
              Complete the form below to submit your loan request. Our Loans Department will review your request and contact you during business hours.
            </p>
          </motion.div>
        </div>
      </section>

      {/* FORM & NOTICE CONTAINER */}
      <section className="py-10 sm:py-14 bg-slate-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          
          {/* IMPORTANT NOTICE BANNER */}
          <div className="bg-blue-50/90 border border-blue-200/90 rounded-2xl p-4 sm:p-5 flex items-start gap-3.5 sm:gap-4 shadow-2xs">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#1a56db] text-white flex items-center justify-center shrink-0 shadow-xs">
              <Info className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.2]" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm sm:text-base font-bold text-[#1a56db]">
                Important Notice
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                Loan applications are available to eligible Ordinary Members only.{' '}
                <span className="font-bold text-slate-900">
                  Youth Saver Members are not eligible to apply for loans.
                </span>
              </p>
            </div>
          </div>

          {/* MAIN FORM CARD */}
          <div className="bg-white rounded-3xl p-6 sm:p-10 md:p-12 border border-slate-200/90 shadow-xl shadow-blue-950/5">
            
            {isSubmitted ? (
              /* SUCCESS STATE */
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="py-10 text-center space-y-6 max-w-lg mx-auto"
              >
                <div className="w-20 h-20 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
                  <CheckCircle2 className="w-12 h-12 stroke-[2.2]" />
                </div>

                <div className="space-y-2">
                  <h2 className="text-2xl sm:text-3xl font-black text-slate-900 font-heading">
                    Loan Request Submitted!
                  </h2>
                  <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                    Thank you, <span className="font-bold text-slate-900">{firstName} {surname}</span>. Your request for an <span className="font-bold text-[#1a56db]">{selectedLoanType}</span> has been received successfully.
                  </p>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-left text-xs sm:text-sm text-slate-600 space-y-2">
                  <div className="flex justify-between">
                    <span className="font-medium text-slate-500">Applicant Name:</span>
                    <span className="font-bold text-slate-800">{firstName} {surname}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium text-slate-500">Phone Number:</span>
                    <span className="font-bold text-slate-800">{phone}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium text-slate-500">Loan Type:</span>
                    <span className="font-bold text-[#1a56db]">{selectedLoanType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium text-slate-500">SACCO Member:</span>
                    <span className="font-bold text-slate-800 capitalize">{isMember}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium text-slate-500">Employed:</span>
                    <span className="font-bold text-slate-800 capitalize">{isEmployed}</span>
                  </div>
                  <div className="flex justify-between pt-1 border-t border-slate-200">
                    <span className="font-medium text-slate-500">Reference No:</span>
                    <span className="font-mono font-bold text-[#1a56db]">LN-2026-{Math.floor(10000 + Math.random() * 90000)}</span>
                  </div>
                </div>

                <p className="text-slate-500 text-xs leading-relaxed">
                  Our Loans Officers will review your application and contact you within 15–30 minutes during official business hours.
                </p>

                <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setIsSubmitted(false);
                      setFirstName('');
                      setSurname('');
                      setPhone('');
                      setSelectedLoanType('');
                      setDeclarationConfirmed(false);
                    }}
                    className="w-full sm:w-auto px-6 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm transition-colors cursor-pointer"
                  >
                    Submit Another Loan Request
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate && onNavigate('/member-portal')}
                    className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#1a56db] hover:bg-[#1242b3] text-white font-bold text-xs sm:text-sm shadow-md shadow-blue-900/15 transition-colors cursor-pointer"
                  >
                    Go to Member Portal
                  </button>
                </div>
              </motion.div>
            ) : (
              /* FORM STATE */
              <form onSubmit={handleSubmit} className="space-y-10">
                
                {/* SECTION 1: PERSONAL INFORMATION */}
                <div className="space-y-6">
                  
                  {/* Section Title */}
                  <div className="flex items-center gap-3 pb-2 border-b border-slate-200/80">
                    <div className="w-10 h-10 rounded-full bg-[#1a56db] text-white flex items-center justify-center shadow-xs shrink-0">
                      <User className="w-5 h-5 stroke-[2.2]" />
                    </div>
                    <h2 className="text-xl sm:text-2xl font-bold text-[#1a56db] font-heading">
                      Personal Information
                    </h2>
                  </div>

                  {/* 3 Inputs Grid: First Name, Surname, Phone Number */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    
                    {/* First Name */}
                    <div className="space-y-1.5">
                      <label className="block text-xs sm:text-sm font-bold text-slate-800">
                        First Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        placeholder="Enter your first name"
                        value={firstName}
                        onChange={(e) => {
                          setFirstName(e.target.value);
                          if (errors.firstName) setErrors((prev) => ({ ...prev, firstName: '' }));
                        }}
                        className={`w-full px-4 py-3 rounded-xl bg-slate-50/80 border text-slate-900 text-sm placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 transition-all ${
                          errors.firstName
                            ? 'border-red-400 focus:ring-red-400'
                            : 'border-slate-200 focus:ring-[#1a56db] focus:border-[#1a56db]'
                        }`}
                      />
                      {errors.firstName && (
                        <p className="text-xs text-red-500 font-medium">{errors.firstName}</p>
                      )}
                    </div>

                    {/* Surname */}
                    <div className="space-y-1.5">
                      <label className="block text-xs sm:text-sm font-bold text-slate-800">
                        Surname <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        placeholder="Enter your surname"
                        value={surname}
                        onChange={(e) => {
                          setSurname(e.target.value);
                          if (errors.surname) setErrors((prev) => ({ ...prev, surname: '' }));
                        }}
                        className={`w-full px-4 py-3 rounded-xl bg-slate-50/80 border text-slate-900 text-sm placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 transition-all ${
                          errors.surname
                            ? 'border-red-400 focus:ring-red-400'
                            : 'border-slate-200 focus:ring-[#1a56db] focus:border-[#1a56db]'
                        }`}
                      />
                      {errors.surname && (
                        <p className="text-xs text-red-500 font-medium">{errors.surname}</p>
                      )}
                    </div>

                    {/* Phone Number */}
                    <div className="space-y-1.5">
                      <label className="block text-xs sm:text-sm font-bold text-slate-800">
                        Phone Number <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="tel"
                        placeholder="Enter your phone number"
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          if (errors.phone) setErrors((prev) => ({ ...prev, phone: '' }));
                        }}
                        className={`w-full px-4 py-3 rounded-xl bg-slate-50/80 border text-slate-900 text-sm placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 transition-all ${
                          errors.phone
                            ? 'border-red-400 focus:ring-red-400'
                            : 'border-slate-200 focus:ring-[#1a56db] focus:border-[#1a56db]'
                        }`}
                      />
                      {errors.phone && (
                        <p className="text-xs text-red-500 font-medium">{errors.phone}</p>
                      )}
                    </div>

                  </div>

                </div>

                {/* SECTION 2: MEMBERSHIP INFORMATION */}
                <div className="space-y-5 pt-2">
                  
                  {/* Section Title */}
                  <div className="flex items-center gap-3 pb-2 border-b border-slate-200/80">
                    <div className="w-10 h-10 rounded-full bg-[#1a56db] text-white flex items-center justify-center shadow-xs shrink-0">
                      <Users className="w-5 h-5 stroke-[2.2]" />
                    </div>
                    <h2 className="text-xl sm:text-2xl font-bold text-[#1a56db] font-heading">
                      Membership Information
                    </h2>
                  </div>

                  <div className="space-y-3">
                    <label className="block text-xs sm:text-sm font-bold text-slate-800">
                      Are you a Polymed SACCO Member? <span className="text-red-500">*</span>
                    </label>

                    {/* Radio Grid (Yes / No) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      
                      <label
                        onClick={() => setIsMember('yes')}
                        className={`cursor-pointer rounded-2xl p-4 sm:p-5 border transition-all flex items-center gap-3 select-none ${
                          isMember === 'yes'
                            ? 'bg-blue-50/50 border-[#1a56db] ring-2 ring-[#1a56db]/20 shadow-sm'
                            : 'bg-slate-50/60 border-slate-200/90 hover:border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <div className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${
                          isMember === 'yes'
                            ? 'border-[#1a56db] bg-[#1a56db]'
                            : 'border-slate-300 bg-white'
                        }`}>
                          {isMember === 'yes' && <div className="w-2 h-2 rounded-full bg-white" />}
                        </div>
                        <span className="text-xs sm:text-sm font-bold text-slate-800">Yes</span>
                      </label>

                      <label
                        onClick={() => setIsMember('no')}
                        className={`cursor-pointer rounded-2xl p-4 sm:p-5 border transition-all flex items-center gap-3 select-none ${
                          isMember === 'no'
                            ? 'bg-blue-50/50 border-[#1a56db] ring-2 ring-[#1a56db]/20 shadow-sm'
                            : 'bg-slate-50/60 border-slate-200/90 hover:border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <div className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${
                          isMember === 'no'
                            ? 'border-[#1a56db] bg-[#1a56db]'
                            : 'border-slate-300 bg-white'
                        }`}>
                          {isMember === 'no' && <div className="w-2 h-2 rounded-full bg-white" />}
                        </div>
                        <span className="text-xs sm:text-sm font-bold text-slate-800">No</span>
                      </label>

                    </div>
                  </div>

                </div>

                {/* SECTION 3: EMPLOYMENT INFORMATION */}
                <div className="space-y-5 pt-2">
                  
                  {/* Section Title */}
                  <div className="flex items-center gap-3 pb-2 border-b border-slate-200/80">
                    <div className="w-10 h-10 rounded-full bg-[#1a56db] text-white flex items-center justify-center shadow-xs shrink-0">
                      <Briefcase className="w-5 h-5 stroke-[2.2]" />
                    </div>
                    <h2 className="text-xl sm:text-2xl font-bold text-[#1a56db] font-heading">
                      Employment Information
                    </h2>
                  </div>

                  <div className="space-y-3">
                    <label className="block text-xs sm:text-sm font-bold text-slate-800">
                      Are you Currently Employed? <span className="text-red-500">*</span>
                    </label>

                    {/* Radio Grid (Yes / No) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      
                      <label
                        onClick={() => setIsEmployed('yes')}
                        className={`cursor-pointer rounded-2xl p-4 sm:p-5 border transition-all flex items-center gap-3 select-none ${
                          isEmployed === 'yes'
                            ? 'bg-blue-50/50 border-[#1a56db] ring-2 ring-[#1a56db]/20 shadow-sm'
                            : 'bg-slate-50/60 border-slate-200/90 hover:border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <div className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${
                          isEmployed === 'yes'
                            ? 'border-[#1a56db] bg-[#1a56db]'
                            : 'border-slate-300 bg-white'
                        }`}>
                          {isEmployed === 'yes' && <div className="w-2 h-2 rounded-full bg-white" />}
                        </div>
                        <span className="text-xs sm:text-sm font-bold text-slate-800">Yes</span>
                      </label>

                      <label
                        onClick={() => setIsEmployed('no')}
                        className={`cursor-pointer rounded-2xl p-4 sm:p-5 border transition-all flex items-center gap-3 select-none ${
                          isEmployed === 'no'
                            ? 'bg-blue-50/50 border-[#1a56db] ring-2 ring-[#1a56db]/20 shadow-sm'
                            : 'bg-slate-50/60 border-slate-200/90 hover:border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <div className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${
                          isEmployed === 'no'
                            ? 'border-[#1a56db] bg-[#1a56db]'
                            : 'border-slate-300 bg-white'
                        }`}>
                          {isEmployed === 'no' && <div className="w-2 h-2 rounded-full bg-white" />}
                        </div>
                        <span className="text-xs sm:text-sm font-bold text-slate-800">No</span>
                      </label>

                    </div>
                  </div>

                </div>

                {/* SECTION 4: LOAN TYPE */}
                <div className="space-y-5 pt-2">
                  
                  {/* Section Title */}
                  <div className="flex items-center gap-3 pb-2 border-b border-slate-200/80">
                    <div className="w-10 h-10 rounded-full bg-[#1a56db] text-white flex items-center justify-center shadow-xs shrink-0">
                      <Landmark className="w-5 h-5 stroke-[2.2]" />
                    </div>
                    <h2 className="text-xl sm:text-2xl font-bold text-[#1a56db] font-heading">
                      Loan Type
                    </h2>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs sm:text-sm font-bold text-slate-800">
                      Loan Type <span className="text-red-500">*</span>
                    </label>

                    {/* Dropdown Select */}
                    <div className="relative">
                      <select
                        value={selectedLoanType}
                        onChange={(e) => {
                          setSelectedLoanType(e.target.value);
                          if (errors.loanType) setErrors((prev) => ({ ...prev, loanType: '' }));
                        }}
                        className={`w-full px-4 py-3.5 rounded-xl bg-slate-50/80 border text-slate-900 text-sm focus:bg-white focus:outline-none focus:ring-2 transition-all appearance-none cursor-pointer ${
                          errors.loanType
                            ? 'border-red-400 focus:ring-red-400'
                            : 'border-slate-200 focus:ring-[#1a56db] focus:border-[#1a56db]'
                        }`}
                      >
                        <option value="" disabled>
                          Select loan type
                        </option>
                        {loanTypeOptions.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>

                      {/* Dropdown Chevron Icon */}
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
                        <ChevronRight className="w-4 h-4 rotate-90" />
                      </div>
                    </div>

                    {errors.loanType && (
                      <p className="text-xs text-red-500 font-medium">{errors.loanType}</p>
                    )}
                  </div>

                </div>

                {/* SECTION 5: DECLARATION */}
                <div className="space-y-5 pt-2">
                  
                  {/* Section Title */}
                  <div className="flex items-center gap-3 pb-2 border-b border-slate-200/80">
                    <div className="w-10 h-10 rounded-full bg-[#1a56db] text-white flex items-center justify-center shadow-xs shrink-0">
                      <FileCheck className="w-5 h-5 stroke-[2.2]" />
                    </div>
                    <h2 className="text-xl sm:text-2xl font-bold text-[#1a56db] font-heading">
                      Declaration
                    </h2>
                  </div>

                  {/* Declaration Checkbox */}
                  <div className="space-y-2">
                    <label className="flex items-start gap-3 cursor-pointer select-none group">
                      <div className="pt-0.5">
                        <input
                          type="checkbox"
                          checked={declarationConfirmed}
                          onChange={(e) => {
                            setDeclarationConfirmed(e.target.checked);
                            if (errors.declaration) setErrors((prev) => ({ ...prev, declaration: '' }));
                          }}
                          className="w-5 h-5 rounded border-slate-300 text-[#1a56db] focus:ring-[#1a56db] cursor-pointer"
                        />
                      </div>
                      <span className="text-xs sm:text-sm font-semibold text-slate-700 leading-snug group-hover:text-slate-900 transition-colors">
                        I confirm that the information provided is true and correct.
                      </span>
                    </label>

                    {errors.declaration && (
                      <p className="text-xs text-red-500 font-medium pl-8">{errors.declaration}</p>
                    )}
                  </div>

                </div>

                {/* FORM ACTIONS */}
                <div className="pt-6 flex items-center justify-between gap-4 border-t border-slate-200/80">
                  
                  {/* Cancel Button */}
                  <button
                    type="button"
                    onClick={() => onNavigate && onNavigate('/member-portal')}
                    className="py-3 px-8 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs sm:text-sm font-bold transition-all cursor-pointer"
                  >
                    Cancel
                  </button>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="py-3.5 px-8 rounded-xl bg-[#1a56db] hover:bg-[#1242b3] text-white text-xs sm:text-sm font-bold shadow-md shadow-blue-900/15 flex items-center gap-2 transition-all cursor-pointer hover:shadow-lg disabled:opacity-70"
                  >
                    {isSubmitting ? (
                      <span>Submitting...</span>
                    ) : (
                      <>
                        <span>Submit Loan Request</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>

                </div>

              </form>
            )}

          </div>

        </div>
      </section>

      {/* LATEST PROMOTIONS CAROUSEL SECTION */}
      <section className="py-12 sm:py-16 bg-slate-50 border-t border-slate-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          
          {/* Header */}
          <div className="text-center space-y-2">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#0f172a] font-heading tracking-tight">
              Latest Promotions
            </h2>
            <div className="w-16 h-1 bg-[#1a56db] rounded-full mx-auto my-2" />
            <p className="text-slate-600 text-xs sm:text-sm md:text-base font-medium">
              Discover more ways Polymed SACCO can help you grow.
            </p>
          </div>

          {/* Carousel Banner Container */}
          <div className="relative">
            
            <div className="relative bg-gradient-to-r from-[#0b2752] via-[#103a7a] to-[#0d2a58] rounded-3xl overflow-hidden shadow-2xl border border-blue-900/50 p-6 sm:p-10 lg:p-12 text-white min-h-[360px] flex items-center">
              
              {/* Background Wave Effects */}
              <div className="absolute top-0 right-0 -mt-10 -mr-10 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute bottom-0 left-1/3 -mb-20 w-80 h-80 bg-blue-400/10 rounded-full blur-2xl pointer-events-none" />

              <div className="relative z-10 w-full grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                
                {/* Left Side: Text & Features */}
                <div className="md:col-span-7 space-y-5 text-left order-2 md:order-1">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentPromo.id + '-txt-ln'}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -15 }}
                      transition={{ duration: 0.35 }}
                      className="space-y-4"
                    >
                      <h3 className="text-2xl sm:text-3xl lg:text-4xl font-black font-heading leading-tight">
                        {currentPromo.title} <br />
                        <span className="text-[#facc15] font-extrabold">
                          {currentPromo.highlightTitle}
                        </span>
                      </h3>

                      <p className="text-slate-200 text-sm sm:text-base leading-relaxed font-normal max-w-xl">
                        {currentPromo.description}
                      </p>

                      {/* Feature Badges */}
                      <div className="flex flex-wrap items-center gap-4 sm:gap-6 pt-1 text-xs sm:text-sm font-bold text-slate-100">
                        <div className="flex items-center gap-2 bg-white/10 border border-white/15 px-3 py-1.5 rounded-xl backdrop-blur-xs">
                          <currentPromo.badge1Icon className="w-4 h-4 text-[#facc15]" />
                          <span>{currentPromo.badge1}</span>
                        </div>
                        <div className="flex items-center gap-2 bg-white/10 border border-white/15 px-3 py-1.5 rounded-xl backdrop-blur-xs">
                          <currentPromo.badge2Icon className="w-4 h-4 text-[#facc15]" />
                          <span>{currentPromo.badge2}</span>
                        </div>
                        <div className="flex items-center gap-2 bg-white/10 border border-white/15 px-3 py-1.5 rounded-xl backdrop-blur-xs">
                          <currentPromo.badge3Icon className="w-4 h-4 text-[#facc15]" />
                          <span>{currentPromo.badge3}</span>
                        </div>
                      </div>

                      {/* Gold Action Button */}
                      <div className="pt-3">
                        <button
                          type="button"
                          onClick={() => onNavigate && onNavigate('/become-a-member')}
                          className="px-7 py-3.5 rounded-xl bg-[#facc15] hover:bg-[#eab308] text-slate-950 font-extrabold text-xs sm:text-sm shadow-lg shadow-black/20 flex items-center gap-2 transition-all cursor-pointer transform hover:-translate-y-0.5"
                        >
                          <span>{currentPromo.ctaText}</span>
                          <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                        </button>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Right Side: Phone Graphic */}
                <div className="md:col-span-5 flex justify-center md:justify-end order-1 md:order-2">
                  <motion.div
                    key={currentPromo.id + '-img-ln'}
                    initial={{ opacity: 0, scale: 0.95, x: 20 }}
                    animate={{ opacity: 1, scale: 1, x: 0 }}
                    transition={{ duration: 0.4 }}
                    className="relative w-56 sm:w-64 bg-slate-950 rounded-[32px] p-3 border-4 border-slate-800 shadow-2xl shadow-black/60"
                  >
                    {/* Screen Notch */}
                    <div className="w-20 h-4 bg-slate-900 rounded-b-xl mx-auto mb-2" />

                    {/* App Screen Content */}
                    <div className="bg-gradient-to-b from-[#103260] to-[#0a1e3a] rounded-[24px] p-4 text-center space-y-4 border border-blue-500/20">
                      
                      {/* Logo header inside mobile screen */}
                      <div className="space-y-1 py-1">
                        <div className="w-8 h-8 rounded-full bg-blue-500/20 border border-blue-400/40 text-blue-300 flex items-center justify-center mx-auto text-xs font-black">
                          PS
                        </div>
                        <h4 className="text-xs font-black text-white tracking-wider uppercase">
                          Polymed SACCO
                        </h4>
                        <p className="text-[10px] text-blue-200 font-medium">
                          {currentPromo.phoneScreenTitle}
                        </p>
                      </div>

                      {/* Mockup Action Grid Tiles */}
                      <div className="grid grid-cols-2 gap-2 text-[10px] pt-1">
                        <div className="bg-white/10 backdrop-blur-xs rounded-xl p-2.5 flex flex-col items-center gap-1 border border-white/10 hover:bg-white/20 transition-colors">
                          <Coins className="w-4 h-4 text-blue-300" />
                          <span className="font-semibold text-slate-100">Check Balance</span>
                        </div>
                        <div className="bg-white/10 backdrop-blur-xs rounded-xl p-2.5 flex flex-col items-center gap-1 border border-white/10 hover:bg-white/20 transition-colors">
                          <Landmark className="w-4 h-4 text-emerald-300" />
                          <span className="font-semibold text-slate-100">Transfer Funds</span>
                        </div>
                        <div className="bg-white/10 backdrop-blur-xs rounded-xl p-2.5 flex flex-col items-center gap-1 border border-white/10 hover:bg-white/20 transition-colors">
                          <Smartphone className="w-4 h-4 text-amber-300" />
                          <span className="font-semibold text-slate-100">Pay Bills</span>
                        </div>
                        <div className="bg-white/10 backdrop-blur-xs rounded-xl p-2.5 flex flex-col items-center gap-1 border border-white/10 hover:bg-white/20 transition-colors">
                          <ShieldCheck className="w-4 h-4 text-purple-300" />
                          <span className="font-semibold text-slate-100">Card Services</span>
                        </div>
                      </div>

                    </div>
                  </motion.div>
                </div>

              </div>

            </div>

            {/* Carousel Navigation Arrows */}
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous Slide"
              className="absolute left-2 sm:-left-4 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white text-slate-800 shadow-xl border border-slate-200 flex items-center justify-center hover:bg-slate-100 hover:text-[#1a56db] transition-all cursor-pointer z-20"
            >
              <ChevronLeft className="w-6 h-6 stroke-[2.5]" />
            </button>

            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next Slide"
              className="absolute right-2 sm:-right-4 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white text-slate-800 shadow-xl border border-slate-200 flex items-center justify-center hover:bg-slate-100 hover:text-[#1a56db] transition-all cursor-pointer z-20"
            >
              <ChevronRight className="w-6 h-6 stroke-[2.5]" />
            </button>

            {/* Carousel Pagination Dots */}
            <div className="flex items-center justify-center gap-2 pt-6">
              {promotionsData.map((promo, idx) => (
                <button
                  key={promo.id + '-dot-ln'}
                  type="button"
                  onClick={() => setActiveSlide(idx)}
                  className={`transition-all cursor-pointer ${
                    activeSlide === idx
                      ? 'w-7 h-2.5 rounded-full bg-[#1a56db]'
                      : 'w-2.5 h-2.5 rounded-full bg-slate-300 hover:bg-slate-400'
                  }`}
                  aria-label={`Go to slide ${idx + 1}`}
                />
              ))}
            </div>

          </div>

        </div>
      </section>

    </div>
  );
};
