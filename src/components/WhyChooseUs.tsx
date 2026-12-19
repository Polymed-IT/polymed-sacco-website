import React from 'react';
import { motion } from 'framer-motion';
import { CalendarCheck, Users } from 'lucide-react';

const MwkIcon: React.FC<{ className?: string }> = () => (
  <span
    className="font-heading font-black text-[13px] sm:text-sm xl:text-[15px] tracking-tight text-white leading-none select-none"
    aria-hidden="true"
  >
    MWK
  </span>
);

interface FeatureItem {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
}

const features: FeatureItem[] = [
  {
    title: 'Trusted Since 1996',
    icon: CalendarCheck,
  },
  {
    title: 'Affordable Loan Products',
    icon: MwkIcon,
  },
  {
    title: 'Member-Focused',
    icon: Users,
  },
];

export const WhyChooseUs: React.FC = () => {
  return (
    <section className="py-8 sm:py-10 bg-[#FFFFFF] border-b border-[#DCE5EC]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-7 text-center">
        
        {/* Section Heading & Subtitle */}
        <div className="space-y-1.5 max-w-2xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-black text-[#071B35] font-heading tracking-tight">
            Why Choose Polymed SACCO?
          </h2>
          <div className="w-12 sm:w-14 h-1 bg-[#00AEEF] rounded-full mx-auto my-2" />
          <p className="text-[#475569] text-xs sm:text-sm md:text-base font-medium">
            Your trusted financial partner for a brighter tomorrow.
          </p>
        </div>

        {/* Three Compact Circular Cards Grid - Centered horizontally with equal spacing */}
        <div className="max-w-md sm:max-w-[630px] lg:max-w-[660px] xl:max-w-[690px] mx-auto grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5 lg:gap-6 items-center justify-center">
          {features.map((feature, index) => {
            const IconComponent = feature.icon;

            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: index * 0.08 }}
                className="group relative w-full aspect-square max-w-[170px] sm:max-w-[185px] lg:max-w-[180px] xl:max-w-[190px] mx-auto bg-white rounded-full border-2 border-[#00AEEF] shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 overflow-hidden flex items-center justify-center"
              >
                {/* Bottom-left solid sky-blue curved accent following the circular edge */}
                <svg
                  viewBox="0 0 200 200"
                  className="absolute inset-0 w-full h-full pointer-events-none z-0"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M 12 135 A 98 98 0 0 0 168 170 C 130 180 55 178 12 135 Z"
                    fill="#00AEEF"
                  />
                </svg>

                {/* Centered Content Container */}
                <div className="relative z-10 flex flex-col items-center justify-center text-center h-full w-full px-3 sm:px-4 py-2 sm:py-3">
                  {/* Sky-blue rounded-square container with white icon */}
                  <div className="w-11 h-11 sm:w-12 sm:h-12 xl:w-13 xl:h-13 rounded-[13px] sm:rounded-[15px] bg-[#00AEEF] flex items-center justify-center mx-auto mb-1.5 sm:mb-2 shadow-xs shrink-0">
                    <IconComponent className="w-6 h-6 sm:w-6.5 sm:h-6.5 text-white stroke-[2.2]" />
                  </div>

                  {/* Bold dark-navy heading */}
                  <h3 className="text-xs sm:text-[14px] xl:text-[15px] font-black text-[#071B35] font-heading tracking-tight text-center leading-snug max-w-[125px] sm:max-w-[145px] mx-auto">
                    {feature.title}
                  </h3>

                  {/* Short sky-blue horizontal underline directly below heading */}
                  <div className="w-7 sm:w-8 h-[2.5px] bg-[#00AEEF] rounded-full mx-auto mt-1.5 sm:mt-2 shrink-0" />
                </div>
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
