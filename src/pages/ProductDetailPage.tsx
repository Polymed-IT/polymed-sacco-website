import React, { useState } from 'react';
import { ArrowRight, ChevronUp } from 'lucide-react';
import { StandardInnerPageHeader } from '../components/StandardInnerPageHeader';
import { CoachingIllustration } from '../components/ProductIllustrations';
import {
  FINANCIAL_COACHING_DATA,
  FINANCIAL_COACHING_HEADER,
} from '../data/polymedProductsData';

export interface ProductDetailPageProps {
  onNavigate?: (path: string) => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({ onNavigate }) => {
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});

  const toggleCard = (id: string) => {
    setExpandedCards((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <div className="w-full min-h-screen bg-[#F4F8FD] text-[#071B35] font-sans antialiased">
      {/* Standard Plain Light-Blue Header */}
      <StandardInnerPageHeader
        breadcrumbLabel={FINANCIAL_COACHING_HEADER.breadcrumbLabel}
        titlePrefix={FINANCIAL_COACHING_HEADER.titlePrefix}
        titleHighlight={FINANCIAL_COACHING_HEADER.titleHighlight}
        description={FINANCIAL_COACHING_HEADER.description}
        onNavigate={onNavigate}
      />

      {/* 2-Column Financial Coaching Cards */}
      <section className="py-10 sm:py-14">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-7 items-stretch">
            {FINANCIAL_COACHING_DATA.map((item) => {
              const isExpanded = Boolean(expandedCards[item.id]);

              return (
                <article
                  key={item.id}
                  className={`bg-white rounded-2xl p-6 sm:p-7 flex flex-col justify-between text-center transition-all duration-200 ${
                    isExpanded
                      ? 'border-2 border-[#00AEEF] shadow-md'
                      : 'border border-slate-200/80 shadow-sm hover:shadow-md'
                  }`}
                >
                  <div className="flex flex-col items-center flex-1">
                    {/* Centred Illustration */}
                    <div className="flex justify-center items-center h-20 mb-2">
                      <CoachingIllustration kind={item.illustration} className="w-24 h-20" />
                    </div>

                    {/* Centred Sky-Blue Heading */}
                    <h2 className="text-xl sm:text-[22px] font-black text-[#00AEEF] font-heading tracking-tight mb-3">
                      {item.title}
                    </h2>

                    {/* Short Description or Single Expanded Paragraph (No bullets) */}
                    {isExpanded ? (
                      <div className="w-full rounded-xl bg-[#EAF3FD] px-4 py-3.5 text-left text-xs sm:text-[13.5px] text-[#071B35] leading-relaxed">
                        {item.detailedParagraph}
                      </div>
                    ) : (
                      <p className="text-xs sm:text-[14px] text-[#071B35]/85 leading-relaxed max-w-sm mx-auto">
                        {item.description}
                      </p>
                    )}
                  </div>

                  {/* Pill Action Button: Learn More -> / Show Less ▲ */}
                  <div className="pt-5 mt-2 flex justify-center">
                    <button
                      type="button"
                      onClick={() => toggleCard(item.id)}
                      aria-expanded={isExpanded}
                      className="min-w-[190px] rounded-full bg-[#00AEEF] hover:bg-[#0098d3] active:bg-[#0089bf] text-white font-bold text-sm py-2.5 px-6 inline-flex items-center justify-center gap-2 transition-colors duration-200 cursor-pointer"
                    >
                      <span>{isExpanded ? 'Show Less' : 'Learn More'}</span>
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4 stroke-[2.5]" />
                      ) : (
                        <ArrowRight className="w-4 h-4 stroke-[2.4]" />
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};

export default ProductDetailPage;
