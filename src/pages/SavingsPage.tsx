import React, { useState } from 'react';
import { Layers, User, Users } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { StandardInnerPageHeader } from '../components/StandardInnerPageHeader';
import {
  ACCOUNT_TYPE_SECTIONS,
  ACCOUNT_TYPES_HEADER,
  InfoBarItem,
} from '../data/polymedProductsData';

export interface SavingsPageProps {
  onNavigate?: (path: string) => void;
}

const CategoryTabIcon: React.FC<{ sectionId: string }> = ({ sectionId }) => {
  const iconClass = 'w-5 h-5 shrink-0 stroke-[2]';

  switch (sectionId) {
    case 'personal-savings':
      return <User className={iconClass} aria-hidden="true" />;
    case 'group-business':
      return <Users className={iconClass} aria-hidden="true" />;
    case 'specialised':
      return <Layers className={iconClass} aria-hidden="true" />;
    default:
      return <User className={iconClass} aria-hidden="true" />;
  }
};

export const SavingsPage: React.FC<SavingsPageProps> = ({ onNavigate }) => {
  const [activeTabId, setActiveTabId] = useState<string>(ACCOUNT_TYPE_SECTIONS[0].id);
  const [expandedCardId, setExpandedCardId] = useState<string | null>(null);
  const shouldReduceMotion = useReducedMotion();

  const activeSection =
    ACCOUNT_TYPE_SECTIONS.find((section) => section.id === activeTabId) ??
    ACCOUNT_TYPE_SECTIONS[0];

  const handleSelectTab = (tabId: string) => {
    setActiveTabId(tabId);
    setExpandedCardId(null);
  };

  const toggleCard = (id: string) => {
    setExpandedCardId((prev) => (prev === id ? null : id));
  };

  const renderInfoBars = (bars: InfoBarItem[]) => (
    <div className="space-y-2 w-full">
      {bars.map((bar) => (
        <div
          key={bar.label}
          className="w-full rounded-lg bg-[#E8F3FD] px-3.5 py-2 flex items-start justify-between gap-2.5 text-xs sm:text-[13px]"
        >
          <span className="font-bold text-[#071B35] text-left sm:shrink-0 leading-snug">
            {bar.label}
          </span>
          <span className="font-semibold text-[#071B35] text-right tabular-nums leading-snug">
            {bar.value}
          </span>
        </div>
      ))}
    </div>
  );

  return (
    <div className="w-full min-h-screen bg-[#F4F8FD] text-[#071B35] font-sans antialiased">
      {/* Standard Plain Light-Blue Header */}
      <StandardInnerPageHeader
        breadcrumbLabel={ACCOUNT_TYPES_HEADER.breadcrumbLabel}
        titlePrefix={ACCOUNT_TYPES_HEADER.titlePrefix}
        titleHighlight={ACCOUNT_TYPES_HEADER.titleHighlight}
        description={ACCOUNT_TYPES_HEADER.description}
        onNavigate={onNavigate}
      />

      {/* Tabbed Account Types Section */}
      <section className="py-10 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-7">
          {/* Full-Width White Rounded Pill Tab Bar Matching Reference Image 2 */}
          <div
            role="tablist"
            aria-label="Account Categories"
            className="w-full bg-white rounded-2xl md:rounded-full border border-slate-200/80 shadow-sm p-1.5 grid grid-cols-1 md:grid-cols-3 gap-1.5 md:gap-0 items-center"
          >
            {ACCOUNT_TYPE_SECTIONS.map((section, index) => {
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
                    className={`w-full rounded-xl md:rounded-full px-5 py-3 text-sm sm:text-[15px] font-bold transition-colors duration-200 cursor-pointer flex items-center justify-center gap-2.5 text-center whitespace-nowrap ${
                      isSelected
                        ? 'bg-[#00B1F0] text-white shadow-xs'
                        : 'bg-transparent text-[#071B35] hover:bg-[#F4F8FD]'
                    }`}
                  >
                    <CategoryTabIcon sectionId={section.id} />
                    <span>{section.tabLabel}</span>
                  </button>
                </div>
              );
            })}
          </div>

          {/* ONE Large White Rounded Panel Containing Heading, Underline, Light-Blue Description Box & Cards */}
          <div
            role="tabpanel"
            aria-label={activeSection.title}
            className="w-full bg-white rounded-[28px] border border-slate-200/80 shadow-sm p-5 sm:p-8 lg:p-9"
          >
            {/* Centred Category Heading & Sky-Blue Underline */}
            <div className="text-center">
              <h2 className="text-2xl sm:text-[28px] font-black text-[#071B35] font-heading tracking-tight text-center">
                {activeSection.title}
              </h2>
              <div className="w-24 sm:w-28 h-[4px] bg-[#00B1F0] mx-auto rounded-full mt-2.5 mb-5 sm:mb-6" />
            </div>

            {/* ONE Continuous Light-Blue Rounded Description Box */}
            <div className="w-full rounded-2xl bg-[#E5F3FC] px-6 sm:px-10 py-5 sm:py-6 flex items-center justify-center text-center">
              <p className="max-w-3xl mx-auto text-sm sm:text-[15.5px] font-medium text-[#071B35] leading-relaxed text-center">
                {activeSection.description}
              </p>
            </div>

            {/* Account Cards Directly Below the Description Box */}
            <div className="mt-6 sm:mt-7 flex flex-wrap justify-center items-start gap-5 sm:gap-6">
              {activeSection.accounts.map((account) => {
                const isExpanded = expandedCardId === account.id;

                return (
                  <article
                    key={account.id}
                    className="w-full md:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-3rem)/3)] bg-white rounded-2xl border border-[#D8ECF9] shadow-xs p-6 flex flex-col relative overflow-hidden transition-shadow duration-200 hover:shadow-md"
                  >
                    {account.isPopular && (
                      <span className="absolute top-0 right-0 bg-[#00B1F0] text-white text-xs font-bold px-3.5 py-1 rounded-bl-xl select-none">
                        Popular
                      </span>
                    )}

                    {/* Prominent Centred Numbered Label (01, 02, ...) in Sky Blue */}
                    <div className="mb-3 text-center">
                      <span className="inline-block text-3xl sm:text-[34px] font-black font-heading tracking-tight text-[#00B1F0] tabular-nums leading-none">
                        {account.number}
                      </span>
                    </div>

                    {/* Centred Account Name & Two-Line Description */}
                    <h3 className="text-lg sm:text-[19px] font-black text-[#071B35] font-heading tracking-tight leading-snug text-center">
                      {account.title}
                    </h3>
                    <p className="mt-2 mb-4 text-[13.5px] text-slate-600 leading-[21px] text-center line-clamp-2 md:min-h-[42px]">
                      {account.description}
                    </p>

                    {/* Primary 2 Pale-Blue Information Bars */}
                    {renderInfoBars(account.primaryBars)}

                    {/* Smoothly Expanding Additional Details Inside Card */}
                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          key={`${account.id}-expanded`}
                          initial={
                            shouldReduceMotion ? { opacity: 1 } : { height: 0, opacity: 0 }
                          }
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={
                            shouldReduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }
                          }
                          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="pt-2">{renderInfoBars(account.expandedBars)}</div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Show More / Show Less Button (No Icons) */}
                    <button
                      type="button"
                      onClick={() => toggleCard(account.id)}
                      aria-expanded={isExpanded}
                      className="mt-4 w-full rounded-full bg-[#00B1F0] hover:bg-[#009bd3] active:bg-[#0089bf] text-white font-bold text-sm py-2.5 px-5 flex items-center justify-center transition-colors duration-200 cursor-pointer"
                    >
                      {isExpanded ? 'Show Less' : 'Show More'}
                    </button>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default SavingsPage;
