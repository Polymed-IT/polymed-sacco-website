import React, { useState } from 'react';
import { Briefcase, Clock, Info, Landmark } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { StandardInnerPageHeader } from '../components/StandardInnerPageHeader';
import {
  InfoBarItem,
  LOAN_CATEGORY_SECTIONS,
  LOAN_DOCUMENTED_FEES_SUMMARY,
  LOAN_PRODUCTS_HEADER,
} from '../data/polymedProductsData';

export interface LoanProductsPageProps {
  onNavigate?: (path: string) => void;
}

const LoanTabIcon: React.FC<{ sectionId: string }> = ({ sectionId }) => {
  const iconClass = 'w-5 h-5 shrink-0 stroke-[2]';

  switch (sectionId) {
    case 'short-term-loans':
      return <Clock className={iconClass} aria-hidden="true" />;
    case 'long-term-loans':
      return <Landmark className={iconClass} aria-hidden="true" />;
    case 'business-agricultural-loans':
      return <Briefcase className={iconClass} aria-hidden="true" />;
    default:
      return <Clock className={iconClass} aria-hidden="true" />;
  }
};

export const LoanProductsPage: React.FC<LoanProductsPageProps> = ({ onNavigate }) => {
  const [activeTabId, setActiveTabId] = useState<string>(LOAN_CATEGORY_SECTIONS[0].id);
  const [expandedCardId, setExpandedCardId] = useState<string | null>(null);
  const shouldReduceMotion = useReducedMotion();

  const activeSection =
    LOAN_CATEGORY_SECTIONS.find((section) => section.id === activeTabId) ??
    LOAN_CATEGORY_SECTIONS[0];

  const handleSelectTab = (tabId: string) => {
    setActiveTabId(tabId);
    setExpandedCardId(null);
  };

  const toggleCardDetails = (id: string) => {
    setExpandedCardId((prev) => (prev === id ? null : id));
  };

  const renderInfoBars = (bars: InfoBarItem[]) => (
    <div className="space-y-2 w-full">
      {bars.map((bar) => (
        <div
          key={bar.label}
          className="w-full rounded-lg bg-[#E8F3FD] px-3 py-2 flex items-start justify-between gap-2 text-xs"
        >
          <span className="font-bold text-[#071B35] text-left sm:shrink-0 leading-snug">
            {bar.label}
          </span>
          <span className="font-semibold text-[#071B35] text-right tabular-nums leading-snug whitespace-pre-line">
            {bar.value}
          </span>
        </div>
      ))}
    </div>
  );

  const renderExpandedBars = (bars: InfoBarItem[]) => (
    <div className="space-y-2 w-full pt-2">
      {bars.map((bar) => (
        <div
          key={bar.label}
          className="w-full rounded-lg bg-[#E8F3FD] px-3 py-2 text-xs text-left leading-snug"
        >
          <div className="font-bold text-[#071B35]">{bar.label}</div>
          <div className="mt-0.5 font-semibold text-[#071B35] tabular-nums whitespace-pre-line">
            {bar.value}
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="w-full min-h-screen bg-[#F4F8FD] text-[#071B35] font-sans antialiased">
      {/* Standard Plain Light-Blue Header */}
      <StandardInnerPageHeader
        breadcrumbLabel={LOAN_PRODUCTS_HEADER.breadcrumbLabel}
        titlePrefix={LOAN_PRODUCTS_HEADER.titlePrefix}
        titleHighlight={LOAN_PRODUCTS_HEADER.titleHighlight}
        description={LOAN_PRODUCTS_HEADER.description}
        onNavigate={onNavigate}
      />

      {/* Tabbed Loan Products Section */}
      <section className="py-10 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-7">
          {/* Full-Width White Rounded Pill Tab Bar Matching Account Types */}
          <div
            role="tablist"
            aria-label="Loan Categories"
            className="w-full bg-white rounded-2xl md:rounded-full border border-slate-200/80 shadow-sm p-1.5 grid grid-cols-1 md:grid-cols-3 gap-1.5 md:gap-0 items-center"
          >
            {LOAN_CATEGORY_SECTIONS.map((section, index) => {
              const isSelected = section.id === activeTabId;

              return (
                <div key={section.id} className="relative flex items-center md:px-1.5">
                  {index > 0 && (
                    <span
                      aria-hidden="true"
                      className="hidden md:block absolute left-0 top-1/2 -translate-y-1/2 h-6 w-px bg-slate-200"
                    />
                  )}
                  <button
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => handleSelectTab(section.id)}
                    className={`w-full rounded-xl md:rounded-full px-4 py-3 text-xs sm:text-sm lg:text-[15px] font-bold transition-colors duration-200 cursor-pointer flex items-center justify-center gap-2.5 text-center whitespace-nowrap ${
                      isSelected
                        ? 'bg-[#00B1F0] text-white shadow-xs'
                        : 'bg-transparent text-[#071B35] hover:bg-[#F4F8FD]'
                    }`}
                  >
                    <LoanTabIcon sectionId={section.id} />
                    <span>{section.tabLabel}</span>
                  </button>
                </div>
              );
            })}
          </div>

          {/* Smooth Tab-Switching Animated White Container */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSection.id}
              role="tabpanel"
              aria-label={activeSection.title}
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="w-full bg-white rounded-[28px] border border-slate-200/80 shadow-sm p-5 sm:p-8 lg:p-9"
            >
              {/* Centred Category Heading & Cyan Underline */}
              <div className="text-center">
                <h2 className="text-2xl sm:text-[28px] font-black text-[#071B35] font-heading tracking-tight text-center">
                  {activeSection.title}
                </h2>
                <div className="w-24 sm:w-28 h-[4px] bg-[#00B1F0] mx-auto rounded-full mt-2.5 mb-5 sm:mb-6" />
              </div>

              {/* ONE Continuous Light-Blue Rounded Description Box */}
              <div className="w-full rounded-2xl bg-[#E5F3FC] px-6 sm:px-10 py-5 sm:py-6 flex items-center justify-center text-center">
                <p className="max-w-3xl mx-auto text-sm sm:text-[15.5px] font-medium text-[#071B35] leading-relaxed text-center">
                  {activeSection.subtitle}
                </p>
              </div>

              {/* Responsive 3-Column Loan Cards Directly Below the Description Box */}
              <div
                className={`mt-6 sm:mt-7 flex flex-wrap justify-center gap-5 sm:gap-6 ${
                  expandedCardId ? 'items-start' : 'items-stretch'
                }`}
              >
                {activeSection.loans.map((loan) => {
                  const hasExpandedDetails =
                    Array.isArray(loan.expandedBars) && loan.expandedBars.length > 0;
                  const isExpanded = expandedCardId === loan.id;

                  return (
                    <article
                      key={loan.id}
                      className="w-full md:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-3rem)/3)] bg-white rounded-2xl border border-[#D8ECF9] shadow-xs p-6 flex flex-col relative overflow-hidden transition-shadow duration-200 hover:shadow-md"
                    >
                      {loan.isPopular && (
                        <span className="absolute top-0 right-0 bg-[#00B1F0] text-white text-xs font-bold px-3.5 py-1 rounded-bl-xl select-none">
                          Popular
                        </span>
                      )}

                      {/* Prominent Centred Numbered Label (01..12) in Sky Blue */}
                      <div className="mb-3 text-center">
                        <span className="inline-block text-3xl sm:text-[34px] font-black font-heading tracking-tight text-[#00B1F0] tabular-nums leading-none">
                          {loan.number}
                        </span>
                      </div>

                      {/* Centred Loan Name & Description */}
                      <h3 className="text-lg sm:text-[19px] font-black text-[#071B35] font-heading tracking-tight leading-snug text-center">
                        {loan.title}
                      </h3>
                      <p className="mt-2 mb-5 text-[13.5px] text-slate-600 leading-[21px] text-center">
                        {loan.description}
                      </p>

                      {/* Two Pale-Blue Information Bars + Optional Details + Full-Width Cyan Apply Now Button */}
                      <div className="mt-auto w-full">
                        {renderInfoBars(loan.bars)}

                        {hasExpandedDetails && loan.expandedBars && (
                          <>
                            <AnimatePresence initial={false}>
                              {isExpanded && (
                                <motion.div
                                  key={`${loan.id}-expanded`}
                                  initial={
                                    shouldReduceMotion
                                      ? { opacity: 1 }
                                      : { height: 0, opacity: 0 }
                                  }
                                  animate={{ height: 'auto', opacity: 1 }}
                                  exit={
                                    shouldReduceMotion
                                      ? { opacity: 0 }
                                      : { height: 0, opacity: 0 }
                                  }
                                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                                  className="overflow-hidden"
                                >
                                  {renderExpandedBars(loan.expandedBars)}
                                </motion.div>
                              )}
                            </AnimatePresence>

                            <button
                              type="button"
                              onClick={() => toggleCardDetails(loan.id)}
                              aria-expanded={isExpanded}
                              className="mt-2 w-full text-center text-xs font-bold text-[#008CFF] hover:text-[#0070cc] transition-colors cursor-pointer"
                            >
                              {isExpanded ? 'Hide Details' : 'View Details'}
                            </button>
                          </>
                        )}

                        {/* Apply Now Button — Intentionally inactive until SACCO application system is connected */}
                        <button
                          type="button"
                          onClick={() => {}}
                          className="mt-4 w-full rounded-full bg-[#00B1F0] hover:bg-[#009bd3] active:bg-[#0089bf] text-white font-bold text-sm py-2.5 px-5 flex items-center justify-center transition-colors duration-200 cursor-pointer"
                        >
                          Apply Now
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Documented SACCO Loan Fees & Eligibility Notice */}
          <div className="bg-[#E3F1FD] border border-[#C6E2FA] rounded-2xl px-5 sm:px-6 py-4 sm:py-5 flex items-start gap-3.5">
            <Info
              className="w-7 h-7 text-[#008CFF] shrink-0 stroke-[1.8] mt-0.5"
              aria-hidden="true"
            />
            <div className="space-y-2 text-left">
              <div>
                <h2 className="text-sm sm:text-base font-extrabold text-[#071B35] font-heading">
                  Standard Loan Fee Schedule &amp; Eligibility
                </h2>
                <p className="mt-1 text-xs sm:text-[13.5px] text-[#071B35] font-medium leading-relaxed">
                  {LOAN_DOCUMENTED_FEES_SUMMARY.eligibilityNotice}
                </p>
              </div>

              <ul className="space-y-1 text-xs sm:text-[13.5px] text-[#071B35] font-medium pt-0.5">
                <li className="flex items-center gap-2">
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-[#008CFF] shrink-0"
                    aria-hidden="true"
                  />
                  <span>
                    Loan Processing Fee:{' '}
                    <strong className="font-bold tabular-nums">
                      {LOAN_DOCUMENTED_FEES_SUMMARY.processingFee}
                    </strong>
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-[#008CFF] shrink-0"
                    aria-hidden="true"
                  />
                  <span>
                    Loan Recovery Fee:{' '}
                    <strong className="font-bold tabular-nums">
                      {LOAN_DOCUMENTED_FEES_SUMMARY.recoveryFee}
                    </strong>
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-[#008CFF] shrink-0"
                    aria-hidden="true"
                  />
                  <span>
                    Shares Recovery Fee:{' '}
                    <strong className="font-bold tabular-nums">
                      {LOAN_DOCUMENTED_FEES_SUMMARY.sharesRecoveryFee}
                    </strong>
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LoanProductsPage;
