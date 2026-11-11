import React from 'react';
import { motion } from 'framer-motion';

interface JoinBannerProps {
  onNavigate?: (path: string) => void;
  onOpenBecomeMember?: () => void;
}

export const JoinBanner: React.FC<JoinBannerProps> = ({
  onNavigate,
  onOpenBecomeMember,
}) => {
  const handleBecomeMember = () => {
    if (onOpenBecomeMember) {
      onOpenBecomeMember();
    } else if (onNavigate) {
      onNavigate('/become-a-member');
    }
  };

  const handleTalkToUs = () => {
    if (onNavigate) {
      onNavigate('/contact');
    }
  };

  return (
    <section className="py-10 sm:py-14 bg-[#E4F3FC] border-b border-[#DCE5EC] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.35 }}
          className="relative px-2 sm:px-4 py-2"
        >
          {/* MOBILE VIEW (< lg): Stacked layout with both characters side-by-side at the top */}
          <div className="flex flex-col items-center gap-5 lg:hidden relative z-10">
            {/* Top row showing both characters pointing inward */}
            <div className="flex items-center justify-center gap-3 sm:gap-6 w-full pt-1">
              {/* Male Character (Left, pointing right) */}
              <div className="flex items-center justify-center shrink-0">
                <img
                  src="/images/polymed_join_character.webp"
                  alt="Polymed SACCO Male Representative"
                  loading="lazy"
                  decoding="async"
                  className="block h-[170px] sm:h-[210px] w-auto max-w-full object-contain select-none"
                  onError={(e) => {
                    const target = e.currentTarget;
                    if (!target.src.includes('polymed_join_character.webp')) {
                      target.src = '/polymed_join_character.webp';
                    }
                  }}
                />
              </div>

              {/* Vertical Divider */}
              <div
                className="w-[1.5px] h-28 sm:h-36 bg-[#00AEEF]/60 rounded-full shrink-0"
                aria-hidden="true"
              />

              {/* Female Character (Right, pointing left) */}
              <div className="flex items-center justify-center shrink-0">
                <img
                  src="/images/polymed_join_support_woman_transparent.webp"
                  alt="Polymed SACCO Female Representative"
                  loading="lazy"
                  decoding="async"
                  className="block h-[170px] sm:h-[210px] w-auto max-w-full object-contain select-none"
                  onError={(e) => {
                    const target = e.currentTarget;
                    if (!target.src.includes('polymed_join_support_woman_transparent.webp')) {
                      target.src = '/polymed_join_support_woman_transparent.webp';
                    }
                  }}
                />
              </div>
            </div>

            {/* Central Content on Mobile */}
            <div className="flex flex-col items-center text-center space-y-3.5 px-2">
              <h2 className="text-2xl sm:text-3xl font-black font-heading tracking-tight leading-[1.2]">
                <span className="block text-[#071B35]">Start Your Financial Journey</span>
                <span className="block text-[#00AEEF] mt-0.5">with Polymed SACCO.</span>
              </h2>

              <p className="text-[#475569] text-xs sm:text-sm leading-relaxed font-normal max-w-md mx-auto">
                Become part of Polymed SACCO and enjoy access to savings, affordable loans, investment opportunities and member-focused financial services. Take the next step towards achieving your financial goals with us.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleBecomeMember}
                  className="inline-flex items-center justify-center px-6 py-2.5 sm:py-3 rounded-lg bg-[#00AEEF] hover:bg-[#0098d3] text-white font-bold text-sm sm:text-base shadow-xs hover:shadow transition-all duration-200 cursor-pointer"
                >
                  Join Now
                </button>
                <button
                  type="button"
                  onClick={handleTalkToUs}
                  className="inline-flex items-center justify-center px-6 py-2.5 sm:py-3 rounded-lg bg-white hover:bg-slate-50 text-[#00AEEF] border-2 border-[#00AEEF] font-bold text-sm sm:text-base shadow-2xs hover:shadow-xs transition-all duration-200 cursor-pointer"
                >
                  Talk to Us
                </button>
              </div>
            </div>
          </div>

          {/* DESKTOP VIEW (lg+): Three-column layout [Male Character] | [Central Content] | [Female Character] */}
          <div className="hidden lg:flex items-center justify-between gap-4 xl:gap-8 relative z-10">
            
            {/* COLUMN 1: Male Character (Far Left, pointing inward/right) */}
            <div className="w-[190px] xl:w-[220px] shrink-0 flex items-center justify-center pr-2">
              <img
                src="/images/polymed_join_character.webp"
                alt="Polymed SACCO Male Representative"
                loading="lazy"
                decoding="async"
                className="block h-[260px] xl:h-[290px] w-auto max-w-full object-contain select-none"
                onError={(e) => {
                  const target = e.currentTarget;
                  if (!target.src.includes('polymed_join_character.webp')) {
                    target.src = '/polymed_join_character.webp';
                  }
                }}
              />
            </div>

            {/* DIVIDER 1: Thin vertical sky-blue divider between Male Character & Central Content */}
            <div
              className="w-[1.5px] bg-[#00AEEF]/60 self-stretch my-3 rounded-full shrink-0"
              aria-hidden="true"
            />

            {/* COLUMN 2: Central Content */}
            <div className="flex-1 flex flex-col justify-center items-center text-center space-y-3.5 px-4 xl:px-6">
              {/* Headline */}
              <h2 className="text-2xl lg:text-[30px] xl:text-[34px] font-black font-heading tracking-tight leading-[1.2]">
                <span className="block text-[#071B35]">Start Your Financial Journey</span>
                <span className="block text-[#00AEEF] whitespace-nowrap mt-0.5">with Polymed SACCO.</span>
              </h2>

              {/* Supporting Paragraph */}
              <p className="text-[#475569] text-xs sm:text-[14px] xl:text-[15px] leading-relaxed font-normal max-w-xl mx-auto">
                Become part of Polymed SACCO and enjoy access to savings, affordable loans, investment opportunities and member-focused financial services. Take the next step towards achieving your financial goals with us.
              </p>

              {/* Action Buttons */}
              <div className="flex items-center justify-center gap-3.5 pt-1">
                {/* Primary Button: Join Now */}
                <button
                  type="button"
                  onClick={handleBecomeMember}
                  className="inline-flex items-center justify-center px-6 sm:px-7 py-2.5 sm:py-3 rounded-lg bg-[#00AEEF] hover:bg-[#0098d3] text-white font-bold text-sm sm:text-base shadow-xs hover:shadow transition-all duration-200 transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
                >
                  Join Now
                </button>

                {/* Secondary Button: Talk to Us */}
                <button
                  type="button"
                  onClick={handleTalkToUs}
                  className="inline-flex items-center justify-center px-6 sm:px-7 py-2.5 sm:py-3 rounded-lg bg-white hover:bg-sky-50 text-[#00AEEF] border-2 border-[#00AEEF] font-bold text-sm sm:text-base shadow-2xs hover:shadow-xs transition-all duration-200 transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
                >
                  Talk to Us
                </button>
              </div>
            </div>

            {/* DIVIDER 2: Thin vertical sky-blue divider between Central Content & Female Character */}
            <div
              className="w-[1.5px] bg-[#00AEEF]/60 self-stretch my-3 rounded-full shrink-0"
              aria-hidden="true"
            />

            {/* COLUMN 3: Female Character (Far Right, pointing inward/left) */}
            <div className="w-[190px] xl:w-[220px] shrink-0 flex items-center justify-center pl-2">
              <img
                src="/images/polymed_join_support_woman_transparent.webp"
                alt="Polymed SACCO Female Representative"
                loading="lazy"
                decoding="async"
                className="block h-[260px] xl:h-[290px] w-auto max-w-full object-contain select-none"
                onError={(e) => {
                  const target = e.currentTarget;
                  if (!target.src.includes('polymed_join_support_woman_transparent.webp')) {
                    target.src = '/polymed_join_support_woman_transparent.webp';
                  }
                }}
              />
            </div>

          </div>
        </motion.div>
      </div>
    </section>
  );
};
