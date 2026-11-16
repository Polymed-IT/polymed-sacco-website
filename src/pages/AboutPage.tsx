import React from 'react';
import { motion } from 'framer-motion';
import { PageHeroImageSlider } from '../components/PageHeroImageSlider';
import { PROTECTED_PUBLIC_ASSETS } from '../utils/publicAssets';
import { BoardOfDirectorsSection } from '../components/BoardOfDirectorsSection';
import { ManagementTeamSection } from '../components/ManagementTeamSection';
import {
  ShieldCheck,
  Users,
  Search,
  Award,
  Lightbulb,
  Handshake,
  Target,
  Telescope,
  ChevronRight as ArrowRightIcon,
} from 'lucide-react';

interface AboutPageProps {
  onOpenBecomeMember?: () => void;
  onNavigate?: (path: string) => void;
}

// 4 Core Values matching Why Choose Us / Values Circle reference
const coreValuesData = [
  {
    id: 'integrity',
    title: 'Integrity',
    icon: ShieldCheck,
  },
  {
    id: 'member-first',
    title: 'Member First',
    icon: Users,
  },
  {
    id: 'transparency',
    title: 'Transparency',
    icon: Search,
  },
  {
    id: 'excellence',
    title: 'Excellence',
    icon: Award,
  },
];

// History & Growth Timeline Milestones Data (Preserving exact dates and descriptions)
const historyMilestones = [
  {
    id: '1996-beginning',
    year: '1996',
    title: 'THE BEGINNING',
    description:
      'Polymed SACCO was established in Blantyre as a closed-bond financial cooperative serving staff from the Polytechnic and College of Medicine. Its name was derived from the two founding institutions.',
  },
  {
    id: '2011-relocation',
    year: '2011',
    title: 'OFFICE RELOCATION',
    description:
      'Polymed SACCO relocated its operations to the Karib Ayub Mart Building in Blantyre, marking an important step in its operational development and service delivery.',
  },
  {
    id: '2015-blantyre',
    year: '2015',
    title: 'BLANTYRE HEAD OFFICE',
    description:
      'Polymed SACCO relocated its head office to Chipatala Avenue in Blantyre, near Beit CURE and the District Health Office (D.H.O.), strengthening its operational presence and accessibility to members.',
  },
  {
    id: '2019-lilongwe',
    year: '2019',
    title: 'LILONGWE BRANCH',
    description:
      'Polymed SACCO expanded its geographical presence by opening a Lilongwe office at Mpikisano House, Room 7, Area 3, behind NBS Bank and adjacent to the Information Department offices.',
  },
  {
    id: '2026-growth',
    year: '2026',
    title: 'GROWTH & EXPANSION',
    description:
      'Polymed SACCO has grown to serve over 9,000 members from government institutions, private organisations and other eligible groups, continuing its commitment to financial inclusion and accessible financial services.',
  },
];

