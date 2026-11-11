import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PageHeroImageSlider } from '../components/PageHeroImageSlider';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Send,
  CheckCircle2,
  ChevronRight,
  Headphones,
  User,
  Tag,
  MessageSquare,
  ChevronDown,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface ContactPageProps {
  onNavigate?: (path: string) => void;
}

// FAQ Accordion Data
const faqData = [
  {
    id: 'faq-1',
    question: 'How do I become a member?',
    answer:
      'To become a member, you need to be an employee in the health sector, allied health institutions, or an immediate family member of an existing member. Simply fill out our online registration form or visit any of our offices with a valid National ID, proof of employment, and passport-sized photos.',
  },
  {
    id: 'faq-2',
    question: 'How do I apply for a loan?',
    answer:
      'You can apply for a loan through our online Member Portal or by visiting any Polymed SACCO branch. Applicants must have completed at least 3 months of regular monthly savings and meet the debt-to-income ratio requirements.',
  },
  {
    id: 'faq-3',
    question: 'What documents are required to apply for a loan?',
    answer:
      'The required documents include your recent payslips (last 3 months), a valid copy of your National ID, a completed Loan Application Form, and guarantor signatures if required for your loan category.',
  },
  {
    id: 'faq-4',
    question: 'How long does loan approval take?',
    answer:
      'Emergency loans are processed within 24 to 48 hours upon receipt of all required documentation. Standard personal and development loans are approved within 3 to 5 business days.',
  },
  {
    id: 'faq-5',
    question: 'What are your operating hours?',
    answer:
      'Our Head Office in Blantyre is open Monday through Friday from 08:00 AM to 05:00 PM, and Saturdays from 08:00 AM to 12:00 PM. We are closed on Sundays and Public Holidays.',
  },
];

