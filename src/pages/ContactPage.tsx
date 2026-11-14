import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Send,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
  ChevronDown,
  User,
  Pencil,
  MessageSquare,
  Loader2,
  Headphones,
} from 'lucide-react';

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

interface ContactPageProps {
  onNavigate?: (path: string) => void;
  faqItems?: FaqItem[];
}

const DEFAULT_FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'How do I become a member?',
    answer:
      'To become a member, you need to be an employee in the health sector, allied health institutions, or an immediate family member of an existing member. Complete our membership application form or visit any of our offices with a valid National ID, proof of employment, and passport-sized photos.',
  },
  {
    id: 'faq-2',
    question: 'How do I apply for a loan?',
    answer:
      'You can apply for a loan through our online Member Portal, by submitting your completed loan application form via our Downloads page, or by visiting any Polymed SACCO office. Applicants must meet the minimum savings period and eligibility requirements for the selected loan product.',
  },
  {
    id: 'faq-3',
    question: 'What documents are required to apply for a loan?',
    answer:
      'Required documents typically include your recent payslips (last 3 months), a valid copy of your National ID, a completed and signed Loan Application Form, and guarantor details where applicable.',
  },
  {
    id: 'faq-4',
    question: 'How long does loan approval take?',
    answer:
      'Emergency loans are processed within 24 to 48 hours once all required supporting documents are received. Standard personal and development loans are reviewed and approved within 3 to 5 business days.',
  },
  {
    id: 'faq-5',
    question: 'What are your operating hours?',
    answer:
      'Our offices are open Monday to Friday from 8:00 AM to 4:00 PM, and Saturday from 8:00 AM to 12:00 PM. We are closed on Sundays and Public Holidays.',
  },
];

interface FieldErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  subject?: string;
  message?: string;
}

