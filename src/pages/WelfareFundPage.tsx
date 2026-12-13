import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ClipboardCheck, Headset, HeartHandshake, ShieldCheck, Users } from 'lucide-react';
import { StandardInnerPageHeader } from '../components/StandardInnerPageHeader';

export interface WelfareFundPageProps {
  onNavigate?: (path: string) => void;
}

interface WelfareBenefitRow {
  beneficiary: string;
  amount: string;
}

const WELFARE_BENEFITS: WelfareBenefitRow[] = [
  { beneficiary: 'Member', amount: 'MWK 1,000,000' },
  { beneficiary: 'Spouse', amount: 'MWK 800,000' },
  { beneficiary: 'Biological Children', amount: 'MWK 600,000' },
  { beneficiary: 'Parents of the Deceased', amount: 'MWK 400,000' },
];

const HOW_IT_WORKS_STEPS = [
  {
    stepNumber: '01',
    id: 'register',
    title: 'Register',
    description: 'Open an eligible Polymed SACCO membership account and enrol in the Welfare Fund.',
  },
  {
    stepNumber: '02',
    id: 'family',
    title: 'Add Your Family',
    description: 'List your spouse, biological children and parents on your member record.',
  },
  {
    stepNumber: '03',
    id: 'covered',
    title: "You're Covered",
    description: 'Active membership keeps you and your nominated family protected under the fund.',
  },
  {
    stepNumber: '04',
    id: 'support',
    title: 'Receive Support',
    description: 'Approved bereavement benefits are paid out promptly to support your family.',
  },
] as const;

const STEP_DURATION_MS = 2200;

const WelfareStepIcon: React.FC<{
  stepId: (typeof HOW_IT_WORKS_STEPS)[number]['id'];
}> = ({ stepId }) => {
  const iconClass = 'w-14 h-14 text-white stroke-[2]';

  switch (stepId) {
    case 'register':
      return <ClipboardCheck className={iconClass} aria-hidden="true" />;
    case 'family':
      return <Users className={iconClass} aria-hidden="true" />;
    case 'covered':
      return <ShieldCheck className={iconClass} aria-hidden="true" />;
    case 'support':
      return <HeartHandshake className={iconClass} aria-hidden="true" />;
    default:
      return <ClipboardCheck className={iconClass} aria-hidden="true" />;
  }
};

