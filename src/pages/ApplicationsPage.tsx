import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  ChevronRight,
  MousePointerClick,
  FileText,
  CloudUpload,
  CheckCircle2,
  Users,
  HandCoins,
  BanknoteArrowDown,
  IdCard,
  Smartphone,
} from 'lucide-react';

export interface ApplicationsPageProps {
  onNavigate?: (path: string) => void;
  onOpenBecomeMember?: () => void;
  onOpenApplyLoan?: () => void;
}

interface ApplicationFormCard {
  id:
    | 'membership'
    | 'loan'
    | 'savings-withdrawal'
    | 'kyc'
    | 'mobile-banking'
    | 'internet-banking';
  title: string;
  description: string;
}

const APPLICATION_FORMS: ApplicationFormCard[] = [
  {
    id: 'membership',
    title: 'Membership Application',
    description:
      'Become a member of Polymed SACCO and enjoy access to a range of savings products and financial services.',
  },
  {
    id: 'loan',
    title: 'Loan Application',
    description:
      'Apply for financial assistance by completing our online loan application and providing the required personal and employment details.',
  },
  {
    id: 'savings-withdrawal',
    title: 'Member Savings Withdrawal',
    description:
      'Request a withdrawal from your Polymed SACCO savings account by submitting your details for review and processing.',
  },
  {
    id: 'kyc',
    title: 'Know Your Customer (KYC)',
    description:
      'Keep your membership records up to date by verifying your identity and updating your personal information.',
  },
  {
    id: 'mobile-banking',
    title: 'Mobile Banking Registration',
    description:
      'Register for Polymed SACCO mobile banking to conveniently access your account and enjoy available mobile banking services.',
  },
  {
    id: 'internet-banking',
    title: 'Internet Banking Registration',
    description:
      'Register for Polymed SACCO internet banking to access your account and manage your banking services online.',
  },
];

const CARDS_ANIMATION_SEQUENCE: Array<{ cardIndex: number; direction: 'forward' | 'reverse' }> = [
  // Forward: Card 1 -> Card 2 -> Card 3 -> Card 4 -> Card 5 -> Card 6
  { cardIndex: 0, direction: 'forward' },
  { cardIndex: 1, direction: 'forward' },
  { cardIndex: 2, direction: 'forward' },
  { cardIndex: 3, direction: 'forward' },
  { cardIndex: 4, direction: 'forward' },
  { cardIndex: 5, direction: 'forward' },
  // Reverse: Card 6 -> Card 5 -> Card 4 -> Card 3 -> Card 2 -> Card 1
  { cardIndex: 5, direction: 'reverse' },
  { cardIndex: 4, direction: 'reverse' },
  { cardIndex: 3, direction: 'reverse' },
  { cardIndex: 2, direction: 'reverse' },
  { cardIndex: 1, direction: 'reverse' },
  { cardIndex: 0, direction: 'reverse' },
];

const CARD_INITIAL_DELAY_MS = 450;
const CARD_ACTIVE_HOLD_MS = 950;
const CARD_RETURN_PAUSE_MS = 400;

const APPLY_STEPS = [
  {
    step: 1,
    title: 'Select Application',
    desc: 'Choose the form you want to apply for.',
    icon: MousePointerClick,
  },
  {
    step: 2,
    title: 'Fill in Your Details',
    desc: 'Complete the online application form.',
    icon: FileText,
  },
  {
    step: 3,
    title: 'Upload Documents',
    desc: 'Attach the required supporting documents (e.g. ID, payslip, etc.).',
    icon: CloudUpload,
  },
  {
    step: 4,
    title: 'Submit Application',
    desc: 'Review and submit your application securely.',
    icon: CheckCircle2,
  },
];