export const ContactPage: React.FC<ContactPageProps> = ({ onNavigate }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [isSent, setIsSent] = useState(false);
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);

  const toggleFaq = (id: string) => {
    setOpenFaqId(openFaqId === id ? null : id);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSent(true);
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
    });
  };

  return (
    <div className="w-full bg-slate-50 min-h-screen">
      
      {/* 1. HERO SECTION (Matching Home & About Hero Framing) */}
      <section className="relative w-full bg-gradient-to-r from-[#edf4fe] via-[#f3f7fd] to-[#e8f1fd] overflow-hidden py-8 sm:py-12 lg:py-14 min-h-[480px] lg:min-h-[520px] flex items-center border-b border-slate-200/60">
        
        {/* Soft Background Orbs */}
        <div className="absolute top-6 left-1/4 w-72 h-72 bg-blue-200/40 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/3 left-10 w-96 h-96 bg-white/60 rounded-full blur-2xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative w-full z-10">
          
          {/* Breadcrumb Navigation */}
          <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-500 mb-5 font-medium">
            <button
              onClick={() => onNavigate && onNavigate('/')}
              className="hover:text-[#1a56db] transition-colors cursor-pointer"
            >
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-[#1a56db] font-semibold">Contact Us</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
            
            {/* LEFT COLUMN: Text Panel */}
            <div className="lg:col-span-6 flex flex-col justify-start space-y-4 sm:space-y-5 text-left lg:pr-4 lg:pt-1">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
              >
                <span className="text-xs font-bold uppercase tracking-widest text-[#1a56db] bg-blue-50/80 border border-blue-200/80 px-3.5 py-1.5 rounded-full inline-block mb-2 shadow-2xs">
                  CONTACT US
                </span>

                <h1 className="text-2xl sm:text-3xl md:text-[36px] lg:text-[44px] font-black text-[#0f172a] leading-[1.12] font-heading tracking-tight">
                  We’re Here <br />
                  <span className="text-[#1a56db]">
                    To Help
                  </span>
                </h1>
                
                {/* Short Blue Accent Bar */}
                <div className="w-12 h-[3.5px] bg-[#1a56db] rounded-full mt-3 mb-2" />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1 }}
                className="space-y-3 text-slate-700 text-xs sm:text-sm md:text-[14px] lg:text-[15px] leading-relaxed font-normal max-w-xl"
              >
                <p>
                  We’d love to hear from you. Whether you have a question about membership, loans, savings, or any of our services, our team is ready to assist.
                </p>
              </motion.div>
            </div>

            {/* RIGHT COLUMN: Authentic Photograph in exact Homepage Slideshow Border */}
            <div className="lg:col-span-6 relative flex items-center justify-center lg:justify-end">
              <motion.div
                initial={{ opacity: 0, scale: 0.99 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.35 }}
                className="w-fit max-w-full inline-flex items-center justify-center bg-white p-1 sm:p-1.5 rounded-xl sm:rounded-2xl border border-slate-200/80 shadow-md shadow-blue-950/5"
              >
                <PageHeroImageSlider
                  id="contact-help-photo"
                  imageA="/images/contact-us-a.png"
                  imageB="/images/contact-us-b.png"
                  altTextA="Polymed SACCO Member Relations Representative"
                  altTextB="Polymed SACCO Support Team"
                  className="block w-auto h-auto max-h-[300px] sm:max-h-[360px] lg:max-h-[400px] max-w-full object-contain rounded-lg sm:rounded-xl select-none"
                />
              </motion.div>
            </div>

          </div>
        </div>
      </section>

      {/* 2. CONTACT INFO CARDS GRID (2 UP AND 2 DOWN LAYOUT) */}
      <section className="py-9 sm:py-12 bg-white relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 max-w-3xl mx-auto">
            
            {/* Card 1: Visit Us */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: 0 }}
              whileHover={{ y: -3 }}
              className="group bg-gradient-to-b from-slate-50/80 to-blue-50/30 hover:from-white hover:to-blue-50/50 rounded-2xl p-5 sm:p-6 border border-slate-200/90 hover:border-blue-300 hover:shadow-md hover:shadow-blue-950/5 transition-all duration-300 text-center flex flex-col items-center justify-between h-full cursor-pointer"
            >
              <div className="flex flex-col items-center w-full space-y-2.5 my-auto">
                <div className="w-11 h-11 rounded-xl bg-[#1a56db] text-white flex items-center justify-center shadow-md shadow-blue-900/15 group-hover:scale-105 transition-all duration-300">
                  <MapPin className="w-5.5 h-5.5 stroke-[2]" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 font-heading group-hover:text-[#1a56db] transition-colors">
                    Visit Us
                  </h3>
                  <p className="text-[11px] font-bold text-[#1a56db] uppercase tracking-wider mt-0.5">
                    Head Office
                  </p>
                </div>
                <div className="text-slate-700 text-xs sm:text-sm leading-relaxed space-y-0.5 font-medium pt-0.5">
                  <p>Polymed House, Chichiri Road</p>
                  <p>P.O. Box 5053, Limbe</p>
                  <p className="font-semibold text-slate-900">Blantyre, Malawi</p>
                </div>
              </div>
            </motion.div>

            {/* Card 2: Call Us */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: 0.05 }}
              whileHover={{ y: -3 }}
              className="group bg-gradient-to-b from-slate-50/80 to-blue-50/30 hover:from-white hover:to-blue-50/50 rounded-2xl p-5 sm:p-6 border border-slate-200/90 hover:border-blue-300 hover:shadow-md hover:shadow-blue-950/5 transition-all duration-300 text-center flex flex-col items-center justify-between h-full cursor-pointer"
            >
              <div className="flex flex-col items-center w-full space-y-2.5 my-auto">
                <div className="w-11 h-11 rounded-xl bg-[#1a56db] text-white flex items-center justify-center shadow-md shadow-blue-900/15 group-hover:scale-105 transition-all duration-300">
                  <Phone className="w-5.5 h-5.5 stroke-[2]" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 font-heading group-hover:text-[#1a56db] transition-colors">
                    Call Us
                  </h3>
                  <p className="text-[11px] font-bold text-[#1a56db] uppercase tracking-wider mt-0.5">
                    Phone & Mobile Support
                  </p>
                </div>
                <div className="text-slate-800 text-xs sm:text-sm leading-relaxed space-y-0.5 font-semibold pt-0.5">
                  <p className="hover:text-[#1a56db] transition-colors cursor-pointer">+265 1 123 456</p>
                  <p className="hover:text-[#1a56db] transition-colors cursor-pointer">+265 888 123 456</p>
                  <p className="hover:text-[#1a56db] transition-colors cursor-pointer">+265 999 123 456</p>
                </div>
              </div>
            </motion.div>

            {/* Card 3: Email Us */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: 0.1 }}
              whileHover={{ y: -3 }}
              className="group bg-gradient-to-b from-slate-50/80 to-blue-50/30 hover:from-white hover:to-blue-50/50 rounded-2xl p-5 sm:p-6 border border-slate-200/90 hover:border-blue-300 hover:shadow-md hover:shadow-blue-950/5 transition-all duration-300 text-center flex flex-col items-center justify-between h-full cursor-pointer"
            >
              <div className="flex flex-col items-center w-full space-y-2.5 my-auto">
                <div className="w-11 h-11 rounded-xl bg-[#1a56db] text-white flex items-center justify-center shadow-md shadow-blue-900/15 group-hover:scale-105 transition-all duration-300">
                  <Mail className="w-5.5 h-5.5 stroke-[2]" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 font-heading group-hover:text-[#1a56db] transition-colors">
                    Email Us
                  </h3>
                  <p className="text-[11px] font-bold text-[#1a56db] uppercase tracking-wider mt-0.5">
                    Direct Inquiries
                  </p>
                </div>
                <div className="text-slate-800 text-xs sm:text-sm leading-relaxed space-y-0.5 font-medium pt-0.5">
                  <p className="hover:text-[#1a56db] transition-colors cursor-pointer font-semibold">info@polymedsacco.mw</p>
                  <p className="hover:text-[#1a56db] transition-colors cursor-pointer">loans@polymedsacco.mw</p>
                  <p className="hover:text-[#1a56db] transition-colors cursor-pointer">membership@polymedsacco.mw</p>
                </div>
              </div>
            </motion.div>

            {/* Card 4: Working Hours */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: 0.15 }}
              whileHover={{ y: -3 }}
              className="group bg-gradient-to-b from-slate-50/80 to-blue-50/30 hover:from-white hover:to-blue-50/50 rounded-2xl p-5 sm:p-6 border border-slate-200/90 hover:border-blue-300 hover:shadow-md hover:shadow-blue-950/5 transition-all duration-300 text-center flex flex-col items-center justify-between h-full cursor-pointer"
            >
              <div className="flex flex-col items-center w-full space-y-2.5 my-auto">
                <div className="w-11 h-11 rounded-xl bg-[#1a56db] text-white flex items-center justify-center shadow-md shadow-blue-900/15 group-hover:scale-105 transition-all duration-300">
                  <Clock className="w-5.5 h-5.5 stroke-[2]" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 font-heading group-hover:text-[#1a56db] transition-colors">
                    Working Hours
                  </h3>
                  <p className="text-[11px] font-bold text-[#1a56db] uppercase tracking-wider mt-0.5">
                    Office Schedule
                  </p>
                </div>
                <div className="text-slate-700 text-xs sm:text-sm leading-relaxed space-y-1 font-medium pt-0.5">
                  <div>
                    <span className="font-bold text-slate-900">Mon – Fri:</span> 08:00 AM – 05:00 PM
                  </div>
                  <div>
                    <span className="font-bold text-slate-900">Saturday:</span> 08:00 AM – 12:00 PM
                  </div>
                  <div>
                    <span className="font-semibold text-slate-500">Sunday & Holidays: Closed</span>
                  </div>
                </div>
              </div>
            </motion.div>

          </div>

        </div>
      </section>

      {/* 3. "WE'RE HERE TO HELP" SUBHEADER & MESSAGE FORM */}
      <section className="py-9 sm:py-12 bg-slate-50/70 border-t border-slate-200/60 relative">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          
          {/* Centered Heading */}
          <div className="text-center max-w-lg mx-auto space-y-1.5">
            <div className="w-10 h-10 rounded-full bg-[#1a56db] text-white flex items-center justify-center mx-auto mb-1.5 shadow-md shadow-blue-900/15">
              <Headphones className="w-5 h-5 stroke-[2]" />
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 font-heading tracking-tight flex items-center justify-center gap-2">
              <span>We’re Here to Help</span>
            </h2>
            <p className="text-slate-700 text-xs sm:text-sm leading-relaxed font-normal">
              Our dedicated team is committed to providing timely support and answering all your questions. Whether you're a current member or interested in joining Polymed SACCO, we're just a message away.
            </p>
          </div>

          {/* Form Card */}
          <div className="bg-white rounded-2xl p-5 sm:p-7 border border-slate-200/90 shadow-2xs relative">
            
            <div className="text-center mb-6">
              <h3 className="text-lg sm:text-xl font-bold text-slate-900 font-heading">
                Send Us a Message
              </h3>
              <div className="w-12 h-[3.5px] bg-[#1a56db] mx-auto rounded-full mt-1.5" />
            </div>

            {isSent ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-10 space-y-4 bg-blue-50/50 rounded-2xl p-6 border border-blue-100"
              >
                <CheckCircle2 className="w-14 h-14 text-emerald-600 mx-auto" />
                <h4 className="text-2xl font-bold text-slate-900 font-heading">
                  Message Sent Successfully!
                </h4>
                <p className="text-xs sm:text-sm text-slate-700 max-w-md mx-auto leading-relaxed">
                  Thank you <span className="font-semibold text-slate-900">{formData.name}</span>. Your message has been routed to our Blantyre Member Relations desk. We will get back to you shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setIsSent(false)}
                  className="px-6 py-2.5 rounded-xl bg-[#1a56db] hover:bg-[#1242b3] text-white text-xs sm:text-sm font-bold shadow-md transition-all cursor-pointer mt-2"
                >
                  Send Another Message
                </button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {/* Full Name */}
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1.5">
                      Full Name <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-[#1a56db] absolute left-3.5 top-3.5 pointer-events-none" />
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="e.g. Chisomo Banda"
                        className="w-full pl-10 pr-4 py-3 bg-white rounded-xl text-xs sm:text-sm text-slate-900 font-medium placeholder:text-slate-400 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#1a56db] focus:border-[#1a56db] shadow-2xs transition-all"
                      />
                    </div>
                  </div>

                  {/* Email Address */}
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1.5">
                      Email Address <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[#1a56db] absolute left-3.5 top-3.5 pointer-events-none" />
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="chisomo@example.com"
                        className="w-full pl-10 pr-4 py-3 bg-white rounded-xl text-xs sm:text-sm text-slate-900 font-medium placeholder:text-slate-400 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#1a56db] focus:border-[#1a56db] shadow-2xs transition-all"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {/* Phone Number */}
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1.5">
                      Phone Number <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-[#1a56db] absolute left-3.5 top-3.5 pointer-events-none" />
                      <input
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="+265 999 000 111"
                        className="w-full pl-10 pr-4 py-3 bg-white rounded-xl text-xs sm:text-sm text-slate-900 font-medium placeholder:text-slate-400 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#1a56db] focus:border-[#1a56db] shadow-2xs transition-all"
                      />
                    </div>
                  </div>

                  {/* Subject Dropdown Menu */}
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1.5">
                      Subject / Inquiry Type <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Tag className="w-4 h-4 text-[#1a56db] absolute left-3.5 top-3.5 pointer-events-none" />
                      <select
                        required
                        value={formData.subject}
                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                        className="w-full pl-10 pr-10 py-3 bg-white rounded-xl text-xs sm:text-sm text-slate-900 font-medium border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#1a56db] focus:border-[#1a56db] shadow-2xs transition-all appearance-none cursor-pointer"
                      >
                        <option value="" disabled>Select a Subject *</option>
                        <option value="General Inquiry">General Inquiry</option>
                        <option value="Membership & Registration">Membership & Registration</option>
                        <option value="Loan Products & Applications">Loan Products & Applications</option>
                        <option value="Savings & Fixed Deposits">Savings & Fixed Deposits</option>
                        <option value="Member Portal & Mobile Banking">Member Portal & Mobile Banking</option>
                        <option value="Customer Support & Feedback">Customer Support & Feedback</option>
                        <option value="Other">Other</option>
                      </select>
                      <ChevronDown className="w-4 h-4 text-slate-500 absolute right-3.5 top-3.5 pointer-events-none" />
                    </div>
                  </div>
                </div>

                {/* Message */}
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1.5">
                    Your Message <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <MessageSquare className="w-4 h-4 text-[#1a56db] absolute left-3.5 top-3.5 pointer-events-none" />
                    <textarea
                      rows={4}
                      required
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="Write your message here..."
                      className="w-full pl-10 pr-4 py-3 bg-white rounded-xl text-xs sm:text-sm text-slate-900 font-medium placeholder:text-slate-400 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#1a56db] focus:border-[#1a56db] shadow-2xs transition-all"
                    />
                  </div>
                </div>

                {/* Submit Button */}
                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full py-3.5 px-6 rounded-xl bg-[#1a56db] hover:bg-[#1242b3] text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-md shadow-blue-900/15 transition-all duration-200 cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>Send Message</span>
                  </button>
                </div>

                <p className="text-center text-xs text-slate-600 font-semibold pt-1">
                  We will get back to you as soon as possible.
                </p>

              </form>
            )}

          </div>

        </div>
      </section>

      {/* 4. FREQUENTLY ASKED QUESTIONS (FAQ) SECTION */}
      <section className="py-14 sm:py-18 bg-white relative">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-heading tracking-tight">
              Frequently Asked Questions
            </h2>
            <div className="w-12 h-[3.5px] bg-[#1a56db] mx-auto rounded-full mt-2" />
          </div>

          <div className="space-y-3">
            {faqData.map((item) => {
              const isOpen = openFaqId === item.id;
              return (
                <div
                  key={item.id}
                  className="border border-slate-200/90 rounded-2xl overflow-hidden bg-slate-50/40 hover:bg-slate-50 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => toggleFaq(item.id)}
                    className="w-full px-5 py-4 text-left font-bold text-slate-900 text-xs sm:text-sm flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <span className="font-heading">{item.question}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#1a56db] flex-shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 pb-4 pt-1 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100">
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
