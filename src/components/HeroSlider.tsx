import React from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination, Navigation, EffectFade, Keyboard } from 'swiper/modules';
import { motion } from 'framer-motion';
import {
  UserPlus,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  CreditCard,
  CheckCircle2,
  Smartphone,
  HelpCircle,
} from 'lucide-react';

// Import Swiper styles
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';
import 'swiper/css/effect-fade';

interface HeroSliderProps {
  onNavigate?: (path: string) => void;
  onOpenApplyLoan: () => void;
  onOpenBecomeMember: () => void;
}

interface SlideItem {
  id: number;
  headingPrefix?: string;
  headingHighlight: string;
  supportingParagraphs: string[];
  primaryButtonText?: string;
  primaryButtonAction?: 'becomeMember' | 'exploreLoans' | 'applyLoan' | 'memberPortal' | 'support' | 'exploreAccounts' | 'exploreDigitalServices' | 'exploreFuneralCover';
  hideButtonIcon?: boolean;
  imageSrc: string;
  altText: string;
}

const slidesData: SlideItem[] = [
  // 1. AFFORDABLE LOANS FOR YOUR NEEDS
  {
    id: 1,
    headingPrefix: "AFFORDABLE LOANS",
    headingHighlight: "FOR YOUR NEEDS",
    supportingParagraphs: [
      "Access affordable loan solutions designed to help you meet important personal, family, and financial needs without losing sight of your long-term goals.",
      "Whether you need financial support for an unexpected expense, personal plans, or other important needs, Polymed SACCO is here to help you move forward with confidence.",
    ],
    primaryButtonText: "EXPLORE OUR LOANS",
    primaryButtonAction: 'exploreLoans',
    hideButtonIcon: true,
    imageSrc: '/images/loan-options-slide-1.webp',
    altText: "Polymed SACCO Affordable Loans For Your Needs",
  },
  // 2. QUICK LOAN PROCESSING — 20 MINUTES
  {
    id: 2,
    headingPrefix: "QUICK LOAN PROCESSING",
    headingHighlight: "— 20 MINUTES",
    supportingParagraphs: [
      "Get the financial support you need through a quick and convenient loan application process designed to save you time and make accessing financial solutions easier.",
      "With a streamlined process, you can submit your application and get your request handled efficiently, helping you move forward with your financial plans without unnecessary delays.",
    ],
    primaryButtonText: "APPLY FOR A LOAN",
    primaryButtonAction: 'applyLoan',
    hideButtonIcon: true,
    imageSrc: '/images/quick-loan-processing-slide-2.webp',
    altText: "Polymed SACCO Quick Loan Processing — 20 Minutes",
  },
  // 3. DIGITAL SERVICES
  {
    id: 3,
    headingPrefix: "BANKING MADE EASY,",
    headingHighlight: "WHEREVER YOU ARE",
    supportingParagraphs: [
      "Access Polymed SACCO services through our website, WhatsApp chatbot, USSD *327#, and call centre. Our digital channels make it easier to find information, explore available services, and connect with our team.",
      "Enjoy greater convenience wherever you are by using our digital service channels to access information, learn about SACCO products, get assistance with your enquiries, and stay connected with Polymed SACCO.",
    ],
    primaryButtonText: "EXPLORE OUR DIGITAL SERVICES",
    primaryButtonAction: 'exploreDigitalServices',
    hideButtonIcon: true,
    imageSrc: '/images/digital-service-slide-4.webp',
    altText: "Polymed SACCO Digital Services — Banking Made Easy, Wherever You Are",
  },
  // 4. FUNERAL COVER
  {
    id: 4,
    headingPrefix: "PROTECT THE ONES",
    headingHighlight: "YOU LOVE",
    supportingParagraphs: [
      "Give your family greater peace of mind with Polymed SACCO Funeral Cover, designed to provide financial support during difficult times and help ease the burden of funeral-related expenses.",
      "With cover options for members and eligible family members, you can prepare for life's unexpected moments and help reduce the financial pressure on your loved ones when they need support most.",
    ],
    primaryButtonText: "EXPLORE FUNERAL COVER",
    primaryButtonAction: 'exploreFuneralCover',
    hideButtonIcon: true,
    imageSrc: '/images/funeral-cover-slide-5.webp',
    altText: "Polymed SACCO Funeral Cover — Protect The Ones You Love",
  },
  // 5. ACCOUNT OPTIONS
  {
    id: 5,
    headingPrefix: "FIND THE RIGHT",
    headingHighlight: "ACCOUNT FOR YOU",
    supportingParagraphs: [
      "From everyday savings to business growth, Polymed SACCO offers account options designed to support your financial needs, personal goals, and future plans while helping you develop a consistent savings habit.",
      "Explore Youth, Diaspora, Retirement, Group, Ordinary Savings, Fixed Deposit, and SME accounts. Compare the available options and choose an account that best suits your circumstances, priorities, and financial journey.",
    ],
    primaryButtonText: "EXPLORE OUR ACCOUNTS",
    primaryButtonAction: 'exploreAccounts',
    hideButtonIcon: true,
    imageSrc: '/images/accounts-slide-3.webp',
    altText: "Polymed SACCO Account Options — Find The Right Account For You",
  },
  // 6. COMMUNITY INITIATIVES
  {
    id: 6,
    headingPrefix: "TOGETHER, WE BUILD",
    headingHighlight: "STRONGER COMMUNITIES",
    supportingParagraphs: [
      "Polymed SACCO is committed to making a meaningful difference beyond financial services. Through environmental conservation, financial education and community outreach, we support initiatives that improve lives and create lasting positive change.",
      "From empowering women and developing young people to promoting sports and environmental responsibility, we work alongside communities to create opportunities, encourage participation and build a stronger, more inclusive future for everyone.",
    ],
    imageSrc: '/images/community-initiatives-slide-6.webp',
    altText: "Polymed SACCO Community Initiatives — Together, We Build Stronger Communities",
  },
  // 7. MEMBER SUPPORT
  {
    id: 7,
    headingPrefix: "WE ARE HERE",
    headingHighlight: "WHEN YOU NEED US",
    supportingParagraphs: [
      "Our dedicated support team is ready to help you with all your SACCO services. Whether you need assistance with your account, loans, membership, savings, digital services or any other inquiry, we are here to provide clear and reliable guidance.",
      "We are committed to giving you quick, friendly and professional support so you can manage your finances with confidence. Reach out to us through our call center, WhatsApp, website or visit any of our offices, and we will be happy to assist you.",
    ],
    primaryButtonText: "TALK TO US",
    primaryButtonAction: 'support',
    hideButtonIcon: true,
    imageSrc: '/images/member-support-slide-7.webp',
    altText: "Polymed SACCO Member Support — We Are Here When You Need Us",
  },
];