const InternetBankingLaptopIcon: React.FC<{ className?: string }> = ({
  className = 'w-8 h-8 text-white',
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.1"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    {/* Laptop Screen */}
    <rect x="3" y="4" width="18" height="12" rx="2" />
    {/* Laptop Base */}
    <path d="M2 19h20" />
    {/* Banking Symbol Inside Screen (Pediment + Columns) */}
    <path d="M8.5 9.5L12 7.5l3.5 2H8.5z" />
    <path d="M9.5 9.5v3" />
    <path d="M12 9.5v3" />
    <path d="M14.5 9.5v3" />
    <path d="M8.5 13h7" />
  </svg>
);

const renderApplicationCardIcon = (id: ApplicationFormCard['id']) => {
  switch (id) {
    case 'membership':
      return <Users className="w-8 h-8 text-white stroke-[2.1]" aria-hidden="true" />;
    case 'loan':
      return <HandCoins className="w-8 h-8 text-white stroke-[2.1]" aria-hidden="true" />;
    case 'savings-withdrawal':
      return <BanknoteArrowDown className="w-8 h-8 text-white stroke-[2.1]" aria-hidden="true" />;
    case 'kyc':
      return <IdCard className="w-8 h-8 text-white stroke-[2.1]" aria-hidden="true" />;
    case 'mobile-banking':
      return <Smartphone className="w-8 h-8 text-white stroke-[2.1]" aria-hidden="true" />;
    case 'internet-banking':
      return <InternetBankingLaptopIcon className="w-8 h-8 text-white" />;
  }
};

const STEP_DURATION_MS = 2200;

const HowToApplyOnlineSection: React.FC = () => {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const [activeStepIndex, setActiveStepIndex] = useState(0);

  useEffect(() => {
    if (shouldReduceMotion) return;
    const timer = window.setInterval(() => {
      setActiveStepIndex((prev) => (prev + 1) % APPLY_STEPS.length);
    }, STEP_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [shouldReduceMotion]);

  return (
    <>
      {/* Centred Section Heading */}
      <div className="text-center max-w-xl mx-auto mb-12 sm:mb-14">
        <h2 className="text-2xl sm:text-3xl md:text-[34px] font-extrabold text-[#071B35] font-heading tracking-tight">
          How to Apply Online
        </h2>
        <div className="w-16 h-1 bg-[#00A2F5] mx-auto rounded-full mt-2.5" />
      </div>

      {/* 4 Horizontal Steps Connected by Dashed Sky-Blue Line */}
      <div className="relative max-w-6xl mx-auto">
        {/* Desktop Horizontal Dashed Connector Line (centered on 116px icon square) */}
        <svg
          aria-hidden="true"
          className="hidden lg:block absolute top-[58px] left-[12.5%] w-[75%] h-[4px] -translate-y-1/2 z-0 pointer-events-none"
          preserveAspectRatio="none"
          viewBox="0 0 900 4"
          fill="none"
        >
          <line
            x1="0"
            y1="2"
            x2="900"
            y2="2"
            stroke="#00A2F5"
            strokeWidth="3"
            strokeDasharray="6 6"
            strokeLinecap="round"
          />
        </svg>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8 relative z-10">
          {APPLY_STEPS.map((item, idx) => {
            const StepIcon = item.icon;
            const isActive = !shouldReduceMotion && activeStepIndex === idx;

            return (
              <div key={item.step} className="flex flex-col items-center text-center">
                <div className="relative mb-5">
                  {/* Sequential Smooth Sky-Blue Outline Ring Following the Rounded-Square Shape */}
                  <AnimatePresence>
                    {isActive && (
                      <motion.svg
                        key={`apply-step-outline-${item.step}`}
                        aria-hidden="true"
                        viewBox="0 0 132 132"
                        fill="none"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.28, ease: 'easeOut' }}
                        className="pointer-events-none absolute -inset-[8px] w-[132px] h-[132px] z-10"
                      >
                        {/* Subtle Rounded-Square Base Outline */}
                        <rect
                          x="3"
                          y="3"
                          width="126"
                          height="126"
                          rx="31"
                          stroke="#BAE6FD"
                          strokeWidth="2.5"
                          strokeOpacity="0.65"
                        />
                        {/* Smooth Animated Highlight Arc Gliding Around the Rounded-Square Container */}
                        <motion.rect
                          x="3"
                          y="3"
                          width="126"
                          height="126"
                          rx="31"
                          pathLength={100}
                          stroke="#00B1F0"
                          strokeWidth="3.5"
                          strokeLinecap="round"
                          strokeDasharray="36 64"
                          initial={{ strokeDashoffset: 0 }}
                          animate={{ strokeDashoffset: -100 }}
                          transition={{
                            duration: STEP_DURATION_MS / 1000,
                            ease: 'easeInOut',
                          }}
                          style={{
                            filter: 'drop-shadow(0 0 5px rgba(0, 177, 240, 0.45))',
                          }}
                        />
                      </motion.svg>
                    )}
                  </AnimatePresence>

                  {/* Solid Blue Rounded-Square Icon Box & Bottom-Right Numbered Badge */}
                  <div className="relative z-10 w-[116px] h-[116px] rounded-[26px] bg-[#00A2F5] flex items-center justify-center shadow-[0_8px_20px_-6px_rgba(7,27,53,0.14)]">
                    <StepIcon className="w-12 h-12 text-white stroke-[2]" />

                    {/* Circular Numbered Badge */}
                    <span className="absolute -bottom-2 -right-2 z-20 w-10 h-10 rounded-full bg-[#0099F5] border-[3px] border-white text-white text-base font-extrabold flex items-center justify-center shadow-md shadow-sky-950/15 tabular-nums select-none">
                      {item.step}
                    </span>
                  </div>
                </div>

                <h3 className="text-[17px] sm:text-[18px] font-extrabold text-[#0099F5] font-heading mt-1 mb-1.5">
                  {item.title}
                </h3>

                <p className="text-xs sm:text-[13.5px] text-[#071B35]/85 font-normal leading-relaxed max-w-[235px] mx-auto">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
};

export const ApplicationsPage: React.FC<ApplicationsPageProps> = ({ onNavigate }) => {
  const shouldReduceMotion = useReducedMotion();
  const [activeCardIndex, setActiveCardIndex] = useState<number | null>(null);
  const [iconRotations, setIconRotations] = useState<number[]>(() =>
    Array(APPLICATION_FORMS.length).fill(0)
  );

  useEffect(() => {
    if (shouldReduceMotion) {
      setActiveCardIndex(null);
      setIconRotations(Array(APPLICATION_FORMS.length).fill(0));
      return;
    }

    let stepIndex = 0;
    let phaseTimerId: number | undefined;
    let isCancelled = false;

    const runStep = () => {
      if (isCancelled) return;
      const { cardIndex, direction } = CARDS_ANIMATION_SEQUENCE[stepIndex];

      setActiveCardIndex(cardIndex);
      setIconRotations((prev) =>
        prev.map((deg, idx) =>
          idx === cardIndex ? deg + (direction === 'forward' ? 360 : -360) : deg
        )
      );

      phaseTimerId = window.setTimeout(() => {
        if (isCancelled) return;
        setActiveCardIndex(null);

        phaseTimerId = window.setTimeout(() => {
          if (isCancelled) return;
          stepIndex = (stepIndex + 1) % CARDS_ANIMATION_SEQUENCE.length;
          runStep();
        }, CARD_RETURN_PAUSE_MS);
      }, CARD_ACTIVE_HOLD_MS);
    };

    const startTimerId = window.setTimeout(runStep, CARD_INITIAL_DELAY_MS);

    return () => {
      isCancelled = true;
      window.clearTimeout(startTimerId);
      if (phaseTimerId !== undefined) {
        window.clearTimeout(phaseTimerId);
      }
    };
  }, [shouldReduceMotion]);

  return (
    <div className="w-full bg-white min-h-screen text-[#071B35] font-sans antialiased">
      {/* 1. HERO SECTION */}
      <section className="relative w-full bg-gradient-to-r from-[#edf4fe] via-[#f3f7fd] to-[#e8f1fd] overflow-hidden py-8 sm:py-12 lg:py-14 border-b border-slate-200/60">
        <div className="absolute top-6 left-1/4 w-72 h-72 bg-blue-200/40 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/3 left-10 w-96 h-96 bg-white/60 rounded-full blur-2xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative w-full z-10">
          {/* Breadcrumb Navigation */}
          <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-500 mb-5 font-medium">
            <button
              type="button"
              onClick={() => onNavigate && onNavigate('/')}
              className="hover:text-[#007BFF] transition-colors cursor-pointer"
            >
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-[#00B1F0] font-semibold">Applications</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* LEFT COLUMN: Text Content */}
            <div className="lg:col-span-5 flex flex-col justify-center space-y-5 text-left">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
              >
                <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-black leading-[1.08] font-heading tracking-tight uppercase">
                  <span className="block text-[#071B35]">ONLINE</span>
                  <span className="block text-[#00B1F0]">APPLICATION FORMS</span>
                </h1>

                {/* Short Sky-Blue Underline */}
                <div className="w-16 h-1.5 bg-[#00B1F0] rounded-full mt-3.5" />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.08 }}
                className="space-y-3 text-slate-700 text-xs sm:text-sm md:text-[14.5px] leading-relaxed font-normal"
              >
                <p>
                  Access the online Polymed SACCO application forms for membership, loans, Know Your
                  Customer (KYC), and mobile banking registration through our secure online platform
                  anytime, anywhere.
                </p>
                <p>
                  Complete the appropriate form, attach the required documents, and submit your
                  application online for processing by our Member Relations Department within the
                  shortest time possible.
                </p>
              </motion.div>
            </div>

            {/* RIGHT COLUMN: Staff Photograph in Rounded Rectangular Frame */}
            <div className="lg:col-span-7 flex items-center justify-center lg:justify-end">
              <motion.div
                initial={{ opacity: 0, scale: 0.99 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.35 }}
                className="w-full max-w-[600px] bg-white p-1.5 sm:p-2 rounded-2xl border border-slate-200/80 shadow-md shadow-blue-950/5"
              >
                <img
                  src="/images/applications-1.webp?v=2"
                  alt="Polymed SACCO members accessing mobile and internet banking application forms"
                  className="w-full h-auto object-contain rounded-xl block select-none"
                  loading="eager"
                  decoding="async"
                />
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. AVAILABLE APPLICATION FORMS SECTION (Light Grey-Blue Background, 2 Rows x 3 Cards) */}
      <section id="available-applications" className="py-14 sm:py-16 bg-[#EEF3F8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Centred Section Heading */}
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl md:text-[34px] font-extrabold text-[#071B35] font-heading tracking-tight">
              Available Application Forms
            </h2>
            <div className="w-16 h-1 bg-[#00B1F0] mx-auto rounded-full mt-2.5" />
            <p className="text-sm sm:text-base text-slate-700 font-normal mt-3">
              Choose an official form below and complete your application online.
            </p>
          </div>

          {/* Row 1: 3 Cards | Row 2: 3 Cards (Equal Height & Width) */}
          <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 auto-rows-fr gap-5 sm:gap-6">
            {APPLICATION_FORMS.map((formItem, index) => {
              const isActive = !shouldReduceMotion && activeCardIndex === index;
              const iconRotateDeg = shouldReduceMotion ? 0 : (iconRotations[index] ?? 0);

              return (
                <motion.div
                  key={formItem.id}
                  initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
                  animate={{
                    opacity: 1,
                    y: isActive ? -6 : 0,
                    scale: isActive ? 1.055 : 1,
                    boxShadow: isActive
                      ? '0 22px 44px -12px rgba(7, 27, 53, 0.16), 0 10px 22px -8px rgba(0, 174, 239, 0.22)'
                      : '0 1px 2px 0 rgba(15, 23, 42, 0.05)',
                  }}
                  whileHover={shouldReduceMotion ? undefined : { y: isActive ? -6 : -5 }}
                  transition={{
                    duration: 0.42,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  style={{ zIndex: isActive ? 20 : 1 }}
                  className={`group bg-white rounded-2xl p-6 border ${
                    isActive ? 'border-[#00AEEF]/45' : 'border-slate-200/80'
                  } transition-colors duration-300 flex flex-col justify-between h-full relative`}
                >
                  <div className="text-center flex flex-col items-center">
                    {/* Centred Sky-Blue Rounded-Square Icon Box */}
                    <div
                      className={`w-16 h-16 rounded-[18px] bg-[#00B1F0] text-white flex items-center justify-center mx-auto shadow-xs mb-4 transition-transform duration-300 ${
                        isActive ? 'scale-105' : 'group-hover:scale-105'
                      }`}
                    >
                      <motion.div
                        animate={{ rotate: iconRotateDeg }}
                        transition={{
                          duration: 0.85,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="flex items-center justify-center"
                      >
                        {renderApplicationCardIcon(formItem.id)}
                      </motion.div>
                    </div>

                    {/* Centred Navy Card Heading */}
                    <h3 className="text-[18px] sm:text-[19px] font-extrabold text-[#071B35] font-heading leading-snug text-center min-h-[3.25rem] flex items-center justify-center mb-2.5">
                      {formItem.title}
                    </h3>

                    {/* Centred Dark Grey/Navy Card Description */}
                    <p className="text-xs sm:text-[13.5px] text-slate-600 leading-relaxed font-normal text-center">
                      {formItem.description}
                    </p>
                  </div>

                  {/* Pill-Shaped Apply Now Button Aligned at Bottom */}
                  <div className="mt-6 pt-1">
                    <button
                      type="button"
                      onClick={
                        formItem.id === 'membership'
                          ? () => onNavigate?.('/applications/membership')
                          : formItem.id === 'kyc'
                          ? () => onNavigate?.('/applications/kyc')
                          : formItem.id === 'loan'
                          ? () => onNavigate?.('/applications/loan')
                          : formItem.id === 'mobile-banking'
                          ? () => onNavigate?.('/applications/mobile-banking')
                          : formItem.id === 'savings-withdrawal'
                          ? () => onNavigate?.('/applications/savings-withdrawal')
                          : undefined
                      }
                      className={`w-full py-2.5 px-5 rounded-full bg-[#00B1F0] hover:bg-[#009cd6] text-white text-sm font-bold text-center transition-colors shadow-xs ${
                        formItem.id === 'membership' ||
                        formItem.id === 'kyc' ||
                        formItem.id === 'loan' ||
                        formItem.id === 'mobile-banking' ||
                        formItem.id === 'savings-withdrawal'
                          ? 'cursor-pointer'
                          : 'cursor-default'
                      }`}
                    >
                      Apply Now
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. HOW TO APPLY ONLINE SECTION (White Background + Animated 4-Step Timeline) */}
      <section className="py-14 sm:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <HowToApplyOnlineSection />
        </div>
      </section>

    </div>
  );
};

export default ApplicationsPage;
