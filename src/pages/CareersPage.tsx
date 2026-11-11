import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { PageHeroImageSlider } from '../components/PageHeroImageSlider';
import {
  Briefcase,
  TrendingUp,
  Users,
  Target,
  Heart,
  Upload,
  Lock,
  ClipboardCheck,
  Bell,
  Mail,
  FileEdit,
  UserCheck,
  MessageSquare,
  CheckSquare,
  Handshake,
  Send,
  X,
  CheckCircle2,
  UploadCloud,
  ChevronRight,
  ShieldCheck,
  Search,
  MapPin,
  Clock,
  Calendar,
  Building2,
  ArrowRight,
  Filter,
  Check,
  Sparkles,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  VacancyItem,
  loadVacanciesFromStorage,
  loadVacancySettingsFromStorage,
  isVacancyActive,
  formatClosingDateDisplay,
  VACANCIES_UPDATE_EVENT,
} from '../data/mockVacancies';

interface CareersPageProps {
  onNavigate?: (path: string) => void;
}

// 5 Recruitment Process Steps
const recruitmentSteps = [
  {
    step: '01',
    title: 'Apply Online',
    description: 'Submit your application, tailored CV, and cover letter through our portal.',
    icon: FileEdit,
  },
  {
    step: '02',
    title: 'Shortlisting',
    description: 'Our HR team reviews applications and shortlists qualified candidates.',
    icon: UserCheck,
  },
  {
    step: '03',
    title: 'Interview',
    description: 'Shortlisted candidates attend structured competency interviews.',
    icon: MessageSquare,
  },
  {
    step: '04',
    title: 'Selection',
    description: 'Candidates are evaluated transparently based on merit and cultural fit.',
    icon: CheckSquare,
  },
  {
    step: '05',
    title: 'Job Offer',
    description: 'Formal employment offer is extended to welcome you to the Polymed family.',
    icon: Handshake,
  },
];

