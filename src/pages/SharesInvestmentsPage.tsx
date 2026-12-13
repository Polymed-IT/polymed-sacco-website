import React, { useState } from 'react';
import { StandardInnerPageHeader } from '../components/StandardInnerPageHeader';
import {
  SHARES_INVESTMENT_DATA,
  SHARES_INVESTMENT_HEADER,
  SHARES_SECTION_INTRO,
} from '../data/polymedProductsData';

export interface SharesInvestmentsPageProps {
  onNavigate?: (path: string) => void;
}

export const SharesInvestmentsPage: React.FC<SharesInvestmentsPageProps> = ({ onNavigate }) => {
  const [activeTabId, setActiveTabId] = useState<string>(SHARES_INVESTMENT_DATA[0].id);
  const activeOption =
    SHARES_INVESTMENT_DATA.find((item) => item.id === activeTabId) ?? SHARES_INVESTMENT_DATA[0];

  return (
    <div className="w-full min-h-screen bg-[#F4F8FD] text-[#071B35] font-sans antialiased">
      {/* Standard Plain Light-Blue Header */}
      <StandardInnerPageHeader
        breadcrumbLabel={SHARES_INVESTMENT_HEADER.breadcrumbLabel}
        titlePrefix={SHARES_INVESTMENT_HEADER.titlePrefix}
        titleHighlight={SHARES_INVESTMENT_HEADER.titleHighlight}
        description={SHARES_INVESTMENT_HEADER.description}
        onNavigate={onNavigate}
      />

      {/* Investment & Share Options Content Section */}
      <section className="py-12 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Centred Section Heading & Subtitle */}
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-black text-[#071B35] font-heading tracking-tight">
              {SHARES_SECTION_INTRO.title}
            </h2>
            <div className="w-14 h-[3.5px] bg-[#00B1F0] mx-auto rounded-full mt-2.5 mb-3.5" />
            <p className="text-sm sm:text-[15.5px] text-slate-600 leading-relaxed text-center">
              {SHARES_SECTION_INTRO.subtitle}
            </p>
          </div>

          {/* Four Interactive Tabs */}
          <div
            role="tablist"
            aria-label="Investment and Share Options"
            className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden grid grid-cols-1 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-slate-200"
          >
            {SHARES_INVESTMENT_DATA.map((item) => {
              const isSelected = item.id === activeTabId;

              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveTabId(item.id)}
                  className={`w-full px-4 py-3.5 text-xs sm:text-sm font-bold transition-colors duration-200 cursor-pointer flex items-center justify-center text-center whitespace-nowrap ${
                    isSelected
                      ? 'bg-[#00B1F0] text-white'
                      : 'bg-white text-[#071B35] hover:bg-[#F4F8FD]'
                  }`}
                >
                  {item.tabLabel}
                </button>
              );
            })}
          </div>

          {/* White Outer Container Holding Centred Heading & One Continuous Pale-Blue Panel */}
          <div
            role="tabpanel"
            aria-label={activeOption.title}
            className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-10 flex flex-col items-center text-center"
          >
            <h3 className="text-xl sm:text-2xl font-black text-[#071B35] font-heading tracking-tight text-center">
              {activeOption.title}
            </h3>
            <div className="w-12 h-[3px] bg-[#00B1F0] mx-auto rounded-full mt-2.5 mb-6" />

            {/* Continuous Pale-Blue (#E5F3FC) Rounded Panel */}
            <div className="w-full min-h-[190px] sm:min-h-[200px] rounded-2xl bg-[#E5F3FC] px-6 sm:px-10 py-8 sm:py-10 flex items-center justify-center text-center">
              <p className="max-w-2xl mx-auto text-sm sm:text-[15.5px] font-medium text-[#071B35] leading-relaxed text-center">
                {activeOption.panelParagraph}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default SharesInvestmentsPage;
