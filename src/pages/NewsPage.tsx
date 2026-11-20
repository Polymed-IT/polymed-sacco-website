import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Newspaper,
  Tag,
  PlaySquare,
  Image as ImageIcon,
  Mail,
  Send,
  Calendar,
  Share2,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ChevronRight,
  X,
} from 'lucide-react';
import { NewsArticle } from '../data/mockNewsArticles';

interface NewsPageProps {
  onNavigate?: (path: string) => void;
  publishedNews?: NewsArticle[];
  onBrevoSubscribe?: (email: string) => Promise<void> | void;
}

type NewsTab = 'News' | 'Promotions' | 'Videos' | 'Gallery';

const NEWS_TABS: Array<{ id: NewsTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'News', label: 'News', icon: Newspaper },
  { id: 'Promotions', label: 'Promotions', icon: Tag },
  { id: 'Videos', label: 'Videos', icon: PlaySquare },
  { id: 'Gallery', label: 'Gallery', icon: ImageIcon },
];

const WHATSAPP_URL =
  'https://wa.me/265883335340?text=Hello%20Polymed%20SACCO%2C%20I%20would%20like%20to%20make%20an%20enquiry.';

// Custom crisp vector illustration of a news sheet + megaphone matching approved reference (plain background)
const NewsroomComingSoonIllustration: React.FC = () => (
  <svg
    viewBox="0 0 360 220"
    className="w-64 sm:w-72 h-auto mx-auto select-none"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    {/* Decorative left botanical leaves */}
    <path
      d="M72 162C56 146 54 118 68 102C84 112 92 138 78 162H72Z"
      fill="#7CE3E1"
      opacity="0.85"
    />
    <path
      d="M84 166C78 144 86 122 104 112C112 128 108 150 92 166H84Z"
      fill="#2CD4D9"
      opacity="0.9"
    />

    {/* Tilted Newspaper Document */}
    <g transform="rotate(-7 175 110)">
      {/* Newspaper back sheet */}
      <rect
        x="86"
        y="34"
        width="168"
        height="132"
        rx="12"
        fill="#BAE6FD"
        stroke="#60A5FA"
        strokeWidth="2"
      />
      {/* Main white newspaper sheet */}
      <rect
        x="96"
        y="26"
        width="166"
        height="134"
        rx="12"
        fill="#FFFFFF"
        stroke="#0284C7"
        strokeWidth="2.2"
      />

      {/* NEWS Header Text */}
      <text
        x="179"
        y="55"
        textAnchor="middle"
        fill="#1D4ED8"
        fontFamily="system-ui, -apple-system, sans-serif"
        fontWeight="900"
        fontSize="22"
        letterSpacing="1.5"
      >
        NEWS
      </text>

      {/* Left Photo Box inside newspaper */}
      <rect x="112" y="68" width="66" height="52" rx="6" fill="#E0F2FE" stroke="#7DD3FC" strokeWidth="1.5" />
      <path d="M116 112L134 90L148 106L158 95L174 112H116Z" fill="#00B1F0" />
      <circle cx="158" cy="82" r="5" fill="#38BDF8" />

      {/* Right Headline & Story Lines */}
      <rect x="188" y="70" width="58" height="7" rx="3.5" fill="#3B82F6" opacity="0.85" />
      <rect x="188" y="84" width="58" height="5" rx="2.5" fill="#93C5FD" />
      <rect x="188" y="95" width="50" height="5" rx="2.5" fill="#93C5FD" />
      <rect x="188" y="106" width="54" height="5" rx="2.5" fill="#93C5FD" />
      <rect x="188" y="117" width="42" height="5" rx="2.5" fill="#93C5FD" />

      {/* Bottom full-width story lines */}
      <rect x="112" y="129" width="134" height="5" rx="2.5" fill="#BFDBFE" />
      <rect x="112" y="140" width="110" height="5" rx="2.5" fill="#BFDBFE" />
    </g>

    {/* Royal & Sky-Blue Megaphone Foreground */}
    <g transform="rotate(-14 252 132)">
      {/* Handle */}
      <path
        d="M236 144L244 176C245 180 241 183 237 183H231C227 183 224 179 224 175L218 144H236Z"
        fill="#1E40AF"
      />
      {/* Megaphone Cone */}
      <path
        d="M208 116L272 86V162L208 136V116Z"
        fill="#2563EB"
        stroke="#1E3A8A"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Cone Highlight Stripe */}
      <path d="M214 119L264 96V112L214 127V119Z" fill="#60A5FA" opacity="0.7" />
      {/* Back Cap */}
      <rect x="196" y="114" width="16" height="24" rx="6" fill="#1D4ED8" />
      {/* Front Speaker Bell */}
      <ellipse cx="272" cy="124" rx="11" ry="38" fill="#E0F2FE" stroke="#1D4ED8" strokeWidth="2.5" />
      <ellipse cx="273" cy="124" rx="5.5" ry="18" fill="#00B1F0" />
    </g>

    {/* Sound Waves beside Megaphone */}
    <line x1="294" y1="88" x2="310" y2="78" stroke="#1D4ED8" strokeWidth="3.5" strokeLinecap="round" />
    <line x1="298" y1="108" x2="318" y2="106" stroke="#1D4ED8" strokeWidth="3.5" strokeLinecap="round" />
    <line x1="294" y1="128" x2="310" y2="136" stroke="#1D4ED8" strokeWidth="3.5" strokeLinecap="round" />
  </svg>
);

