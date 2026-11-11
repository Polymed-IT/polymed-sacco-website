import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users,
  GraduationCap,
  Check,
  ArrowRight,
  ShieldCheck,
  Coins,
  Lock,
  ChevronRight,
  ChevronLeft,
  Smartphone,
  Landmark,
  Clock,
} from 'lucide-react';

interface BecomeAMemberPageProps {
  onNavigate?: (path: string) => void;
  onOpenBecomeMember?: (type?: 'ordinary' | 'youth') => void;
}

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

export const BecomeAMemberPage: React.FC<BecomeAMemberPageProps> = ({
  onNavigate,
  onOpenBecomeMember,
}) => {
  const [activeSlide, setActiveSlide] = useState(0);

  const nextSlide = () => {
    setActiveSlide((prev) => (prev + 1) % promotionsData.length);
  };

  const prevSlide = () => {
    setActiveSlide((prev) => (prev - 1 + promotionsData.length) % promotionsData.length);
  };

  const currentPromo = promotionsData[activeSlide];

  return (
    <div className="w-full bg-white min-h-screen">
      
      {/* HERO HEADER SECTION WITH BREADCRUMBS (Light-blue background) */}
      <section className="relative w-full bg-[#edf5fd] py-10 sm:py-14 text-center border-b border-blue-100/60">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          
          {/* Breadcrumb Navigation */}
          <div className="flex items-center justify-center gap-2 text-xs sm:text-sm text-slate-500 font-medium mb-3">
            <button
              onClick={() => onNavigate && onNavigate('/')}
              className="hover:text-[#1a56db] transition-colors cursor-pointer"
            >
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <button
              onClick={() => onNavigate && onNavigate('/member-portal')}
              className="hover:text-[#1a56db] transition-colors cursor-pointer"
            >
              Member Portal
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-[#1a56db] font-semibold">Become a Member</span>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#0f172a] font-heading tracking-tight">
              Become a Member
            </h1>
            
            {/* Center Blue Underline Accent */}
            <div className="w-16 h-1 bg-[#1a56db] rounded-full mx-auto mt-3 mb-3" />

            <p className="text-slate-600 text-sm sm:text-base md:text-lg max-w-2xl mx-auto font-normal leading-relaxed">
              Choose the membership option that best suits your needs.
            </p>
          </motion.div>
        </div>
      </section>

      {/* 2 MAIN MEMBERSHIP OPTION CARDS (Clean white background) */}
      <section className="py-10 sm:py-14 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
            
            {/* CARD 1: Ordinary Membership */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0 }}
              whileHover={{ y: -4 }}
              className="bg-white rounded-3xl p-6 sm:p-9 border border-slate-200/90 shadow-md shadow-blue-950/5 hover:border-blue-300 hover:shadow-xl hover:shadow-blue-950/10 transition-all duration-300 flex flex-col justify-between h-full text-center group"
            >
              <div className="flex flex-col items-center space-y-4">
                {/* Icon Circle */}
                <div className="w-18 h-18 rounded-full bg-blue-100/90 text-[#1a56db] flex items-center justify-center shadow-inner group-hover:scale-105 transition-transform duration-300">
                  <Users className="w-9 h-9 stroke-[2.2]" />
                </div>

                {/* Title & Description */}
                <div className="space-y-2.5">
                  <h2 className="text-2xl sm:text-3xl font-black text-slate-900 font-heading">
                    Ordinary Membership
                  </h2>
                  <p className="text-slate-600 text-xs sm:text-sm leading-relaxed font-normal max-w-md mx-auto">
                    Join Polymed SACCO as an ordinary member and enjoy our full range of savings and loan services.
                  </p>
                  
                  {/* Underline */}
                  <div className="w-12 h-0.5 bg-[#1a56db] rounded-full mx-auto" />
                </div>

                {/* Bullet Checklist */}
                <div className="w-full pt-4 space-y-3 text-left">
                  <div className="flex items-center gap-3 text-slate-700 text-xs sm:text-sm font-semibold">
                    <div className="w-5 h-5 rounded-full bg-[#1a56db] text-white flex items-center justify-center flex-shrink-0 shadow-2xs">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                    <span>Access to savings and loan facilities</span>
                  </div>

                  <div className="flex items-center gap-3 text-slate-700 text-xs sm:text-sm font-semibold">
                    <div className="w-5 h-5 rounded-full bg-[#1a56db] text-white flex items-center justify-center flex-shrink-0 shadow-2xs">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                    <span>Competitive loan interest rates</span>
                  </div>

                  <div className="flex items-center gap-3 text-slate-700 text-xs sm:text-sm font-semibold">
                    <div className="w-5 h-5 rounded-full bg-[#1a56db] text-white flex items-center justify-center flex-shrink-0 shadow-2xs">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                    <span>Dividend on shares</span>
                  </div>

                  <div className="flex items-center gap-3 text-slate-700 text-xs sm:text-sm font-semibold">
                    <div className="w-5 h-5 rounded-full bg-[#1a56db] text-white flex items-center justify-center flex-shrink-0 shadow-2xs">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                    <span>Mobile Banking access</span>
                  </div>

                  <div className="flex items-center gap-3 text-slate-700 text-xs sm:text-sm font-semibold">
                    <div className="w-5 h-5 rounded-full bg-[#1a56db] text-white flex items-center justify-center flex-shrink-0 shadow-2xs">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                    <span>Insurance services</span>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <div className="pt-8">
                <button
                  type="button"
                  onClick={() => {
                    if (onNavigate) {
                      onNavigate('/become-a-member/ordinary');
                    } else if (onOpenBecomeMember) {
                      onOpenBecomeMember('ordinary');
                    }
                  }}
                  className="w-full py-3.5 px-6 rounded-xl bg-[#1a56db] hover:bg-[#1242b3] text-white text-sm font-bold shadow-md shadow-blue-900/15 flex items-center justify-center gap-2 transition-all cursor-pointer group-hover:shadow-lg"
                >
                  <span>Become an Ordinary Member</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>

            {/* CARD 2: Youth Saver Membership */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.1 }}
              whileHover={{ y: -4 }}
              className="bg-white rounded-3xl p-6 sm:p-9 border border-slate-200/90 shadow-md shadow-blue-950/5 hover:border-blue-300 hover:shadow-xl hover:shadow-blue-950/10 transition-all duration-300 flex flex-col justify-between h-full text-center group"
            >
              <div className="flex flex-col items-center space-y-4">
                {/* Icon Circle */}
                <div className="w-18 h-18 rounded-full bg-emerald-100/80 text-emerald-700 flex items-center justify-center shadow-inner group-hover:scale-105 transition-transform duration-300">
                  <GraduationCap className="w-9 h-9 stroke-[2.2]" />
                </div>

                {/* Title & Description */}
                <div className="space-y-2.5">
                  <h2 className="text-2xl sm:text-3xl font-black text-slate-900 font-heading">
                    Youth Saver Membership
                  </h2>
                  <p className="text-slate-600 text-xs sm:text-sm leading-relaxed font-normal max-w-md mx-auto">
                    Open a Youth Saver Membership account and start building your savings for a brighter future.
                  </p>

                  {/* Underline */}
                  <div className="w-12 h-0.5 bg-[#1a56db] rounded-full mx-auto" />
                </div>

                {/* Bullet Checklist */}
                <div className="w-full pt-4 space-y-3 text-left">
                  <div className="flex items-center gap-3 text-slate-700 text-xs sm:text-sm font-semibold">
                    <div className="w-5 h-5 rounded-full bg-[#1a56db] text-white flex items-center justify-center flex-shrink-0 shadow-2xs">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                    <span>Start saving with ease</span>
                  </div>

                  <div className="flex items-center gap-3 text-slate-700 text-xs sm:text-sm font-semibold">
                    <div className="w-5 h-5 rounded-full bg-[#1a56db] text-white flex items-center justify-center flex-shrink-0 shadow-2xs">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                    <span>Earn interest on savings</span>
                  </div>

                  <div className="flex items-center gap-3 text-slate-700 text-xs sm:text-sm font-semibold">
                    <div className="w-5 h-5 rounded-full bg-[#1a56db] text-white flex items-center justify-center flex-shrink-0 shadow-2xs">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                    <span>Financial literacy support</span>
                  </div>

                  <div className="flex items-center gap-3 text-slate-700 text-xs sm:text-sm font-semibold">
                    <div className="w-5 h-5 rounded-full bg-[#1a56db] text-white flex items-center justify-center flex-shrink-0 shadow-2xs">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                    <span>Easy account management</span>
                  </div>

                  <div className="flex items-center gap-3 text-slate-700 text-xs sm:text-sm font-semibold">
                    <div className="w-5 h-5 rounded-full bg-[#1a56db] text-white flex items-center justify-center flex-shrink-0 shadow-2xs">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                    <span>Future financial growth</span>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <div className="pt-8">
                <button
                  type="button"
                  onClick={() => {
                    if (onNavigate) {
                      onNavigate('/become-a-member/youth');
                    } else if (onOpenBecomeMember) {
                      onOpenBecomeMember('youth');
                    }
                  }}
                  className="w-full py-3.5 px-6 rounded-xl bg-[#1a56db] hover:bg-[#1242b3] text-white text-sm font-bold shadow-md shadow-blue-900/15 flex items-center justify-center gap-2 transition-all cursor-pointer group-hover:shadow-lg"
                >
                  <span>Become a Youth Saver</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* WHY JOIN POLYMED SACCO SECTION (Light-blue background) */}
      <section className="py-12 sm:py-16 bg-[#edf5fd] border-t border-b border-blue-100/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 text-center">
          
          {/* Section Heading */}
          <div className="space-y-2 max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#0f172a] font-heading tracking-tight">
              Why Join Polymed SACCO?
            </h2>
            <div className="w-16 h-1 bg-[#1a56db] rounded-full mx-auto my-2" />
          </div>

          {/* 4 Feature Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            
            {/* Feature 1 */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: 0 }}
              className="bg-slate-50/80 rounded-2xl p-6 border border-slate-200/80 hover:border-blue-300 hover:bg-white hover:shadow-lg hover:shadow-blue-950/5 transition-all duration-300 flex flex-col items-center text-center space-y-3"
            >
              <div className="w-12 h-12 rounded-2xl bg-[#1a56db] text-white flex items-center justify-center shadow-md shadow-blue-900/15">
                <ShieldCheck className="w-6 h-6 stroke-[2]" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 font-heading">
                Trusted Since 1996
              </h3>
              <p className="text-slate-600 text-xs sm:text-sm leading-relaxed font-normal">
                Over 25 years of serving members with integrity and transparency.
              </p>
            </motion.div>

            {/* Feature 2 */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: 0.08 }}
              className="bg-slate-50/80 rounded-2xl p-6 border border-slate-200/80 hover:border-blue-300 hover:bg-white hover:shadow-lg hover:shadow-blue-950/5 transition-all duration-300 flex flex-col items-center text-center space-y-3"
            >
              <div className="w-12 h-12 rounded-2xl bg-[#1a56db] text-white flex items-center justify-center shadow-md shadow-blue-900/15">
                <Coins className="w-6 h-6 stroke-[2]" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 font-heading">
                Affordable Financial Products
              </h3>
              <p className="text-slate-600 text-xs sm:text-sm leading-relaxed font-normal">
                Savings and loan solutions designed to meet your financial goals.
              </p>
            </motion.div>

            {/* Feature 3 */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: 0.16 }}
              className="bg-slate-50/80 rounded-2xl p-6 border border-slate-200/80 hover:border-blue-300 hover:bg-white hover:shadow-lg hover:shadow-blue-950/5 transition-all duration-300 flex flex-col items-center text-center space-y-3"
            >
              <div className="w-12 h-12 rounded-2xl bg-[#1a56db] text-white flex items-center justify-center shadow-md shadow-blue-900/15">
                <Lock className="w-6 h-6 stroke-[2]" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 font-heading">
                Safe & Secure
              </h3>
              <p className="text-slate-600 text-xs sm:text-sm leading-relaxed font-normal">
                Your savings and personal information are protected using secure systems.
              </p>
            </motion.div>

            {/* Feature 4 */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: 0.24 }}
              className="bg-slate-50/80 rounded-2xl p-6 border border-slate-200/80 hover:border-blue-300 hover:bg-white hover:shadow-lg hover:shadow-blue-950/5 transition-all duration-300 flex flex-col items-center text-center space-y-3"
            >
              <div className="w-12 h-12 rounded-2xl bg-[#1a56db] text-white flex items-center justify-center shadow-md shadow-blue-900/15">
                <Users className="w-6 h-6 stroke-[2]" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 font-heading">
                Member-Focused
              </h3>
              <p className="text-slate-600 text-xs sm:text-sm leading-relaxed font-normal">
                We exist to improve the financial wellbeing of our members.
              </p>
            </motion.div>

          </div>

        </div>
      </section>

      {/* LATEST PROMOTIONS CAROUSEL SECTION (Clean white background) */}
      <section className="py-12 sm:py-16 bg-white">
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
                      key={currentPromo.id + '-txt-bm'}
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
                          onClick={() => onOpenBecomeMember && onOpenBecomeMember()}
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
                    key={currentPromo.id + '-img-bm'}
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
                  key={promo.id + '-dot-bm'}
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