export const ContactPage: React.FC<ContactPageProps> = ({
  onNavigate,
  faqItems = DEFAULT_FAQ_ITEMS,
}) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState<{
    enquiryId: string;
    senderName: string;
    senderEmail: string;
  } | null>(null);

  const [openFaqId, setOpenFaqId] = useState<string | null>(null);
  const [heroImgSrc, setHeroImgSrc] = useState('/images/contact-us-a.png');
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const activeFaqs = faqItems.length > 0 ? faqItems : DEFAULT_FAQ_ITEMS;

  const toggleFaq = (id: string) => {
    setOpenFaqId((prev) => (prev === id ? null : id));
  };

  const handleHeroImageError = () => {
    if (heroImgSrc === '/images/contact-us-a.png') {
      setHeroImgSrc('/images/contact-us-b.png');
    } else {
      setHeroImgFailed(true);
    }
  };

  const validateForm = (): boolean => {
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();
    const trimmedSubject = subject.trim();
    const trimmedMessage = message.trim();

    const nextErrors: FieldErrors = {};

    if (trimmedName.length < 2) {
      nextErrors.fullName = 'Please enter your full name.';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!trimmedEmail) {
      nextErrors.email = 'Please enter your email address.';
    } else if (!emailRegex.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    const phoneDigits = trimmedPhone.replace(/\D/g, '');
    const phoneFormatRegex = /^[+]?[\d\s\-()]{7,20}$/;
    if (!trimmedPhone) {
      nextErrors.phone = 'Please enter your phone number.';
    } else if (
      !phoneFormatRegex.test(trimmedPhone) ||
      phoneDigits.length < 7 ||
      phoneDigits.length > 15
    ) {
      nextErrors.phone = 'Please enter a valid phone number.';
    }

    if (trimmedSubject.length < 2) {
      nextErrors.subject = 'Please type a subject for your message.';
    }

    if (trimmedMessage.length < 5) {
      nextErrors.message = 'Please write your message (at least 5 characters).';
    }

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setSubmitError(null);

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/contact-message', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          subject: subject.trim(),
          message: message.trim(),
        }),
      });

      const result = await response.json().catch(() => null);

      if (!response.ok || !result?.success) {
        setSubmitError(
          result?.error ||
            'We could not deliver your message right now. Please try again or contact us directly by phone or email.'
        );
        return;
      }

      setSubmittedRecord({
        enquiryId: result.enquiryId || `ENQ-${Date.now()}`,
        senderName: fullName.trim(),
        senderEmail: email.trim(),
      });

      setFullName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
      setFieldErrors({});
    } catch {
      setSubmitError(
        'Network error while sending your message. Please check your connection and try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full bg-[#ECF6FD] text-[#071B35] font-sans antialiased">
      {/* 1. HERO SECTION – WE'RE HERE TO HELP YOU */}
      <section className="relative w-full bg-gradient-to-b from-[#EDF6FD] to-[#E6F2FC] pt-8 sm:pt-12 pb-10 sm:pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Subtle Breadcrumb Matching Website Navigation */}
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-xs sm:text-sm text-slate-600 mb-5 font-medium"
          >
            <button
              type="button"
              onClick={() => onNavigate && onNavigate('/')}
              className="hover:text-[#00B1F0] transition-colors cursor-pointer"
            >
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-[#071B35] font-semibold">Contact Us</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Side: Heading + Two Supporting Paragraphs */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="lg:col-span-6 text-left space-y-5 lg:pr-4"
            >
              <div>
                <h1 className="text-3xl sm:text-4xl lg:text-[46px] font-black leading-[1.12] font-heading tracking-tight text-[#071B35]">
                  We&apos;re Here{' '}
                  <span className="block text-[#00B1F0]">To Help You</span>
                </h1>
                <div className="w-16 h-1.5 bg-[#00B1F0] rounded-full mt-3.5" />
              </div>

              <div className="space-y-4 text-slate-700 text-sm sm:text-base leading-relaxed max-w-xl">
                <p>
                  Our team is ready to support you with account enquiries, loan applications,
                  savings options, membership, digital platforms, and any other Polymed SACCO
                  services you need.
                </p>
                <p>
                  Reach out to us for clear information, quick assistance, and reliable solutions.
                  We are committed to serving you promptly, professionally, and with care at every
                  step.
                </p>
              </div>
            </motion.div>

            {/* Right Side: Polymed SACCO Customer-Service Image */}
            <motion.div
              initial={{ opacity: 0, scale: 0.99 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35 }}
              className="lg:col-span-6 flex items-center justify-center lg:justify-end"
            >
              <div className="w-full max-w-xl rounded-2xl overflow-hidden bg-white p-1.5 shadow-lg shadow-sky-950/10 border border-slate-200/80">
                {!heroImgFailed ? (
                  <img
                    src={heroImgSrc}
                    alt="Polymed SACCO Member Service Officer and Client Support team"
                    referrerPolicy="no-referrer"
                    onError={handleHeroImageError}
                    className="w-full h-auto aspect-[16/10] object-cover rounded-xl select-none"
                  />
                ) : (
                  <div className="w-full aspect-[16/10] rounded-xl bg-gradient-to-br from-[#E3F3FC] to-[#CDEAF9] flex flex-col items-center justify-center p-6 text-center">
                    <Headphones className="w-12 h-12 text-[#00B1F0] mb-3" />
                    <p className="text-base font-bold text-[#071B35]">Polymed SACCO Support Desk</p>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. SEND US A MESSAGE SECTION */}
      <section className="pb-12 sm:pb-14">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Centred Section Heading Outside Card + Short Sky-Blue Underline ONLY */}
          <div className="text-center mb-7">
            <h2 className="text-2xl sm:text-3xl md:text-[34px] font-extrabold text-[#071B35] font-heading tracking-tight">
              Send Us a Message
            </h2>
            <div className="w-16 h-1 bg-[#00B1F0] mx-auto rounded-full mt-2.5" />
          </div>

          {/* White Message Form Container */}
          <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-lg shadow-sky-950/5 border border-slate-200/80">
            {submittedRecord ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-8 px-4 space-y-4 bg-[#F2FAFE] rounded-2xl border border-[#BDE3F8]"
              >
                <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
                  <CheckCircle2 className="w-8 h-8 stroke-[2.2]" />
                </div>
                <h3 className="text-xl sm:text-2xl font-extrabold text-[#071B35] font-heading">
                  Message Sent Successfully!
                </h3>
                <p className="text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
                  Thank you <span className="font-bold text-[#071B35]">{submittedRecord.senderName}</span>. Your message has been delivered to Polymed SACCO and a confirmation has been sent to{' '}
                  <span className="font-semibold text-[#071B35]">{submittedRecord.senderEmail}</span>.
                </p>
                <p className="text-xs font-bold text-[#00B1F0]">
                  Reference: {submittedRecord.enquiryId}
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setSubmittedRecord(null)}
                    className="px-7 py-2.5 rounded-full bg-[#00B1F0] hover:bg-[#009cd6] text-white text-sm font-bold shadow-xs transition-colors cursor-pointer"
                  >
                    Send Another Message
                  </button>
                </div>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4 text-left">
                {/* 1. Full Name */}
                <div>
                  <label
                    htmlFor="contact-full-name"
                    className="block text-xs sm:text-sm font-bold text-[#071B35] mb-1.5"
                  >
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="contact-full-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        if (fieldErrors.fullName) {
                          setFieldErrors((prev) => ({ ...prev, fullName: undefined }));
                        }
                      }}
                      placeholder="Enter your full name"
                      className={`w-full h-11 bg-white border rounded-xl pl-10 pr-4 text-sm text-[#071B35] placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                        fieldErrors.fullName
                          ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15'
                          : 'border-slate-300 focus:border-[#00B1F0] focus:ring-[#00B1F0]/20'
                      }`}
                    />
                  </div>
                  {fieldErrors.fullName && (
                    <p className="mt-1 text-xs text-rose-600 font-medium">{fieldErrors.fullName}</p>
                  )}
                </div>

                {/* 2. Email Address */}
                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs sm:text-sm font-bold text-[#071B35] mb-1.5"
                  >
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (fieldErrors.email) {
                          setFieldErrors((prev) => ({ ...prev, email: undefined }));
                        }
                      }}
                      placeholder="Enter your email address"
                      className={`w-full h-11 bg-white border rounded-xl pl-10 pr-4 text-sm text-[#071B35] placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                        fieldErrors.email
                          ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15'
                          : 'border-slate-300 focus:border-[#00B1F0] focus:ring-[#00B1F0]/20'
                      }`}
                    />
                  </div>
                  {fieldErrors.email && (
                    <p className="mt-1 text-xs text-rose-600 font-medium">{fieldErrors.email}</p>
                  )}
                </div>

                {/* 3. Phone Number */}
                <div>
                  <label
                    htmlFor="contact-phone"
                    className="block text-xs sm:text-sm font-bold text-[#071B35] mb-1.5"
                  >
                    Phone Number <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="contact-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (fieldErrors.phone) {
                          setFieldErrors((prev) => ({ ...prev, phone: undefined }));
                        }
                      }}
                      placeholder="Enter your phone number"
                      className={`w-full h-11 bg-white border rounded-xl pl-10 pr-4 text-sm text-[#071B35] placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                        fieldErrors.phone
                          ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15'
                          : 'border-slate-300 focus:border-[#00B1F0] focus:ring-[#00B1F0]/20'
                      }`}
                    />
                  </div>
                  {fieldErrors.phone && (
                    <p className="mt-1 text-xs text-rose-600 font-medium">{fieldErrors.phone}</p>
                  )}
                </div>

                {/* 4. Subject (Free-text input, NOT dropdown) */}
                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block text-xs sm:text-sm font-bold text-[#071B35] mb-1.5"
                  >
                    Subject <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Pencil className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="contact-subject"
                      type="text"
                      required
                      value={subject}
                      onChange={(e) => {
                        setSubject(e.target.value);
                        if (fieldErrors.subject) {
                          setFieldErrors((prev) => ({ ...prev, subject: undefined }));
                        }
                      }}
                      placeholder="Type your subject"
                      className={`w-full h-11 bg-white border rounded-xl pl-10 pr-4 text-sm text-[#071B35] placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                        fieldErrors.subject
                          ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15'
                          : 'border-slate-300 focus:border-[#00B1F0] focus:ring-[#00B1F0]/20'
                      }`}
                    />
                  </div>
                  {fieldErrors.subject && (
                    <p className="mt-1 text-xs text-rose-600 font-medium">{fieldErrors.subject}</p>
                  )}
                </div>

                {/* 5. Message */}
                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs sm:text-sm font-bold text-[#071B35] mb-1.5"
                  >
                    Message <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <MessageSquare className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5 pointer-events-none" />
                    <textarea
                      id="contact-message"
                      rows={4}
                      required
                      value={message}
                      onChange={(e) => {
                        setMessage(e.target.value);
                        if (fieldErrors.message) {
                          setFieldErrors((prev) => ({ ...prev, message: undefined }));
                        }
                      }}
                      placeholder="Write your message here..."
                      className={`w-full bg-white border rounded-xl pl-10 pr-4 py-3 text-sm text-[#071B35] placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 resize-y min-h-[116px] ${
                        fieldErrors.message
                          ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15'
                          : 'border-slate-300 focus:border-[#00B1F0] focus:ring-[#00B1F0]/20'
                      }`}
                    />
                  </div>
                  {fieldErrors.message && (
                    <p className="mt-1 text-xs text-rose-600 font-medium">{fieldErrors.message}</p>
                  )}
                </div>

                {/* Submission Error Alert */}
                {submitError && (
                  <div
                    role="alert"
                    className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-3 text-rose-700 text-xs sm:text-sm font-medium"
                  >
                    <AlertCircle className="w-5 h-5 shrink-0 text-rose-500 mt-0.5" />
                    <span>{submitError}</span>
                  </div>
                )}

                {/* Submit Button */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3.5 sm:py-4 px-6 rounded-full bg-[#00B1F0] hover:bg-[#009cd6] disabled:opacity-70 disabled:cursor-not-allowed text-white font-extrabold text-sm sm:text-base flex items-center justify-center gap-2.5 shadow-md shadow-sky-500/20 transition-all active:scale-[0.99] cursor-pointer"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-5 h-5 text-white animate-spin" />
                        <span>Sending Message...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-5 h-5 text-white stroke-[2.2]" />
                        <span>Send Message</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* 3. OUR CONTACT INFORMATION SECTION */}
      <section className="pb-12 sm:pb-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h2 className="text-2xl sm:text-3xl md:text-[34px] font-extrabold text-[#071B35] font-heading tracking-tight">
              Our Contact Information
            </h2>
            <div className="w-16 h-1 bg-[#00B1F0] mx-auto rounded-full mt-2.5" />
          </div>

          {/* 4 Equal Cards in One Horizontal Row on Desktop */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 items-stretch">
            {/* Card 1: Visit Us */}
            <div className="group bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 text-center flex flex-col items-center">
              <div className="w-12 h-12 rounded-xl bg-[#00B1F0] text-white flex items-center justify-center shadow-sm shadow-sky-500/20 mb-4 group-hover:scale-105 transition-transform duration-300">
                <MapPin className="w-6 h-6 stroke-[2]" />
              </div>
              <h3 className="text-lg font-extrabold text-[#071B35] font-heading mb-2">
                Visit Us
              </h3>
              <div className="text-slate-600 text-xs sm:text-sm leading-relaxed space-y-0.5 font-medium">
                <p>Polymed House, Chisitu Road</p>
                <p>P.O. Box 501, Blantyre</p>
                <p>Malawi</p>
              </div>
            </div>

            {/* Card 2: Call Us */}
            <div className="group bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 text-center flex flex-col items-center">
              <div className="w-12 h-12 rounded-xl bg-[#00B1F0] text-white flex items-center justify-center shadow-sm shadow-sky-500/20 mb-4 group-hover:scale-105 transition-transform duration-300">
                <Phone className="w-6 h-6 stroke-[2]" />
              </div>
              <h3 className="text-lg font-extrabold text-[#071B35] font-heading mb-2">
                Call Us
              </h3>
              <div className="text-slate-600 text-xs sm:text-sm leading-relaxed space-y-0.5 font-medium">
                <p>
                  <a href="tel:+2651821406" className="hover:text-[#00B1F0] transition-colors">
                    +265 1 821 406
                  </a>
                </p>
                <p>
                  <a href="tel:+265888123456" className="hover:text-[#00B1F0] transition-colors">
                    +265 888 123 456
                  </a>
                </p>
                <p>
                  <a href="tel:+265999222456" className="hover:text-[#00B1F0] transition-colors">
                    +265 999 222 456
                  </a>
                </p>
              </div>
            </div>

            {/* Card 3: Email Us */}
            <div className="group bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 text-center flex flex-col items-center">
              <div className="w-12 h-12 rounded-xl bg-[#00B1F0] text-white flex items-center justify-center shadow-sm shadow-sky-500/20 mb-4 group-hover:scale-105 transition-transform duration-300">
                <Mail className="w-6 h-6 stroke-[2]" />
              </div>
              <h3 className="text-lg font-extrabold text-[#071B35] font-heading mb-2">
                Email Us
              </h3>
              <div className="text-slate-600 text-xs sm:text-sm leading-relaxed space-y-0.5 font-medium break-all">
                <p>
                  <a
                    href="mailto:info@polymedsacco.mw"
                    className="hover:text-[#00B1F0] transition-colors"
                  >
                    info@polymedsacco.mw
                  </a>
                </p>
                <p>
                  <a
                    href="mailto:loans@polymedsacco.mw"
                    className="hover:text-[#00B1F0] transition-colors"
                  >
                    loans@polymedsacco.mw
                  </a>
                </p>
                <p>
                  <a
                    href="mailto:membership@polymedsacco.mw"
                    className="hover:text-[#00B1F0] transition-colors"
                  >
                    membership@polymedsacco.mw
                  </a>
                </p>
              </div>
            </div>

            {/* Card 4: Working Hours */}
            <div className="group bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 text-center flex flex-col items-center">
              <div className="w-12 h-12 rounded-xl bg-[#00B1F0] text-white flex items-center justify-center shadow-sm shadow-sky-500/20 mb-4 group-hover:scale-105 transition-transform duration-300">
                <Clock className="w-6 h-6 stroke-[2]" />
              </div>
              <h3 className="text-lg font-extrabold text-[#071B35] font-heading mb-2">
                Working Hours
              </h3>
              <div className="text-slate-600 text-xs sm:text-sm leading-relaxed space-y-0.5 font-medium">
                <p>Mon &ndash; Fri: 8:00 AM &ndash; 4:00 PM</p>
                <p>Saturday: 8:00 AM &ndash; 12:00 PM</p>
                <p>Sunday &amp; Public Holidays: Closed</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. FREQUENTLY ASKED QUESTIONS SECTION */}
      <section className="pb-16 sm:pb-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h2 className="text-2xl sm:text-3xl md:text-[34px] font-extrabold text-[#071B35] font-heading tracking-tight">
              Frequently Asked Questions
            </h2>
            <div className="w-16 h-1 bg-[#00B1F0] mx-auto rounded-full mt-2.5" />
          </div>

          {/* Single Vertical Accordion List */}
          <div className="space-y-3">
            {activeFaqs.map((item) => {
              const isOpen = openFaqId === item.id;
              return (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden transition-shadow hover:shadow-sm"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => toggleFaq(item.id)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <span className="font-bold text-[#071B35] text-sm sm:text-base font-heading">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-[#00B1F0] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="px-6 pb-5 pt-2 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 text-left">
                          {item.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};

export default ContactPage;