export const NewsPage: React.FC<NewsPageProps> = ({
  onNavigate,
  publishedNews = [],
  onBrevoSubscribe,
}) => {
  const [activeTab, setActiveTab] = useState<NewsTab>('News');
  const [selectedCategory, setSelectedCategory] = useState<string>('All News');
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);

  // Stay Updated (Brevo-ready email-only subscription state)
  const [subscribeEmail, setSubscribeEmail] = useState('');
  const [subscribeError, setSubscribeError] = useState<string | null>(null);
  const [subscribeSuccess, setSubscribeSuccess] = useState<string | null>(null);
  const [socialNotice, setSocialNotice] = useState<string | null>(null);

  // Strict filtering: only published articles are included; drafts/unpublished are excluded
  const publishedArticles = publishedNews.filter((item) => item.status === 'published');

  const filteredArticles =
    selectedCategory === 'All News'
      ? publishedArticles
      : publishedArticles.filter((article) => article.category === selectedCategory);

  const upcomingEvents = publishedArticles.filter((article) => article.category === 'Events');

  const handleSubscribeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubscribeError(null);
    setSubscribeSuccess(null);

    const trimmedEmail = subscribeEmail.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    if (!trimmedEmail) {
      setSubscribeError('Please enter your email address.');
      return;
    }

    if (!emailRegex.test(trimmedEmail)) {
      setSubscribeError('Please enter a valid email address.');
      return;
    }

    // Prepared hook for future Brevo API integration
    if (onBrevoSubscribe) {
      await onBrevoSubscribe(trimmedEmail);
    }

    setSubscribeSuccess('Thank you for subscribing to Polymed SACCO updates.');
    setSubscribeEmail('');
  };

  const handleViewEvents = () => {
    setActiveTab('News');
    setSelectedCategory('Events');
  };

  const handleChannelClick = (channelName: string) => {
    setSocialNotice(`Official Polymed SACCO ${channelName} channel will be linked soon.`);
    setTimeout(() => {
      setSocialNotice((prev) =>
        prev?.includes(channelName) ? null : prev
      );
    }, 3500);
  };

  const emptyStateCopy: Record<
    Exclude<NewsTab, 'News'>,
    { heading: string; description: string }
  > = {
    Promotions: {
      heading: 'Promotions Coming Soon',
      description:
        'Check back soon for member loan campaigns, savings drives and special seasonal offers from Polymed SACCO.',
    },
    Videos: {
      heading: 'Videos Coming Soon',
      description:
        'We are preparing financial literacy clips, member highlights and informative Polymed SACCO video updates.',
    },
    Gallery: {
      heading: 'Gallery Coming Soon',
      description:
        'Official photographs from Annual General Meetings, member workshops and community outreach events will appear here.',
    },
  };

  return (
    <div className="w-full min-h-screen bg-[#ECF6FD] text-[#071B35] font-sans antialiased">
      {/* Channel toast notice */}
      <AnimatePresence>
        {socialNotice && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="fixed top-20 right-4 sm:right-8 z-50 bg-[#071B35] text-white px-5 py-3 rounded-xl shadow-xl flex items-center gap-3 border border-[#00B1F0]/40"
          >
            <CheckCircle2 className="w-5 h-5 text-[#00B1F0] shrink-0" />
            <span className="text-sm font-semibold">{socialNotice}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 1. HERO SECTION (Matching Careers page layout, breadcrumb, spacing & image framing) */}
      <section className="relative w-full bg-gradient-to-r from-[#edf4fe] via-[#f3f7fd] to-[#e8f1fd] overflow-hidden py-6 sm:py-9 lg:py-11 border-b border-slate-200/60">
        <div className="absolute top-6 left-1/4 w-72 h-72 bg-blue-200/40 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/3 left-10 w-96 h-96 bg-white/60 rounded-full blur-2xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative w-full z-10">
          {/* Breadcrumb Navigation */}
          <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-500 mb-3 sm:mb-4 font-medium">
            <button
              type="button"
              onClick={() => onNavigate && onNavigate('/')}
              className="hover:text-[#1a56db] transition-colors cursor-pointer"
            >
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-[#00B1F0] font-semibold">News</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-stretch">
            {/* Left Side: Heading & Supporting Text */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="lg:col-span-6 flex flex-col justify-start space-y-5 text-left pt-1 sm:pt-2 lg:pt-3 pb-2 lg:pr-4"
            >
              <div>
                <h1 className="text-3xl sm:text-4xl lg:text-[46px] font-black leading-[1.12] font-heading tracking-tight text-[#071B35]">
                  News &amp; <span className="text-[#00B1F0]">Updates</span>
                </h1>
                <div className="w-16 h-1.5 bg-[#00B1F0] rounded-full mt-3.5" />
              </div>

              <div className="space-y-3.5 text-slate-700 text-sm sm:text-[15px] leading-relaxed max-w-xl font-normal">
                <p>
                  Stay informed with the latest news, announcements, promotions and important
                  updates from Polymed SACCO. Discover information about our products, services,
                  member benefits and activities.
                </p>
                <p>
                  Our News &amp; Updates section keeps members and stakeholders connected with
                  everything happening at Polymed SACCO, from new initiatives and service
                  improvements to financial education, community engagement and upcoming events.
                </p>
              </div>
            </motion.div>

            {/* Right Side: News & Updates Hero Photograph */}
            <motion.div
              initial={{ opacity: 0, scale: 0.99 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35 }}
              className="lg:col-span-6 relative flex items-center justify-center lg:justify-end"
            >
              <div className="w-full max-w-xl rounded-2xl overflow-hidden bg-white p-1.5 shadow-lg shadow-sky-950/10 border border-slate-200/80">
                <img
                  id="news-hero-photo"
                  src="/images/news-1.webp"
                  alt="Polymed SACCO member reading the latest news and updates"
                  loading="eager"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="block w-full h-auto rounded-xl select-none"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. NEWS NAVIGATION TABS + CONTENT & RIGHT SIDEBAR */}
      <section className="pt-8 sm:pt-10 pb-14 sm:pb-18">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {/* Four Navigation Tabs inside Clean White Container */}
          <div
            role="tablist"
            aria-label="News and updates sections"
            className="bg-white rounded-2xl sm:rounded-full p-2 shadow-sm border border-slate-200/80 grid grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-0 sm:divide-x sm:divide-slate-200/80"
          >
            {NEWS_TABS.map((tab) => {
              const TabIcon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <div key={tab.id} className="sm:px-1.5">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full py-2.5 sm:py-3 px-4 rounded-xl sm:rounded-full text-sm sm:text-base font-bold inline-flex items-center justify-center gap-2.5 transition-all duration-200 cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'bg-[#00B1F0] text-white shadow-sm'
                        : 'text-[#071B35] hover:bg-sky-50/70 hover:text-[#00B1F0]'
                    }`}
                  >
                    <TabIcon className={`w-4 h-4 sm:w-5 sm:h-5 stroke-[2] shrink-0`} />
                    <span>{tab.label}</span>
                  </button>
                </div>
              );
            })}
          </div>

          {/* Main Content Panel (Left) + 3 White Cards Sidebar (Right) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* LEFT MAIN PANEL (Occupies full height matching right sidebar) */}
            <div className="lg:col-span-8 flex flex-col">
              {activeTab === 'News' ? (
                filteredArticles.length > 0 ? (
                  /* Dynamic Published Articles Grid (Active once news articles are published) */
                  <div className="space-y-5 flex-1">
                    {selectedCategory !== 'All News' && (
                      <div className="bg-white rounded-2xl px-5 py-3.5 border border-slate-200/80 shadow-xs flex items-center justify-between gap-4">
                        <p className="text-sm font-bold text-[#071B35]">
                          Category: <span className="text-[#00B1F0]">{selectedCategory}</span>
                        </p>
                        <button
                          type="button"
                          onClick={() => setSelectedCategory('All News')}
                          className="text-xs font-bold text-[#0077B6] hover:underline cursor-pointer"
                        >
                          Show All News
                        </button>
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {filteredArticles.map((article) => (
                        <article
                          key={article.id}
                          onClick={() => setSelectedArticle(article)}
                          className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
                        >
                          <div>
                            <div className="h-44 bg-slate-100 overflow-hidden">
                              <img
                                src={article.featuredImage}
                                alt={article.title}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="p-5 space-y-2.5 text-left">
                              <div className="flex items-center gap-2 text-xs text-slate-500">
                                <span className="font-bold text-[#0077B6]">{article.category}</span>
                                <span aria-hidden="true">·</span>
                                <span>{article.date}</span>
                              </div>
                              <h2 className="text-lg font-extrabold text-[#071B35] font-heading leading-snug">
                                {article.title}
                              </h2>
                              <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                                {article.summary}
                              </p>
                            </div>
                          </div>
                          <div className="px-5 pb-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-[#0077B6]">
                            <span>Read Full Article</span>
                            <ArrowRight className="w-4 h-4" />
                          </div>
                        </article>
                      ))}
                    </div>
                  </div>
                ) : (
                  /* Plain White Coming Soon Card (Aligned top-to-bottom with sidebar, no wave/decoration) */
                  <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-8 sm:p-14 text-center flex-1 h-full flex flex-col items-center justify-center">
                    <div className="mb-6">
                      <NewsroomComingSoonIllustration />
                    </div>

                    <h2 className="text-2xl sm:text-3xl md:text-[34px] font-extrabold text-[#071B35] font-heading tracking-tight">
                      {selectedCategory === 'Events'
                        ? 'No Upcoming Events'
                        : 'Our Newsroom Is Coming Soon'}
                    </h2>

                    <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto mt-3 leading-relaxed">
                      {selectedCategory === 'Events'
                        ? 'There are currently no published Polymed SACCO events. Please check back later for upcoming AGMs, workshops and member engagements.'
                        : "We're preparing a dedicated space to share the latest news, announcements, promotions and activities from Polymed SACCO."}
                    </p>

                    <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                      <div className="inline-flex items-center gap-2.5 px-6 py-2.5 rounded-full bg-[#E3F3FC] border border-[#BCE3FA] text-[#0077B6] font-bold text-sm sm:text-base">
                        <Calendar className="w-5 h-5 stroke-[2]" />
                        <span>Coming Soon</span>
                      </div>

                      {selectedCategory !== 'All News' && (
                        <button
                          type="button"
                          onClick={() => setSelectedCategory('All News')}
                          className="px-5 py-2.5 rounded-full border border-slate-300 text-sm font-bold text-[#071B35] hover:bg-slate-50 transition-colors cursor-pointer"
                        >
                          Back to All News
                        </button>
                      )}
                    </div>
                  </div>
                )
              ) : (
                /* Promotions / Videos / Gallery Plain White Coming Soon Panel */
                <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-8 sm:p-14 text-center flex-1 h-full flex flex-col items-center justify-center">
                  <div className="mb-6">
                    <NewsroomComingSoonIllustration />
                  </div>

                  <h2 className="text-2xl sm:text-3xl md:text-[34px] font-extrabold text-[#071B35] font-heading tracking-tight">
                    {emptyStateCopy[activeTab].heading}
                  </h2>

                  <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto mt-3 leading-relaxed">
                    {emptyStateCopy[activeTab].description}
                  </p>

                  <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                    <div className="inline-flex items-center gap-2.5 px-6 py-2.5 rounded-full bg-[#E3F3FC] border border-[#BCE3FA] text-[#0077B6] font-bold text-sm sm:text-base">
                      <Calendar className="w-5 h-5 stroke-[2]" />
                      <span>Coming Soon</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveTab('News')}
                      className="px-5 py-2.5 rounded-full border border-slate-300 text-sm font-bold text-[#071B35] hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      Back to News
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* RIGHT SIDEBAR: Three Pure White (#FFFFFF) Cards */}
            <aside className="lg:col-span-4 flex flex-col gap-5 justify-between">
              {/* Card 1: Stay Updated (Email-Only Future Brevo Integration) */}
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 sm:p-6 text-left">
                <div className="flex items-center gap-2.5 mb-2">
                  <Mail className="w-5 h-5 text-[#00B1F0] stroke-[2]" />
                  <h3 className="text-lg font-extrabold text-[#071B35] font-heading">
                    Stay Updated
                  </h3>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
                  Subscribe to receive the latest news and updates from Polymed SACCO.
                </p>

                <form onSubmit={handleSubscribeSubmit} noValidate className="space-y-3">
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="email"
                      required
                      aria-label="Email address for news updates"
                      value={subscribeEmail}
                      onChange={(e) => {
                        setSubscribeEmail(e.target.value);
                        if (subscribeError) setSubscribeError(null);
                      }}
                      placeholder="Enter your email address"
                      className={`w-full h-11 bg-white border rounded-full pl-10 pr-4 text-sm text-[#071B35] placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                        subscribeError
                          ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15'
                          : 'border-slate-300 focus:border-[#00B1F0] focus:ring-[#00B1F0]/20'
                      }`}
                    />
                  </div>

                  {subscribeError && (
                    <p className="text-xs text-rose-600 font-medium flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{subscribeError}</span>
                    </p>
                  )}

                  {subscribeSuccess && (
                    <p className="text-xs text-emerald-700 font-medium flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>{subscribeSuccess}</span>
                    </p>
                  )}

                  <button
                    type="submit"
                    className="w-full py-2.5 px-5 rounded-full bg-[#00B1F0] hover:bg-[#009cd6] text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
                  >
                    <Send className="w-4 h-4 text-white stroke-[2]" />
                    <span>Subscribe</span>
                  </button>
                </form>
              </div>

              {/* Card 2: Upcoming Events */}
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 sm:p-6 text-left">
                <div className="flex items-center gap-2.5 mb-2">
                  <Calendar className="w-5 h-5 text-[#00B1F0] stroke-[2]" />
                  <h3 className="text-lg font-extrabold text-[#071B35] font-heading">
                    Upcoming Events
                  </h3>
                </div>

                {upcomingEvents.length > 0 ? (
                  <ul className="space-y-2.5 text-sm text-slate-700 mb-4">
                    {upcomingEvents.slice(0, 3).map((ev) => (
                      <li key={ev.id} className="border-b border-slate-100 pb-2 last:border-b-0">
                        <p className="font-bold text-[#071B35]">{ev.title}</p>
                        <p className="text-xs text-slate-500">{ev.date}</p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
                    No upcoming events at the moment.
                  </p>
                )}

                <button
                  type="button"
                  onClick={handleViewEvents}
                  className="w-full py-2.5 px-5 rounded-full bg-[#00B1F0] hover:bg-[#009cd6] text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
                >
                  <span>View Events</span>
                  <ArrowRight className="w-4 h-4 text-white stroke-[2]" />
                </button>
              </div>

              {/* Card 4: Connect With Us */}
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 sm:p-6 text-left">
                <div className="flex items-center gap-2.5 mb-2">
                  <Share2 className="w-5 h-5 text-[#00B1F0] stroke-[2]" />
                  <h3 className="text-lg font-extrabold text-[#071B35] font-heading">
                    Connect With Us
                  </h3>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
                  Follow Polymed SACCO on our official channels for the latest news, updates and
                  opportunities.
                </p>

                <div className="flex items-center gap-3.5">
                  {/* Facebook */}
                  <button
                    type="button"
                    onClick={() => handleChannelClick('Facebook')}
                    aria-label="Polymed SACCO on Facebook"
                    title="Facebook"
                    className="w-11 h-11 rounded-xl bg-[#1877F2] hover:opacity-90 text-white flex items-center justify-center shadow-xs transition-transform hover:-translate-y-0.5 cursor-pointer"
                  >
                    <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                    </svg>
                  </button>

                  {/* LinkedIn */}
                  <button
                    type="button"
                    onClick={() => handleChannelClick('LinkedIn')}
                    aria-label="Polymed SACCO on LinkedIn"
                    title="LinkedIn"
                    className="w-11 h-11 rounded-xl bg-[#0A66C2] hover:opacity-90 text-white flex items-center justify-center shadow-xs transition-transform hover:-translate-y-0.5 cursor-pointer"
                  >
                    <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                    </svg>
                  </button>

                  {/* Instagram */}
                  <button
                    type="button"
                    onClick={() => handleChannelClick('Instagram')}
                    aria-label="Polymed SACCO on Instagram"
                    title="Instagram"
                    className="w-11 h-11 rounded-xl bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] hover:opacity-90 text-white flex items-center justify-center shadow-xs transition-transform hover:-translate-y-0.5 cursor-pointer"
                  >
                    <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                    </svg>
                  </button>

                  {/* WhatsApp */}
                  <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Polymed SACCO on WhatsApp"
                    title="WhatsApp"
                    className="w-11 h-11 rounded-xl bg-[#25D366] hover:opacity-90 text-white flex items-center justify-center shadow-xs transition-transform hover:-translate-y-0.5"
                  >
                    <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12.031 2C6.506 2 2.01 6.495 2.008 12.02c0 1.766.462 3.49 1.339 5.01L2 22l5.095-1.335a9.992 9.992 0 0 0 4.934 1.298h.004c5.524 0 10.02-4.496 10.022-10.02C22.057 6.496 17.556 2 12.031 2zm5.828 14.172c-.244.691-1.418 1.32-1.976 1.404-.504.075-1.158.107-1.872-.119-.435-.138-.993-.321-1.71-.63-3.01-1.298-4.974-4.327-5.124-4.527-.15-.2-1.224-1.63-1.224-3.109 0-1.479.775-2.206 1.05-2.507.274-.301.599-.376.798-.376.199 0 .399.002.574.011.184.009.431-.07.674.515.25.601.849 2.075.924 2.226.075.151.125.326.025.526-.1.201-.15.326-.3.501-.149.175-.314.391-.449.526-.15.15-.306.313-.131.614.175.301.778 1.284 1.67 2.079 1.147 1.022 2.114 1.339 2.414 1.489.3.151.474.125.649-.075.175-.201.749-.875.949-1.175.199-.301.399-.251.674-.151.275.101 1.747.824 2.047.974.3.151.499.226.574.351.075.125.075.724-.169 1.415z" />
                    </svg>
                  </a>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* ARTICLE DETAIL MODAL (For future published news articles) */}
      <AnimatePresence>
        {selectedArticle && (
          <div
            onClick={() => setSelectedArticle(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto"
          >
            <motion.div
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden border border-slate-100 my-8 flex flex-col max-h-[90vh]"
            >
              <div className="relative h-60 w-full shrink-0 bg-slate-100">
                <img
                  src={selectedArticle.featuredImage}
                  alt={selectedArticle.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setSelectedArticle(null)}
                  aria-label="Close article"
                  className="absolute top-4 right-4 p-2 rounded-full bg-slate-900/70 hover:bg-slate-900 text-white transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 sm:p-8 overflow-y-auto space-y-4 text-left">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-bold text-[#0077B6]">{selectedArticle.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>Published on {selectedArticle.date}</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold font-heading text-[#071B35] leading-snug">
                  {selectedArticle.title}
                </h2>
                <p className="text-sm text-slate-700 leading-relaxed">{selectedArticle.summary}</p>
                {selectedArticle.content && (
                  <p className="text-sm text-slate-600 leading-relaxed">{selectedArticle.content}</p>
                )}
              </div>

              <div className="p-4 sm:p-6 bg-slate-50 border-t border-slate-100 flex justify-end shrink-0">
                <button
                  type="button"
                  onClick={() => setSelectedArticle(null)}
                  className="px-6 py-2.5 rounded-full bg-[#00B1F0] hover:bg-[#009cd6] text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default NewsPage;
