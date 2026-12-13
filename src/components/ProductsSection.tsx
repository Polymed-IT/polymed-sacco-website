import React, { useState, useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { ProductCard } from '../types';

interface ProductsSectionProps {
  onNavigate: (path: string) => void;
}

export const productsData: ProductCard[] = [
  {
    id: 'savings',
    route: '/account-types',
    title: 'Account Types',
    description: 'Secure your future with flexible savings plans crafted to help you grow your wealth and achieve all your goals.',
    icon: 'piggy',
  },
  {
    id: 'loan-products',
    route: '/loan-products',
    title: 'Loan Products',
    description: 'Access affordable credit with quick processing times and flexible repayment options tailored to your needs.',
    icon: 'loan',
  },
  {
    id: 'membership',
    route: '/shares-investments',
    title: 'Shares & Investments',
    description: 'Build wealth through active member ownership while earning competitive annual dividends on your investment.',
    icon: 'shares',
  },
  {
    id: 'education-savings',
    route: '/financial-coaching',
    title: 'Financial Coaching',
    description: "Plan ahead for your family's bright future by saving systematically for school and higher education fees.",
    icon: 'education',
  },
  {
    id: 'funeral-cover',
    route: '/funeral-cover',
    title: 'Welfare Fund',
    description: "Find reliable financial support during unexpected life moments with a dedicated safety net for peace of mind.",
    icon: 'welfare',
  },
  {
    id: 'digital-services',
    route: '/digital-services',
    title: 'Digital Services',
    description: 'Bank conveniently anytime and anywhere. Easily monitor and manage your money securely from your phone.',
    icon: 'digital',
  },
];

// 1. Savings Accounts: White outline piggy bank with coin entering slot
const SavingsPiggyIcon: React.FC<{ className?: string }> = ({ className = "w-10 h-10" }) => (
  <svg
    viewBox="0 0 48 48"
    fill="none"
    stroke="white"
    strokeWidth="3.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-label="Savings Piggy Bank"
  >
    {/* Coin entering top */}
    <ellipse cx="24" cy="9" rx="5.5" ry="3.5" />
    <path d="M24 5.5v7" />
    {/* Piggy body */}
    <path d="M16 16c-6 2-9 7.5-8 13.5.5 3 2.5 5.5 5 6.5v4h4v-3h7v3h4v-4c2-.8 3.8-2.2 4.8-4.2L36 31c.8 0 1.5-.7 1.5-1.5s-.7-1.5-1.5-1.5h-.5c-.2-2.5-1.2-5-3-7-2.5-2.8-6.2-4.5-10.5-4.5-2 0-4 .5-6 1.5z" />
    {/* Ear */}
    <path d="M29 16.5l3-4.5c.5-.8 1.5-1 2.3-.5.8.5 1 1.5.5 2.3L32 18" />
    {/* Eye */}
    <circle cx="28.5" cy="24" r="1.5" fill="white" />
    {/* Tail */}
    <path d="M7 26.5c-1.5-.8-2.5-.2-2.8.5-.4 1 .2 2 1.3 2.2" />
  </svg>
);

// 2. Loan Products: Clean white outline document with currency symbol and approval checkmark
const LoanApprovedDocumentIcon: React.FC<{ className?: string }> = ({ className = "w-10 h-10" }) => (
  <svg
    viewBox="0 0 48 48"
    fill="none"
    stroke="white"
    strokeWidth="3.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-label="Approved Loan Document"
  >
    {/* Main Document outline */}
    <path d="M12 7h15l10 10v22c0 1.6-1.4 3-3 3H12c-1.6 0-3-1.4-3-3V10c0-1.6 1.4-3 3-3z" />
    <path d="M27 7v10h10" />

    {/* Currency symbol (MK) in circle badge */}
    <circle cx="21" cy="22" r="5" strokeWidth="2.8" />
    <text
      x="21"
      y="23.6"
      textAnchor="middle"
      fill="white"
      stroke="none"
      fontSize="4.8"
      fontWeight="900"
      fontFamily="system-ui, -apple-system, sans-serif"
    >
      MK
    </text>

    {/* Document lines */}
    <path d="M15 32h10" strokeWidth="2.8" />
    <path d="M15 36h6" strokeWidth="2.8" />

    {/* Approval checkmark badge on lower right */}
    <circle cx="33" cy="33" r="6.5" fill="#00AEEF" stroke="white" strokeWidth="2.8" />
    <path d="M30 33l2 2 4.5-4.5" stroke="white" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// 3. Shares & Investments: White outline 3 ascending bars with upward trend arrow
const SharesBarsArrowIcon: React.FC<{ className?: string }> = ({ className = "w-10 h-10" }) => (
  <svg
    viewBox="0 0 48 48"
    fill="none"
    stroke="white"
    strokeWidth="3.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-label="Shares and Investments Rising Chart"
  >
    {/* 3 Ascending Vertical Pill Bars */}
    <rect x="11" y="27" width="6.5" height="13" rx="3.2" />
    <rect x="21" y="21" width="6.5" height="19" rx="3.2" />
    <rect x="31" y="15" width="6.5" height="25" rx="3.2" />
    {/* Upward diagonal trend arrow */}
    <path d="M12 21l9-7 7 4 10-10" />
    <path d="M30 8h8v8" />
  </svg>
);

// 4. Education Savings: White outline graduation cap
const EducationCapIcon: React.FC<{ className?: string }> = ({ className = "w-10 h-10" }) => (
  <svg
    viewBox="0 0 48 48"
    fill="none"
    stroke="white"
    strokeWidth="3.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-label="Education Graduation Cap"
  >
    {/* Cap base / skullcap */}
    <path d="M14 24v8c0 4.5 4.5 8 10 8s10-3.5 10-8v-8" />
    {/* Diamond top */}
    <path d="M24 10L6 19l18 9 18-9-18-9z" />
    {/* Tassel cord hanging to right */}
    <path d="M42 19v12" />
    {/* Tassel bobble */}
    <circle cx="42" cy="33" r="1.5" fill="white" />
  </svg>
);

// 5. Welfare Fund: ONLY a white outline heart (no hands, no people, no additional symbols)
const WelfareHeartIcon: React.FC<{ className?: string }> = ({ className = "w-10 h-10" }) => (
  <svg
    viewBox="0 0 48 48"
    fill="none"
    stroke="white"
    strokeWidth="3.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-label="Welfare Fund Heart"
  >
    <path d="M24 38.5 C13 30 7 24 7 16.5 C7 11 11.5 7 17 7 C20.5 7 23 8.8 24 10.5 C25 8.8 27.5 7 31 7 C36.5 7 41 11 41 16.5 C41 24 35 30 24 38.5 Z" />
  </svg>
);

// 6. Digital Services: White outline smartphone
const DigitalSmartphoneIcon: React.FC<{ className?: string }> = ({ className = "w-10 h-10" }) => (
  <svg
    viewBox="0 0 48 48"
    fill="none"
    stroke="white"
    strokeWidth="3.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-label="Digital Services Smartphone"
  >
    {/* Smartphone Body */}
    <rect x="14" y="8" width="20" height="32" rx="5" />
    {/* Home circle button */}
    <circle cx="24" cy="34" r="1.8" fill="white" />
  </svg>
);

const ANIMATION_SEQUENCE: Array<{ cardIndex: number; direction: 'forward' | 'reverse' }> = [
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

const INITIAL_DELAY_MS = 450;
const ACTIVE_HOLD_MS = 950;
const RETURN_PAUSE_MS = 400;

export const ProductsSection: React.FC<ProductsSectionProps> = ({ onNavigate }) => {
  const shouldReduceMotion = useReducedMotion();
  const [activeCardIndex, setActiveCardIndex] = useState<number | null>(null);
  const [iconRotations, setIconRotations] = useState<number[]>(() =>
    Array(productsData.length).fill(0)
  );

  useEffect(() => {
    if (shouldReduceMotion) {
      setActiveCardIndex(null);
      setIconRotations(Array(productsData.length).fill(0));
      return;
    }

    let stepIndex = 0;
    let phaseTimerId: number | undefined;
    let isCancelled = false;

    const runStep = () => {
      if (isCancelled) return;
      const { cardIndex, direction } = ANIMATION_SEQUENCE[stepIndex];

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
          stepIndex = (stepIndex + 1) % ANIMATION_SEQUENCE.length;
          runStep();
        }, RETURN_PAUSE_MS);
      }, ACTIVE_HOLD_MS);
    };

    const startTimerId = window.setTimeout(runStep, INITIAL_DELAY_MS);

    return () => {
      isCancelled = true;
      window.clearTimeout(startTimerId);
      if (phaseTimerId !== undefined) {
        window.clearTimeout(phaseTimerId);
      }
    };
  }, [shouldReduceMotion]);

  const handleCardClick = (route: string, e: React.MouseEvent) => {
    e.preventDefault();
    onNavigate(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section className="py-12 sm:py-16 bg-[#EEF2F5] border-b border-[#DCE5EC] relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-xl mx-auto mb-8 sm:mb-10">
          <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-black text-[#071B35] font-heading tracking-tight">
            Our Products & Services
          </h2>
          {/* Sky-Blue Underline Bar */}
          <div className="w-12 h-[3.5px] bg-[#00AEEF] mx-auto rounded-full mt-2.5" />
        </div>

        {/* 6 Products Grid: 3 columns, 2 rows on desktop */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-7 lg:gap-8">
          {productsData.map((product, index) => {
            const isActive = !shouldReduceMotion && activeCardIndex === index;
            const iconRotateDeg = shouldReduceMotion ? 0 : (iconRotations[index] ?? 0);

            const renderCardIcon = () => {
              switch (product.id) {
                case 'savings':
                  return <SavingsPiggyIcon />;
                case 'loan-products':
                  return <LoanApprovedDocumentIcon />;
                case 'membership':
                  return <SharesBarsArrowIcon />;
                case 'education-savings':
                  return <EducationCapIcon />;
                case 'funeral-cover':
                  return <WelfareHeartIcon />;
                case 'digital-services':
                  return <DigitalSmartphoneIcon />;
                default:
                  return <SavingsPiggyIcon />;
              }
            };

            return (
              <motion.div
                key={product.id}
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
                className={`group bg-white rounded-3xl p-6 sm:p-8 border ${
                  isActive ? 'border-[#00AEEF]/45' : 'border-slate-200/80'
                } transition-colors duration-300 flex flex-col justify-between text-center items-center cursor-pointer relative overflow-hidden h-full w-full`}
                onClick={(e) => handleCardClick(product.route, e)}
              >
                {/* Card Content Container */}
                <div className="flex flex-col items-center w-full z-10 pt-2 sm:pt-3">
                  {/* Solid sky-blue rounded-square container with white outline icon */}
                  <div
                    className={`w-20 h-20 rounded-[22px] bg-[#00AEEF] flex items-center justify-center mx-auto shadow-xs transition-transform duration-300 ${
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
                      {renderCardIcon()}
                    </motion.div>
                  </div>

                  {/* Title */}
                  <h3 className="text-xl sm:text-[22px] font-black text-[#071B35] font-heading tracking-tight text-center mt-6 leading-tight">
                    {product.title}
                  </h3>

                  {/* Description */}
                  <p className="text-[#475569] text-sm leading-relaxed font-normal text-center max-w-[290px] mx-auto mt-3 min-h-[4rem]">
                    {product.description}
                  </p>
                </div>

                {/* Sky-Blue Learn More Button */}
                <div className="w-full mt-6 z-10">
                  <button
                    type="button"
                    className="w-full h-11 sm:h-12 px-6 rounded-xl sm:rounded-2xl bg-[#00AEEF] hover:bg-[#0098d3] active:bg-[#008ec6] text-white font-bold text-sm sm:text-[15.5px] shadow-xs hover:shadow transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Learn More</span>
                    <ArrowRight className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-white transform transition-transform duration-300 group-hover:translate-x-1" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