export const HeroSlider: React.FC<HeroSliderProps> = ({
  onNavigate,
  onOpenApplyLoan,
  onOpenBecomeMember,
}) => {
  const handlePrimaryClick = (action: NonNullable<SlideItem['primaryButtonAction']>) => {
    switch (action) {
      case 'becomeMember':
        onOpenBecomeMember();
        break;
      case 'exploreLoans': {
        const el = document.getElementById('products');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        } else if (onNavigate) {
          onNavigate('/#products');
        }
        break;
      }
      case 'applyLoan':
        onOpenApplyLoan();
        break;
      case 'exploreAccounts':
        if (onNavigate) {
          onNavigate('/savings');
        }
        break;
      case 'exploreDigitalServices':
        if (onNavigate) {
          onNavigate('/digital-services');
        }
        break;
      case 'exploreFuneralCover':
        if (onNavigate) {
          onNavigate('/funeral-cover');
        }
        break;
      case 'memberPortal':
        if (onNavigate) {
          onNavigate('/member-portal');
        }
        break;
      case 'support':
        if (onNavigate) {
          onNavigate('/contact');
        }
        break;
      default:
        break;
    }
  };

  const renderPrimaryIcon = (action: NonNullable<SlideItem['primaryButtonAction']>) => {
    switch (action) {
      case 'becomeMember':
        return <UserPlus className="w-4 h-4 text-white" />;
      case 'exploreLoans':
        return <CreditCard className="w-4 h-4 text-white" />;
      case 'applyLoan':
        return <CheckCircle2 className="w-4 h-4 text-white" />;
      case 'memberPortal':
        return <Smartphone className="w-4 h-4 text-white" />;
      case 'support':
        return <HelpCircle className="w-4 h-4 text-white" />;
      default:
        return <ArrowRight className="w-4 h-4 text-white" />;
    }
  };

  return (
    <section className="relative w-full bg-[#E4F3FC] overflow-hidden pt-6 sm:pt-8 lg:pt-10 pb-4 sm:pb-6 flex flex-col justify-center">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative w-full z-10">
        
        {/* Navigation Arrows on Left and Right Edges */}
        <div className="hidden md:block">
          <button
            id="hero-prev-btn"
            className="absolute -left-2 sm:-left-4 top-1/2 -translate-y-1/2 z-30 w-11 h-11 rounded-full bg-white text-[#00AEEF] shadow-lg border border-slate-100 flex items-center justify-center hover:bg-[#00AEEF] hover:text-white transition-all hover:scale-105 active:scale-95 focus:outline-none cursor-pointer"
            aria-label="Previous Slide"
          >
            <ChevronLeft className="w-6 h-6 stroke-[2.5]" />
          </button>
          <button
            id="hero-next-btn"
            className="absolute -right-2 sm:-right-4 top-1/2 -translate-y-1/2 z-30 w-11 h-11 rounded-full bg-white text-[#00AEEF] shadow-lg border border-slate-100 flex items-center justify-center hover:bg-[#00AEEF] hover:text-white transition-all hover:scale-105 active:scale-95 focus:outline-none cursor-pointer"
            aria-label="Next Slide"
          >
            <ChevronRight className="w-6 h-6 stroke-[2.5]" />
          </button>
        </div>

        <Swiper
          modules={[Autoplay, Pagination, Navigation, EffectFade, Keyboard]}
          spaceBetween={30}
          effect="fade"
          fadeEffect={{ crossFade: true }}
          speed={600}
          autoplay={{
            delay: 7000,
            disableOnInteraction: false,
          }}
          pagination={{
            clickable: true,
            el: '.custom-hero-pagination',
          }}
          navigation={{
            prevEl: '#hero-prev-btn',
            nextEl: '#hero-next-btn',
          }}
          keyboard={{ enabled: true }}
          loop={true}
          className="w-full"
        >
          {slidesData.map((slide, index) => {
            return (
              <SwiperSlide key={slide.id}>
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 lg:gap-10 items-center min-h-0">
                  
                  {/* LEFT COLUMN: Text & Buttons */}
                  <div className="md:col-span-6 lg:col-span-6 order-1 text-left z-20 pl-0 md:pl-1 lg:pl-2 flex flex-col justify-center space-y-3 sm:space-y-3.5 md:space-y-4">
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35 }}
                    >
                      <h1 className="text-2xl sm:text-3xl md:text-[30px] lg:text-[35px] xl:text-[38px] font-black text-[#071B35] leading-[1.14] font-heading tracking-tight mt-0 pt-0">
                        {slide.headingPrefix && (
                          <span>
                            {slide.headingPrefix} <br className="hidden sm:inline" />
                          </span>
                        )}
                        <span className="text-[#00AEEF]">
                          {slide.headingHighlight}
                        </span>
                      </h1>
                      
                      {/* Short Blue Accent Bar matching Polymed SACCO styling */}
                      <div className="w-12 h-[3.5px] bg-[#00AEEF] rounded-full mt-2.5 mb-1.5" />
                    </motion.div>

                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, delay: 0.08 }}
                      className="space-y-2 sm:space-y-2.5 max-w-xl text-[#475569] text-xs sm:text-sm md:text-[13.5px] lg:text-[14px] leading-relaxed font-normal"
                    >
                      {slide.supportingParagraphs.map((paragraph, pIdx) => (
                        <p key={pIdx}>{paragraph}</p>
                      ))}
                    </motion.div>

                    {/* Action Button */}
                    {slide.primaryButtonText && slide.primaryButtonAction && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.35, delay: 0.15 }}
                        className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1.5 sm:pt-2"
                      >
                        <button
                          type="button"
                          onClick={() => handlePrimaryClick(slide.primaryButtonAction!)}
                          className="inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 rounded-lg bg-[#00AEEF] hover:bg-[#009cd7] text-white text-xs sm:text-sm font-bold shadow-sm transition-all duration-200 transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
                        >
                          {!slide.hideButtonIcon && renderPrimaryIcon(slide.primaryButtonAction)}
                          <span>{slide.primaryButtonText}</span>
                        </button>
                      </motion.div>
                    )}
                  </div>

                  {/* RIGHT COLUMN: Image Panel */}
                  <div className="md:col-span-6 lg:col-span-6 order-2 relative flex items-center justify-center md:justify-end w-full">
                    <motion.div
                      initial={{ opacity: 0, scale: 0.99 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.35 }}
                      className="w-fit max-w-full inline-flex items-center justify-center bg-white p-1 sm:p-1.5 rounded-xl sm:rounded-2xl border border-slate-200/70 shadow-sm"
                    >
                      <img
                        src={slide.imageSrc}
                        alt={slide.altText}
                        loading={index === 0 ? "eager" : "lazy"}
                        decoding="async"
                        className="block w-auto h-auto max-w-full max-h-[260px] sm:max-h-[300px] md:max-h-[340px] lg:max-h-[365px] rounded-lg sm:rounded-xl object-contain select-none"
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          const target = e.currentTarget;
                          if (slide.id === 2 && !target.src.includes('quick-loan-processing-slide-2.webp')) {
                            target.src = '/public/assets/aistudio/quick-loan-processing-slide-2_6aacdf0c.webp';
                          }
                        }}
                      />
                    </motion.div>
                  </div>

                </div>
              </SwiperSlide>
            );
          })}
        </Swiper>

        {/* Pagination Dots positioned centered near bottom area */}
        <div className="custom-hero-pagination flex items-center justify-center gap-2 relative z-30 pb-1 mt-4 sm:mt-5" />
      </div>

      {/* Custom Swiper Pagination Dots Styling */}
      <style>{`
        .custom-hero-pagination .swiper-pagination-bullet {
          width: 9px;
          height: 9px;
          background-color: #BAE6FD;
          opacity: 0.8;
          margin: 0 4px !important;
          transition: all 0.3s ease;
          border-radius: 9999px;
          cursor: pointer;
        }
        .custom-hero-pagination .swiper-pagination-bullet-active {
          width: 12px;
          height: 12px;
          background-color: #00AEEF;
          opacity: 1;
          box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.8);
        }
      `}</style>
    </section>
  );
};