export const CareersPage: React.FC<CareersPageProps> = ({ onNavigate }) => {
  // Load dynamic vacancies & settings
  const [allVacancies, setAllVacancies] = useState<VacancyItem[]>([]);
  const [activeVacancies, setActiveVacancies] = useState<VacancyItem[]>([]);
  
  // State 1 (Active Openings) vs State 2 (No Vacancies)
  const [hasVacancies, setHasVacancies] = useState<boolean>(false);

  // Selected Job for Details Modal
  const [selectedJob, setSelectedJob] = useState<VacancyItem | null>(null);

  // CV / Application Modal State
  const [isCvModalOpen, setIsCvModalOpen] = useState(false);
  const [prefilledJobTitle, setPrefilledJobTitle] = useState<string>('General Talent Pool');
  const [applicantName, setApplicantName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [department, setDepartment] = useState('General Interest');
  const [fileName, setFileName] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Email Notification State
  const [notifyEmail, setNotifyEmail] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);

  // Synchronize dynamic vacancy list and display modes
  useEffect(() => {
    const refreshData = () => {
      const items = loadVacanciesFromStorage();
      const settings = loadVacancySettingsFromStorage();
      
      // Filter strictly active published items and sort by publication date descending (newest first)
      const parsePubDate = (item: VacancyItem) => {
        if (item.publishedAt) {
          const t = new Date(item.publishedAt).getTime();
          if (!isNaN(t)) return t;
        }
        if (item.createdAt) {
          const t = new Date(item.createdAt).getTime();
          if (!isNaN(t)) return t;
        }
        return 0;
      };

      const active = items
        .filter(isVacancyActive)
        .sort((a, b) => {
          const diff = parsePubDate(b) - parsePubDate(a); // Newest published first
          if (diff !== 0) return diff;
          return a.orderIndex - b.orderIndex;
        });
      
      setAllVacancies(items);
      setActiveVacancies(active);

      // Determine state based on direct IT display settings
      if (settings.displayMode === 'No Vacancies') {
        setHasVacancies(false);
      } else {
        // 'Active Opening' or 'Active Openings'
        setHasVacancies(true);
      }
    };

    refreshData();

    // Listen for vacancy changes
    const handleUpdate = () => {
      refreshData();
    };

    window.addEventListener(VACANCIES_UPDATE_EVENT, handleUpdate);
    window.addEventListener('storage', handleUpdate);

    return () => {
      window.removeEventListener(VACANCIES_UPDATE_EVENT, handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, []);

  const handleOpenCvModal = (jobTitle?: string) => {
    if (jobTitle) {
      setPrefilledJobTitle(jobTitle);
    } else {
      setPrefilledJobTitle('General Talent Pool');
    }
    setIsCvModalOpen(true);
  };

  const handleSubmitCV = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitted(true);
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
    });
  };

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notifyEmail) return;
    setIsSubscribed(true);
    setTimeout(() => {
      setIsSubscribed(false);
      setNotifyEmail('');
    }, 4000);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFileName(e.target.files[0].name);
    }
  };

  const handleCloseModal = () => {
    setIsCvModalOpen(false);
    setIsSubmitted(false);
    setFileName('');
  };

  return (
    <div className="w-full bg-slate-50 min-h-screen">
      
      {/* 1. HERO SECTION (Matching Home/About framing: Left Text Panel, Right Framed Picture Card) */}
      <section className="relative w-full bg-gradient-to-r from-[#edf4fe] via-[#f3f7fd] to-[#e8f1fd] overflow-hidden py-8 sm:py-12 lg:py-14 min-h-[480px] lg:min-h-[520px] flex items-center border-b border-slate-200/60">
        
        {/* Soft Background Orbs */}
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
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-[#1a56db] font-semibold">Careers</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-stretch">
            
            {/* LEFT COLUMN: Text Panel (Inline height alignment) */}
            <div className="lg:col-span-6 flex flex-col justify-center space-y-4 sm:space-y-5 text-left py-2 lg:pr-4">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
              >
                <span className="text-xs font-bold uppercase tracking-widest text-[#1a56db] bg-blue-50/80 border border-blue-200/80 px-3.5 py-1.5 rounded-full inline-block mb-2 shadow-2xs">
                  CAREERS
                </span>

                <h1 className="text-2xl sm:text-3xl md:text-[34px] lg:text-[42px] font-black text-[#0f172a] leading-[1.12] font-heading tracking-tight">
                  Careers at <br />
                  <span className="text-[#1a56db]">
                    Polymed SACCO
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
                  Join our team and be part of a mission that empowers healthcare professionals and community members through innovative and trustworthy financial solutions.
                </p>
                <p>
                  At Polymed SACCO, we foster an environment of continuous learning, professional growth, and dedicated service to our members across Malawi.
                </p>
              </motion.div>

              {/* Action Button */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.2 }}
                className="pt-1 flex items-center gap-3 flex-wrap"
              >
                <button
                  type="button"
                  onClick={() => handleOpenCvModal()}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#1a56db] hover:bg-[#1242b3] text-white text-xs sm:text-sm font-bold shadow-md shadow-blue-900/15 transition-all duration-200 transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
                >
                  <Briefcase className="w-4 h-4" />
                  <span>Grow With Us</span>
                </button>
              </motion.div>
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
                  id="careers-hero-photo"
                  imageA="/images/careers-a.png"
                  imageB="/images/careers-b.png"
                  altTextA="Polymed SACCO Careers Team"
                  altTextB="Polymed SACCO Opportunities & Growth"
                  className="block w-auto h-auto max-h-[320px] sm:max-h-[380px] lg:max-h-[420px] max-w-full object-contain rounded-lg sm:rounded-xl select-none"
                />
              </motion.div>
            </div>

          </div>
        </div>
      </section>


      {/* 3. DYNAMIC "CURRENT OPENINGS" SECTION (Supports STATE 1 & STATE 2) */}
      <section className="py-12 sm:py-16 bg-slate-50/70 relative border-t border-slate-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* DYNAMIC RENDER BASED ON STATE */}
          {hasVacancies && activeVacancies.length > 0 ? (
            /* ========================================================= */
            /* STATE 1 — WHEN THERE ARE JOB VACANCIES (ACTIVE OPENING)   */
            /* ========================================================= */
            <div className="space-y-8">
              
              {/* Clean Careers Heading as requested in Section 1 */}
              <div className="text-center md:text-left">
                <span className="text-xs font-bold uppercase tracking-widest text-[#1a56db] bg-blue-50 border border-blue-200/80 px-3.5 py-1.5 rounded-full inline-block mb-2">
                  CURRENT OPENINGS
                </span>
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 font-heading tracking-tight">
                  Opportunities at Polymed SACCO
                </h2>
                <p className="text-slate-600 text-sm sm:text-base mt-2 max-w-2xl font-normal">
                  Explore our current career opportunities at Polymed SACCO.
                </p>
                <div className="w-12 h-1 bg-[#1a56db] rounded-full mt-3 mx-auto md:mx-0" />
              </div>

              {/* Job Cards Responsive Grid: 3 cards/row (Desktop), 2 cards/row (Tablet), 1 card/row (Mobile) */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
                {activeVacancies.map((job) => (
                  <motion.div
                    key={job.id}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-2xl p-6 sm:p-7 border border-slate-200/90 hover:border-blue-300 hover:shadow-lg transition-all duration-200 flex flex-col justify-between h-full space-y-5"
                  >
                    <div className="space-y-4">
                      
                      {/* Department Badge */}
                      <div>
                        <span className="inline-block text-[11px] font-extrabold uppercase tracking-wider text-[#1a56db] bg-blue-50/90 px-3 py-1 rounded-md border border-blue-100">
                          {job.department}
                        </span>
                      </div>

                      {/* Job Title */}
                      <h3 className="text-xl sm:text-[22px] font-bold text-slate-900 font-heading leading-snug tracking-tight">
                        {job.title}
                      </h3>

                      {/* Location, Employment Type, Number of Positions */}
                      <div className="space-y-1.5 text-xs sm:text-[13px] text-slate-700">
                        <div className="flex items-center gap-1.5 font-medium">
                          <span>📍</span>
                          <span>{job.location}</span>
                        </div>
                        <div className="font-medium text-slate-600">
                          {job.employmentType}
                        </div>
                        <div className="font-medium text-slate-600">
                          {job.positions} {job.positions === 1 ? 'Position' : 'Positions'}
                        </div>
                      </div>

                      {/* Application Deadline */}
                      <div className="bg-slate-50/90 rounded-xl p-3.5 border border-slate-100 space-y-1">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                          Application Deadline
                        </span>
                        <span className="text-xs sm:text-sm font-bold text-slate-900 flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-[#1a56db]" />
                          <span>{formatClosingDateDisplay(job.closingDate)}</span>
                        </span>
                      </div>

                      {/* Short Job Description */}
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal line-clamp-3">
                        {job.description}
                      </p>
                    </div>

                    {/* Action Buttons: [ View Details ] [ Apply Now ] */}
                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setSelectedJob(job)}
                        className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-colors cursor-pointer text-center"
                      >
                        View Details
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenCvModal(job.title)}
                        className="flex-1 px-4 py-2.5 rounded-xl bg-[#1a56db] hover:bg-[#1242b3] text-white text-xs font-bold shadow-xs transition-all cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <span>Apply Now</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                  </motion.div>
                ))}
              </div>

            </div>
          ) : (
            /* ========================================================= */
            /* STATE 2 — WHEN THERE ARE NO VACANCIES (SECTION 7)         */
            /* ========================================================= */
            <div className="bg-white rounded-2xl p-8 sm:p-14 border border-slate-200/80 shadow-xs max-w-xl mx-auto text-center space-y-3">
              <span className="text-xs font-bold uppercase tracking-widest text-[#1a56db] bg-blue-50 border border-blue-200/80 px-3.5 py-1.5 rounded-full inline-block mb-1">
                CURRENT OPENINGS
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-heading tracking-tight">
                No Current Vacancies
              </h3>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                There are currently no open positions at Polymed SACCO.
              </p>
              <p className="text-slate-500 text-xs sm:text-sm">
                Please check again later.
              </p>
            </div>
          )}

        </div>
      </section>

      {/* 4. OUR RECRUITMENT PROCESS SECTION (Visually Appealing Dashed Connections & Enlarged Icons/Text) */}
      <section className="py-14 sm:py-20 bg-white relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Section Header */}
          <div className="text-center max-w-2xl mx-auto mb-14 sm:mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-[#1a56db] bg-blue-50 border border-blue-200 px-3 py-1 rounded-full inline-block mb-2">
              SELECTION JOURNEY
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 font-heading tracking-tight">
              Our Recruitment Process
            </h2>
            <div className="w-14 h-[4px] bg-[#1a56db] mx-auto rounded-full mt-3" />
          </div>

          {/* 5 Horizontal Connected Steps with Dashed Lines */}
          <div className="relative">
            
            {/* Desktop Horizontal Dashed Line Connector */}
            <div className="hidden lg:block absolute top-10 left-[10%] right-[10%] h-0.5 border-t-2 border-dashed border-blue-300 z-0" />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 sm:gap-10 relative z-10">
              {recruitmentSteps.map((item, index) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.step}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: index * 0.08 }}
                    className="flex flex-col items-center text-center relative group"
                  >
                    
                    {/* Enlarged Step Icon Circle Container */}
                    <div className="relative mb-5">
                      <div className="w-20 h-20 sm:w-22 sm:h-22 rounded-3xl bg-blue-50 text-[#1a56db] flex items-center justify-center border-2 border-blue-200/90 shadow-md group-hover:bg-[#1a56db] group-hover:text-white group-hover:scale-105 transition-all duration-300">
                        <Icon className="w-10 h-10 sm:w-11 sm:h-11 stroke-[1.8]" />
                      </div>
                      
                      {/* Step Number Pill */}
                      <span className="absolute -bottom-2.5 bg-[#1a56db] group-hover:bg-slate-900 text-white text-xs font-black px-3 py-0.5 rounded-full shadow-md border-2 border-white transition-colors">
                        STEP {item.step}
                      </span>
                    </div>

                    {/* Enlarged Title */}
                    <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 font-heading mt-1">
                      {item.title}
                    </h3>

                    {/* Enlarged Description */}
                    <p className="text-slate-600 text-xs sm:text-sm leading-relaxed font-normal mt-2 max-w-xs">
                      {item.description}
                    </p>

                  </motion.div>
                );
              })}
            </div>

          </div>

        </div>
      </section>

      {/* 5. CAREER ALERTS SUBSCRIPTION SECTION */}
      <section className="py-10 sm:py-14 bg-slate-50/80 relative border-t border-slate-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="bg-gradient-to-r from-blue-50/90 via-blue-100/50 to-white rounded-3xl p-6 sm:p-10 border border-blue-200/80 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xs">
            
            {/* Left Info with Bell Icon */}
            <div className="flex items-center gap-4 text-left">
              <div className="w-16 h-16 rounded-2xl bg-[#1a56db] text-white flex items-center justify-center shadow-md shadow-blue-900/15 flex-shrink-0">
                <Bell className="w-8 h-8 stroke-[2]" />
              </div>
              <div>
                <h3 className="text-lg sm:text-2xl font-bold text-slate-900 font-heading">
                  Never Miss an Opportunity
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                  Subscribe to get notified as soon as new career opportunities become available.
                </p>
              </div>
            </div>

            {/* Right Input Form */}
            <form onSubmit={handleSubscribe} className="w-full md:w-auto flex flex-col sm:flex-row items-center gap-2.5">
              <input
                type="email"
                required
                value={notifyEmail}
                onChange={(e) => setNotifyEmail(e.target.value)}
                placeholder="Enter your email address"
                className="w-full sm:w-80 bg-white rounded-xl px-4 py-3 text-xs sm:text-sm text-slate-900 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#1a56db] shadow-2xs"
              />
              <button
                type="submit"
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#1a56db] hover:bg-[#1242b3] text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer whitespace-nowrap"
              >
                <span>{isSubscribed ? 'Subscribed!' : 'Notify Me'}</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>

          </div>

        </div>
      </section>

      {/* 6. JOB DETAILS MODAL */}
      {selectedJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-100 p-6 sm:p-8 space-y-6">
            
            {/* Modal Header */}
            <div className="flex items-start justify-between pb-4 border-b border-slate-100">
              <div className="space-y-2 pr-4">
                <span className="inline-block text-[11px] font-extrabold uppercase tracking-wider text-[#1a56db] bg-blue-50 px-3 py-1 rounded-md border border-blue-100">
                  {selectedJob.department}
                </span>
                <h3 className="font-extrabold text-2xl sm:text-3xl text-slate-900 font-heading leading-tight">
                  {selectedJob.title}
                </h3>
                <div className="flex items-center gap-3 text-xs text-slate-600 flex-wrap">
                  <span className="flex items-center gap-1 font-medium">📍 {selectedJob.location}</span>
                  <span>•</span>
                  <span className="font-medium">{selectedJob.employmentType}</span>
                  <span>•</span>
                  <span className="font-medium">{selectedJob.positions} {selectedJob.positions === 1 ? 'Position' : 'Positions'}</span>
                </div>
              </div>
              <button
                onClick={() => setSelectedJob(null)}
                className="p-2 rounded-full hover:bg-slate-100 text-slate-500 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body / Information Fields */}
            <div className="space-y-5 text-left text-sm text-slate-700">
              
              {/* Application Deadline Box */}
              <div className="bg-blue-50/70 rounded-xl p-4 border border-blue-100/90 flex items-center justify-between flex-wrap gap-2">
                <div>
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                    Application Deadline
                  </span>
                  <span className="text-sm font-bold text-slate-900 flex items-center gap-1.5 mt-0.5">
                    <Calendar className="w-4 h-4 text-[#1a56db]" />
                    {formatClosingDateDisplay(selectedJob.closingDate)}
                  </span>
                </div>
                <span className="text-xs font-semibold text-[#1a56db] bg-white px-3 py-1 rounded-md border border-blue-200 shadow-2xs">
                  Active Opportunity
                </span>
              </div>

              {/* Job Description */}
              <div>
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-1.5 font-heading">
                  Job Description
                </h4>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                  {selectedJob.description}
                </p>
              </div>

              {/* Responsibilities */}
              {selectedJob.responsibilities && selectedJob.responsibilities.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2 font-heading">
                    Responsibilities
                  </h4>
                  <ul className="space-y-1.5">
                    {selectedJob.responsibilities.map((resp, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs sm:text-sm text-slate-600">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#1a56db] mt-1.5 shrink-0" />
                        <span>{resp}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Qualifications */}
              {selectedJob.requirements && selectedJob.requirements.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2 font-heading">
                    Qualifications
                  </h4>
                  <ul className="space-y-1.5">
                    {selectedJob.requirements.map((req, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs sm:text-sm text-slate-600">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 mt-1.5 shrink-0" />
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Experience */}
              {selectedJob.experience && (
                <div>
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-1 font-heading">
                    Experience
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {selectedJob.experience}
                  </p>
                </div>
              )}

              {/* Skills */}
              {selectedJob.skills && selectedJob.skills.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2 font-heading">
                    Skills
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedJob.skills.map((skill, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 text-xs font-medium border border-slate-200/80"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* How to Apply */}
              {selectedJob.howToApply && (
                <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-1 font-heading">
                    How to Apply
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {selectedJob.howToApply}
                  </p>
                </div>
              )}

            </div>

            {/* Modal Footer: Close & Apply Now */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelectedJob(null)}
                className="px-5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer transition-colors"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const title = selectedJob.title;
                  setSelectedJob(null);
                  handleOpenCvModal(title);
                }}
                className="px-6 py-2.5 rounded-xl bg-[#1a56db] hover:bg-[#1242b3] text-white text-xs font-bold shadow-md cursor-pointer flex items-center gap-1.5 transition-all"
              >
                <span>Apply Now</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

          </div>
        </div>
      )}

      {/* 7. SUBMIT CV / APPLICATION MODAL */}
      {isCvModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-100 p-6 sm:p-8 space-y-4">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-lg text-slate-900 font-heading">
                  Submit Application / CV
                </h3>
                <p className="text-xs text-[#1a56db] font-semibold mt-0.5">
                  Target: {prefilledJobTitle}
                </p>
              </div>
              <button
                onClick={handleCloseModal}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {isSubmitted ? (
              <div className="text-center py-8 space-y-3">
                <CheckCircle2 className="w-14 h-14 text-emerald-600 mx-auto" />
                <h4 className="text-xl font-bold text-slate-900">Application Received!</h4>
                <p className="text-xs text-slate-600">
                  Thank you {applicantName}. Your application for <span className="font-semibold text-slate-900">{prefilledJobTitle}</span> has been successfully received by our HR department.
                </p>
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-6 py-2.5 rounded-lg bg-[#1a56db] text-white text-xs font-bold mt-3 cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitCV} className="space-y-4 text-left">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={applicantName}
                    onChange={(e) => setApplicantName(e.target.value)}
                    placeholder="e.g. Chisomo Banda"
                    className="w-full rounded-xl border border-slate-200 p-2.5 text-xs sm:text-sm focus:ring-2 focus:ring-[#1a56db] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="chisomo@example.com"
                      className="w-full rounded-xl border border-slate-200 p-2.5 text-xs sm:text-sm focus:ring-2 focus:ring-[#1a56db] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+265 999 000 111"
                      className="w-full rounded-xl border border-slate-200 p-2.5 text-xs sm:text-sm focus:ring-2 focus:ring-[#1a56db] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Department / Area of Interest
                  </label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 p-2.5 text-xs sm:text-sm focus:ring-2 focus:ring-[#1a56db] focus:outline-none bg-white"
                  >
                    <option value="General Interest">General Interest</option>
                    <option value="Credit & Risk Management">Credit & Risk Management</option>
                    <option value="Finance & Accounting">Finance & Accounting</option>
                    <option value="Customer Care & Operations">Customer Care & Operations</option>
                    <option value="Information Technology">Information Technology</option>
                    <option value="Audit & Legal">Audit & Legal</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Upload Resume / CV (PDF or DOCX) *
                  </label>
                  <div className="border-2 border-dashed border-slate-200 rounded-xl p-4 text-center hover:bg-slate-50 transition-colors relative cursor-pointer">
                    <input
                      type="file"
                      required
                      accept=".pdf,.doc,.docx"
                      onChange={handleFileChange}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    <UploadCloud className="w-8 h-8 text-[#1a56db] mx-auto mb-1" />
                    <p className="text-xs font-semibold text-slate-700">
                      {fileName ? fileName : 'Click to browse or drag file here'}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-0.5">PDF or Word document up to 10MB</p>
                  </div>
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 rounded-lg bg-[#1a56db] hover:bg-[#1242b3] text-white text-xs font-bold flex items-center gap-1.5 shadow-md cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Submit Application</span>
                  </button>
                </div>
              </form>
            )}

          </div>
        </div>
      )}

    </div>
  );
};