export const WelfareFundPage: React.FC<WelfareFundPageProps> = ({ onNavigate }) => {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const [activeStepIndex, setActiveStepIndex] = useState(0);

  useEffect(() => {
    if (shouldReduceMotion) return;
    const timer = window.setInterval(() => {
      setActiveStepIndex((prev) => (prev + 1) % HOW_IT_WORKS_STEPS.length);
    }, STEP_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [shouldReduceMotion]);

  return (
    <div className="w-full min-h-screen bg-[#F4F8FD] text-[#071B35] font-sans antialiased">
      {/* 1. Standard Light-Blue Page Header */}
      <StandardInnerPageHeader
        breadcrumbLabel="Welfare Fund"
        titlePrefix="Polymed SACCO"
        titleHighlight="Welfare Fund"
        description="Find reliable financial support during unexpected life moments with dedicated bereavement cover for you and your family."
        onNavigate={onNavigate}
      />

      {/* 2. Welfare Benefits Table */}
      <section className="py-12 sm:py-16 bg-[#F4F8FD]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
            <h2 className="text-2xl sm:text-3xl font-black text-[#071B35] font-heading tracking-tight">
              Welfare Benefits
            </h2>
            <div className="w-14 h-[3.5px] bg-[#00B1F0] mx-auto rounded-full mt-2.5" />
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
            {/* Table Column Header */}
            <div className="bg-[#EAF3FD] border-b border-[#D5E8FA] px-5 sm:px-8 py-3.5 flex items-center justify-between gap-4">
              <span className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#071B35]">
                Beneficiary Category
              </span>
              <span className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#071B35]">
                Benefit Amount
              </span>
            </div>

            {/* Four Horizontal Benefit Rows */}
            <div className="divide-y divide-[#E4EFFA]">
              {WELFARE_BENEFITS.map((item, idx) => (
                <div
                  key={item.beneficiary}
                  className={`px-5 sm:px-8 py-4 sm:py-5 flex items-center justify-between gap-4 transition-colors ${
                    idx % 2 === 1 ? 'bg-[#F8FBFF]' : 'bg-white'
                  }`}
                >
                  <span className="text-sm sm:text-[17px] font-extrabold text-[#071B35] font-heading">
                    {item.beneficiary}
                  </span>

                  <div className="rounded-xl bg-[#00B1F0] px-4 sm:px-6 py-2 sm:py-2.5 shadow-xs shrink-0">
                    <span className="text-sm sm:text-base font-black text-[#FEF08A] tabular-nums tracking-tight">
                      {item.amount}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. How It Works (Exact Recruitment Process Layout, Styling & Animation) */}
      <section className="py-14 sm:py-18 lg:py-20 bg-[#FCFDFE] border-t border-slate-200/70">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Centered Heading */}
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl md:text-[36px] font-extrabold text-[#071B35] font-heading tracking-tight">
              How It Works
            </h2>
            <div className="w-16 h-1.5 bg-[#00B1F0] mx-auto rounded-full mt-3" />
          </div>

          {/* Sequential Steps Connected by Animated Dashed Cyan Line */}
          <div className="relative">
            {/* Desktop Horizontal Dashed Connector Line */}
            <svg
              aria-hidden="true"
              className="hidden lg:block absolute top-[58px] left-[12.5%] w-[75%] h-[4px] -translate-y-1/2 z-0 pointer-events-none"
              preserveAspectRatio="none"
              viewBox="0 0 900 4"
              fill="none"
            >
              <motion.line
                x1="0"
                y1="2"
                x2="900"
                y2="2"
                stroke="#00B1F0"
                strokeWidth="2.5"
                strokeDasharray="7 7"
                strokeLinecap="round"
                animate={shouldReduceMotion ? undefined : { strokeDashoffset: [0, -28] }}
                transition={
                  shouldReduceMotion
                    ? undefined
                    : { duration: 1.4, repeat: Infinity, ease: 'linear' }
                }
              />
            </svg>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8 relative z-10">
              {HOW_IT_WORKS_STEPS.map((item, idx) => {
                const isActive = !shouldReduceMotion && activeStepIndex === idx;

                return (
                  <div key={item.id} className="flex flex-col items-center text-center">
                    {/* Solid Cyan Rounded Square, White Icon & Circular Numbered Badge */}
                    <div className="relative mb-5">
                      <AnimatePresence>
                        {isActive && (
                          <motion.svg
                            key={`welfare-step-outline-${item.id}`}
                            aria-hidden="true"
                            viewBox="0 0 132 132"
                            fill="none"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.28, ease: 'easeOut' }}
                            className="pointer-events-none absolute -inset-[8px] w-[132px] h-[132px] z-10"
                          >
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

                      <div className="relative z-10 w-[116px] h-[116px] rounded-[26px] bg-[#00B1F0] flex items-center justify-center shadow-[0_8px_20px_-6px_rgba(7,27,53,0.12)]">
                        <WelfareStepIcon stepId={item.id} />

                        {/* Circular Numbered Badge */}
                        <span
                          aria-hidden="true"
                          className="absolute -bottom-2 -right-2 z-20 w-[46px] h-[46px] rounded-full bg-[#00B1F0] border-[3px] border-white text-white flex flex-col items-center justify-center shadow-md shadow-sky-950/15 select-none"
                        >
                          <span className="text-[8px] font-bold uppercase tracking-wider leading-none opacity-95">
                            STEP
                          </span>
                          <span className="text-sm font-black leading-tight tabular-nums">
                            {item.stepNumber}
                          </span>
                        </span>
                      </div>
                    </div>

                    {/* Step Title & Description */}
                    <h3 className="text-lg sm:text-xl font-extrabold text-[#00B1F0] font-heading mb-2">
                      <span className="sr-only">Step {item.stepNumber}: </span>
                      {item.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-[#071B35]/85 leading-relaxed max-w-[235px] mx-auto">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Need More Information? Light-Blue Contact Panel */}
      <section className="py-12 sm:py-16 bg-[#F4F8FD] border-t border-slate-200/70">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-[#EAF3FD] rounded-2xl border border-[#CBE4FA] shadow-sm p-7 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
            <div className="flex flex-col md:flex-row items-center gap-5">
              <div className="w-16 h-16 rounded-2xl bg-[#00B1F0] text-white flex items-center justify-center shrink-0 shadow-xs">
                <Headset className="w-8 h-8 stroke-[2]" aria-hidden="true" />
              </div>

              <div>
                <h2 className="text-xl sm:text-2xl font-black text-[#071B35] font-heading tracking-tight">
                  Need More Information?
                </h2>
                <p className="mt-1.5 text-sm sm:text-[15px] text-[#071B35]/80 leading-relaxed max-w-xl">
                  Our friendly team is ready to help you understand the Welfare Fund and answer any
                  questions you may have.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate?.('/contact')}
              className="rounded-full bg-[#00B1F0] hover:bg-[#009bd3] active:bg-[#0089bf] text-white font-bold text-sm sm:text-[15px] px-7 py-3 shadow-xs transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Contact Us
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default WelfareFundPage;