export const AboutPage: React.FC<AboutPageProps> = ({ onOpenBecomeMember, onNavigate }) => {
  return (
    <div className="w-full bg-slate-50 min-h-screen">
      {/* 1. HERO SECTION (Matching Home Page Hero Layout: Framed Image Card on Left, Text Panel on Right, Equal Height Alignment) */}
      <section className="relative w-full bg-gradient-to-r from-[#edf4fe] via-[#f3f7fd] to-[#e8f1fd] overflow-hidden py-8 sm:py-12 lg:py-14 min-h-[480px] lg:min-h-[520px] flex items-center border-b border-slate-200/60">
        
        {/* Background Soft Bokeh Glowing Orbs */}
        <div className="absolute top-6 left-1/4 w-72 h-72 bg-blue-200/40 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/3 left-10 w-96 h-96 bg-white/60 rounded-full blur-2xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative w-full z-10">
          
          {/* Breadcrumb Navigation */}
          <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-500 mb-5 font-medium">
            <button
              onClick={() => onNavigate && onNavigate('/')}
              className="hover:text-[#1a56db] transition-colors cursor-pointer"
            >
              Home
            </button>
            <ArrowRightIcon className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-[#1a56db] font-semibold">About Us</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-stretch">
            
            {/* LEFT COLUMN: Text Panel (Left side, matching exact reference layout) */}
            <div className="lg:col-span-6 flex flex-col justify-center space-y-4 sm:space-y-5 text-left py-2 lg:pr-4">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
              >
                <span className="text-xs font-bold uppercase tracking-widest text-[#1a56db] bg-blue-50/80 border border-blue-200/80 px-3.5 py-1.5 rounded-full inline-block mb-2 shadow-2xs">
                  About Us
                </span>

                <h1 className="text-2xl sm:text-3xl md:text-[34px] lg:text-[42px] font-black text-[#0f172a] leading-[1.12] font-heading tracking-tight">
                  ABOUT <br />
                  <span className="text-[#1a56db]">
                    POLYMED SACCO
                  </span>
                </h1>
                
                {/* Short Blue Accent Bar */}
                <div className="w-12 h-[3.5px] bg-[#1a56db] rounded-full mt-3 mb-2" />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1 }}
                className="space-y-3 text-slate-700 text-xs sm:text-sm md:text-[14px] lg:text-[15px] leading-relaxed font-normal"
              >
                <p>
                  Polymed SACCO is a member-owned Savings and Credit Cooperative established to provide affordable financial solutions for our members across Malawi.
                </p>
                <p>
                  We are committed to promoting financial security, encouraging long-term savings, offering affordable credit, and fostering sustainable economic empowerment for civil servants, healthcare professionals, and entrepreneurs.
                </p>
              </motion.div>

              {/* Action Button */}
              {onOpenBecomeMember && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.2 }}
                  className="pt-1"
                >
                  <button
                    type="button"
                    onClick={onOpenBecomeMember}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#1a56db] hover:bg-[#1242b3] text-white text-xs sm:text-sm font-bold shadow-sm transition-all duration-200 transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
                  >
                    <span>Become a Member</span>
                    <ArrowRightIcon className="w-4 h-4" />
                  </button>
                </motion.div>
              )}
            </div>

            {/* RIGHT COLUMN: Authentic Photograph in exact Homepage Slideshow Border */}
            <div className="lg:col-span-6 relative flex items-center justify-center lg:justify-end">
              <motion.div
                initial={{ opacity: 0, scale: 0.99 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.35 }}
                className="w-fit max-w-full inline-flex items-center justify-center bg-white p-1 sm:p-1.5 rounded-xl sm:rounded-2xl border border-slate-200/80 shadow-md shadow-blue-950/5"
              >
                <PageHeroImageSlider
                  id="about-us-hero-photo"
                  imageA="/images/about-us-a.png"
                  imageB="/images/about-us-b.png"
                  altTextA="Polymed SACCO About Us"
                  altTextB="Polymed SACCO About Us Leadership"
                  className="block w-auto h-auto max-h-[320px] sm:max-h-[380px] lg:max-h-[420px] max-w-full object-contain rounded-lg sm:rounded-xl select-none"
                />
              </motion.div>
            </div>

          </div>
        </div>
      </section>

      {/* 2. HISTORY & GROWTH (OUR JOURNEY) SECTION */}
      <section
        id="history-growth"
        className="w-full bg-[#EEF2F5] py-12 sm:py-16 lg:py-20 relative overflow-hidden border-b border-[#DCE5EC]"
        style={{ backgroundColor: '#EEF2F5' }}
      >
        <div className="max-w-[960px] mx-auto px-4 sm:px-6 lg:px-8 relative">
          {/* Section Header */}
          <div className="text-center max-w-xl mx-auto mb-10 lg:mb-12">
            <span
              className="text-xs sm:text-sm font-bold uppercase tracking-widest text-[#00AEEF] inline-block font-heading"
              style={{ color: '#00AEEF' }}
            >
              OUR JOURNEY
            </span>
            <h2
              className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#071B35] font-heading tracking-tight mt-1"
              style={{ color: '#071B35' }}
            >
              History & Growth
            </h2>
            <div
              className="w-16 h-1 bg-[#00AEEF] mx-auto rounded-full mt-2.5"
              style={{ backgroundColor: '#00AEEF' }}
            />
          </div>

          {/* DESKTOP TIMELINE (md:block hidden) */}
          <div className="hidden md:block relative w-full">
            {/* Central Vertical Sky-Blue Line */}
            <div
              className="absolute left-1/2 -translate-x-1/2 top-3 bottom-3 w-[2px] bg-[#00AEEF] pointer-events-none z-0"
              style={{ backgroundColor: '#00AEEF' }}
            />

            {/* Alternating Milestones Stack */}
            <div className="space-y-6 lg:space-y-7 relative z-10">
              {historyMilestones.map((item, index) => {
                const isLeft = index % 2 === 0; // Alternating: 1996 (Left), 2011 (Right), 2015 (Left), 2019 (Right), 2026 (Left)

                return (
                  <div
                    key={item.id}
                    className={`relative flex items-center w-full ${
                      isLeft ? 'justify-start' : 'justify-end'
                    }`}
                  >
                    {/* Horizontal Connector Line: Meeting marker and card edge without gaps */}
                    {isLeft ? (
                      <div
                        className="absolute right-1/2 top-1/2 -translate-y-1/2 w-[44px] h-[2px] bg-[#00AEEF] z-10 pointer-events-none"
                        style={{ backgroundColor: '#00AEEF' }}
                      />
                    ) : (
                      <div
                        className="absolute left-1/2 top-1/2 -translate-y-1/2 w-[44px] h-[2px] bg-[#00AEEF] z-10 pointer-events-none"
                        style={{ backgroundColor: '#00AEEF' }}
                      />
                    )}

                    {/* Central Circular Marker on the Central Line */}
                    <div
                      className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full border-[3.5px] border-[#00AEEF] bg-white z-20 pointer-events-none shadow-xs"
                      style={{
                        backgroundColor: '#ffffff',
                        borderColor: '#00AEEF',
                      }}
                    />

                    {/* Milestone Card Container: pure white card, balanced spacing */}
                    <div className="w-[calc(50%-44px)]">
                      <div
                        className="bg-white rounded-[12px] border border-[#00AEEF] p-5 lg:p-6 text-left relative z-10 shadow-xs hover:shadow-sm transition-shadow duration-200"
                        style={{
                          backgroundColor: '#ffffff',
                          borderColor: '#00AEEF',
                        }}
                      >
                        <h3
                          className="text-[18px] lg:text-[19px] font-bold text-[#00AEEF] font-heading tracking-tight mb-2 text-left"
                          style={{ color: '#00AEEF' }}
                        >
                          {item.year} – {item.title}
                        </h3>
                        <p
                          className="text-[#071B35] text-[15px] lg:text-[15.5px] leading-[1.5] font-normal text-left"
                          style={{ color: '#071B35' }}
                        >
                          {item.description}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* MOBILE TIMELINE (md:hidden block) */}
          <div className="md:hidden relative w-full max-w-[540px] mx-auto">
            {/* Left Vertical Sky-Blue Line */}
            <div
              className="absolute left-[18px] top-3 bottom-3 w-[2px] bg-[#00AEEF] pointer-events-none z-0"
              style={{ backgroundColor: '#00AEEF' }}
            />

            {/* Milestones Vertical Stack */}
            <div className="space-y-5 relative z-10">
              {historyMilestones.map((item) => (
                <div key={item.id} className="relative flex items-center w-full">
                  {/* Circular Marker on the Line */}
                  <div
                    className="absolute left-[18px] top-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full border-[3px] border-[#00AEEF] bg-white z-20 pointer-events-none shadow-xs"
                    style={{
                      backgroundColor: '#ffffff',
                      borderColor: '#00AEEF',
                    }}
                  />

                  {/* Horizontal Connector Line directly meeting marker and card edge without gap */}
                  <div
                    className="absolute left-[18px] top-1/2 -translate-y-1/2 w-[24px] h-[2px] bg-[#00AEEF] z-10 pointer-events-none"
                    style={{ backgroundColor: '#00AEEF' }}
                  />

                  {/* Card Container: Full remaining width with pure white background */}
                  <div className="ml-[42px] w-[calc(100%-42px)]">
                    <div
                      className="bg-white rounded-[12px] border border-[#00AEEF] p-4 sm:p-5 text-left relative z-10 shadow-xs"
                      style={{
                        backgroundColor: '#ffffff',
                        borderColor: '#00AEEF',
                      }}
                    >
                      <h3
                        className="text-[17px] sm:text-[18px] font-bold text-[#00AEEF] font-heading tracking-tight mb-1.5 text-left"
                        style={{ color: '#00AEEF' }}
                      >
                        {item.year} – {item.title}
                      </h3>
                      <p
                        className="text-[#071B35] text-[14px] sm:text-[15px] leading-[1.5] font-normal text-left"
                        style={{ color: '#071B35' }}
                      >
                        {item.description}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. OUR VISION & MISSION SECTION */}
      <section
        className="py-12 sm:py-16 bg-[#E0F5FC] relative w-full border-b border-[#DCE5EC]"
        style={{ backgroundColor: '#E0F5FC' }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <div className="text-center max-w-xl mx-auto mb-8 sm:mb-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#071B35] font-heading tracking-tight">
              Our Vision & Mission
            </h2>
            <div className="w-12 h-[3.5px] bg-[#00AEEF] mx-auto rounded-full mt-2" />
          </div>

          {/* 2 Vision & Mission Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 max-w-5xl mx-auto">
            {/* Vision Card */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-white rounded-2xl p-6 sm:p-8 border border-[#00AEEF] shadow-sm hover:shadow-md transition-all duration-300 flex items-start gap-5 h-full"
              style={{ backgroundColor: '#ffffff', borderColor: '#00AEEF' }}
            >
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#E0F5FC] text-[#00AEEF] flex items-center justify-center flex-shrink-0 shadow-2xs border border-sky-100">
                <Telescope className="w-8 h-8 sm:w-10 sm:h-10 stroke-[1.8]" />
              </div>
              {/* Sky-Blue Vertical divider */}
              <div className="w-[2px] self-stretch bg-[#00AEEF] my-1 rounded-full hidden sm:block flex-shrink-0" />
              <div className="space-y-2">
                <h3 className="text-lg sm:text-xl font-bold text-[#00AEEF] font-heading">
                  Our Vision
                </h3>
                <p className="text-[#071B35] text-xs sm:text-sm leading-relaxed font-normal">
                  To become the leading financial cooperative empowering professionals and communities in Malawi.
                </p>
              </div>
            </motion.div>

            {/* Mission Card */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="bg-white rounded-2xl p-6 sm:p-8 border border-[#00AEEF] shadow-sm hover:shadow-md transition-all duration-300 flex items-start gap-5 h-full"
              style={{ backgroundColor: '#ffffff', borderColor: '#00AEEF' }}
            >
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#E0F5FC] text-[#00AEEF] flex items-center justify-center flex-shrink-0 shadow-2xs border border-sky-100">
                <Target className="w-8 h-8 sm:w-10 sm:h-10 stroke-[1.8]" />
              </div>
              {/* Sky-Blue Vertical divider */}
              <div className="w-[2px] self-stretch bg-[#00AEEF] my-1 rounded-full hidden sm:block flex-shrink-0" />
              <div className="space-y-2">
                <h3 className="text-lg sm:text-xl font-bold text-[#00AEEF] font-heading">
                  Our Mission
                </h3>
                <p className="text-[#071B35] text-xs sm:text-sm leading-relaxed font-normal">
                  To improve the socio-economic well-being of professionals and communities through innovative, affordable, and sustainable financial services.
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 4. OUR CORE VALUES SECTION */}
      <section
        id="core-values"
        className="py-12 sm:py-16 bg-[#FFFFFF] relative w-full border-b border-[#DCE5EC]"
        style={{ backgroundColor: '#ffffff' }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8 text-center">
          {/* Section Heading & Tagline */}
          <div className="space-y-1.5 max-w-2xl mx-auto text-center">
            <span className="text-xs sm:text-sm font-bold uppercase tracking-widest text-[#00AEEF] inline-block font-heading">
              SERVING OUR SAVINGS
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#071B35] font-heading tracking-tight">
              Our Core Values
            </h2>
            <div className="w-12 sm:w-14 h-1 bg-[#00AEEF] rounded-full mx-auto my-2" />
          </div>

          {/* Four Circular Value Cards Grid - Matching Why Choose Polymed SACCO horizontal spacing & distribution */}
          <div className="max-w-md sm:max-w-xl lg:max-w-[860px] xl:max-w-[890px] mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 lg:gap-6 items-center justify-center">
            {coreValuesData.map((item, index) => {
              const IconComponent = item.icon;

              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.35, delay: index * 0.08 }}
                  className="group relative w-full aspect-square max-w-[170px] sm:max-w-[185px] lg:max-w-[180px] xl:max-w-[190px] mx-auto bg-white rounded-full border-2 border-[#00AEEF] shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 overflow-hidden flex items-center justify-center"
                >
                  {/* Cyan curved bottom section inside each circle */}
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

                    {/* Dark navy label in uppercase */}
                    <h3 className="text-xs sm:text-[14px] xl:text-[15px] font-black text-[#071B35] font-heading tracking-tight text-center leading-snug max-w-[125px] sm:max-w-[145px] mx-auto uppercase">
                      {item.title}
                    </h3>

                    {/* Short cyan underline beneath each label */}
                    <div className="w-7 sm:w-8 h-[2.5px] bg-[#00AEEF] rounded-full mx-auto mt-1.5 sm:mt-2 shrink-0" />
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. MEET OUR BOARD OF DIRECTORS SECTION */}
      <BoardOfDirectorsSection />

      {/* 6. MEET OUR MANAGEMENT TEAM SECTION */}
      <ManagementTeamSection />
    </div>
  );
};
