import React from 'react';
import { ChevronRight } from 'lucide-react';

export interface StandardInnerPageHeaderProps {
  breadcrumbLabel: string;
  titlePrefix: string;
  titleHighlight: string;
  description: string;
  onNavigate?: (path: string) => void;
}

export const StandardInnerPageHeader: React.FC<StandardInnerPageHeaderProps> = ({
  breadcrumbLabel,
  titlePrefix,
  titleHighlight,
  description,
  onNavigate,
}) => {
  return (
    <section className="w-full bg-[#EAF3FD] border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 lg:py-12">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs sm:text-[13px] text-slate-600 font-medium mb-4"
        >
          <button
            type="button"
            onClick={() => onNavigate?.('/')}
            className="hover:text-[#00B1F0] transition-colors cursor-pointer"
          >
            Home
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className="text-[#00B1F0] font-semibold">{breadcrumbLabel}</span>
        </nav>

        {/* Bold Two-Part Left-Aligned Heading */}
        <div className="max-w-2xl space-y-3 text-left">
          <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-black leading-[1.08] font-heading tracking-tight">
            <span className="block text-[#071B35]">{titlePrefix}</span>
            <span className="block text-[#00B1F0]">{titleHighlight}</span>
          </h1>
          <p className="text-xs sm:text-sm md:text-[15px] text-[#071B35]/85 font-medium leading-relaxed">
            {description}
          </p>
        </div>
      </div>
    </section>
  );
};
