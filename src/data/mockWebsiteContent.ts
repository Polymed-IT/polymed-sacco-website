export interface SectionImage {
  id: string;
  name: string;
  url: string;
  altText: string;
  displayOrder: number;
  dimensions?: string;
  fileSize?: string;
  dateAdded?: string;
}

export interface WebsiteSectionContent {
  id: string;
  name: string;
  shortDescription: string;
  lastUpdated: string;
  heading: string;
  description: string;
  buttonText: string;
  sectionText: string;
  secondaryHeading?: string;
  secondaryText?: string;
  images: SectionImage[];
}

export const INITIAL_MOCK_WEBSITE_SECTIONS: WebsiteSectionContent[] = [
  {
    id: 'home',
    name: 'Home',
    shortDescription: 'Homepage hero slider banners, introductory highlights, why choose us and quick portal access buttons.',
    lastUpdated: '2026-02-18',
    heading: 'Empowering Healthcare & Civil Service Professionals with Financial Freedom',
    description: 'Join Polymed SACCO today for affordable loans, high-yield savings, and compassionate financial support designed specifically for you.',
    buttonText: 'Join Polymed SACCO',
    sectionText: 'Polymed SACCO is dedicated to providing reliable, affordable, and flexible financial services to civil servants, healthcare professionals, and employees across Malawi.',
    secondaryHeading: 'Why Choose Polymed SACCO?',
    secondaryText: 'Over 15,000 members trust Polymed SACCO for rapid loan appraisal within 24 hours, transparent low interest rates, and annual dividend distributions.',
    images: [
      {
        id: 'img-home-1',
        name: 'hero_diverse_professionals_slide1.jpg',
        url: '/images/hero_slide1.jpg',
        altText: 'Diverse African professionals group including healthcare worker, farmer, executive, and lawyer',
        displayOrder: 1,
        dimensions: '1920 × 1080',
        fileSize: '640 KB',
        dateAdded: '2026-02-15',
      },
      {
        id: 'img-home-2',
        name: 'affordable.webp',
        url: '/images/affordable.webp',
        altText: 'Affordable quick loan application and approval process banner',
        displayOrder: 2,
        dimensions: '1537 × 1023',
        fileSize: '126 KB',
        dateAdded: '2026-09-02',
      },
      {
        id: 'img-home-3',
        name: 'higher-returns.webp',
        url: '/images/higher-returns.webp',
        altText: 'Polymed SACCO high dividend payout and savings growth banner',
        displayOrder: 3,
        dimensions: '1122 × 1402',
        fileSize: '80 KB',
        dateAdded: '2026-09-02',
      },
    ],
  },
  {
    id: 'about',
    name: 'About Us',
    shortDescription: 'About us overview, institutional history, core values, board of directors and executive leadership overview.',
    lastUpdated: '2026-02-15',
    heading: 'Building Sustainable Financial Prosperity for Our Members',
    description: 'Polymed Savings and Credit Co-operative Society (SACCO) Limited was registered to foster financial inclusion, cooperative savings, and economic empowerment.',
    buttonText: 'Explore Our History',
    sectionText: 'Founded on cooperative values of integrity, democracy, mutual solidarity, and accountability, Polymed SACCO has grown into one of the most reputable SACCOs in Malawi.',
    secondaryHeading: 'Our Mission & Vision',
    secondaryText: 'To be the premier cooperative financial institution providing transformative financial solutions that enhance the socio-economic welfare of our members.',
    images: [
      {
        id: 'img-about-1',
        name: 'about-us.webp',
        url: '/images/about-us.webp',
        altText: 'Polymed SACCO Board of Directors and Management Meeting',
        displayOrder: 1,
        dimensions: '1536 × 1024',
        fileSize: '132 KB',
        dateAdded: '2026-09-02',
      },
    ],
  },
  {
    id: 'products',
    name: 'Products & Services',
    shortDescription: 'Comprehensive catalog of savings accounts, fixed deposit plans, fast emergency loans, and development credit.',
    lastUpdated: '2026-02-14',
    heading: 'Tailored Financial Products Designed for Every Stage of Life',
    description: 'Explore our full suite of personal loans, business development credit, school fees loans, and high-interest savings accounts.',
    buttonText: 'View All Products',
    sectionText: 'Whether you are seeking instant medical emergency credit, funding for children\'s higher education, or building long-term retirement wealth, Polymed offers tailored products.',
    secondaryHeading: 'Competitive Interest & Fair Rates',
    secondaryText: 'Enjoy reduced processing fees, flexible 12 to 60-month repayment periods, and payroll deduction convenience.',
    images: [
      {
        id: 'img-prod-1',
        name: 'products_personal_loans_showcase.jpg',
        url: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80&w=800',
        altText: 'Personal loan options calculation and documentation desk',
        displayOrder: 1,
        dimensions: '1400 × 933',
        fileSize: '460 KB',
        dateAdded: '2026-02-05',
      },
    ],
  },
  {
    id: 'downloads',
    name: 'Downloads',
    shortDescription: 'Official downloadable forms, member registration kits, loan agreements, annual reports, and SACCO bylaws.',
    lastUpdated: '2026-02-12',
    heading: 'Forms, Policies & Resource Downloads',
    description: 'Access official Polymed SACCO documents, application forms, KYC requirements, and annual financial statements.',
    buttonText: 'Download Forms',
    sectionText: 'Download, print, fill and submit your application forms directly to your nearest Polymed branch or upload via our digital portal.',
    secondaryHeading: 'Document Security & Verification',
    secondaryText: 'All downloadable PDF forms are verified with official digital watermarks to protect member security.',
    images: [
      {
        id: 'img-down-1',
        name: 'download.webp',
        url: '/images/download.webp',
        altText: 'Official Polymed SACCO forms, documents and downloads image',
        displayOrder: 1,
        dimensions: '1536 × 1024',
        fileSize: '142 KB',
        dateAdded: '2026-09-02',
      },
    ],
  },
  {
    id: 'careers',
    name: 'Careers',
    shortDescription: 'Current job openings, recruitment announcements, internship programs, and working culture at Polymed SACCO.',
    lastUpdated: '2026-02-10',
    heading: 'Build Your Career with Polymed SACCO',
    description: 'We are always looking for passionate, ethical, and innovative professionals to join our growing team across Malawi.',
    buttonText: 'View Open Vacancies',
    sectionText: 'Work in an inclusive environment that values professional growth, continuous learning, and community impact.',
    secondaryHeading: 'Our Work Culture',
    secondaryText: 'We offer competitive compensation, comprehensive health cover, pension contributions, and annual performance bonuses.',
    images: [
      {
        id: 'img-car-1',
        name: 'careers.webp',
        url: '/images/careers.webp',
        altText: 'Polymed SACCO Careers Team',
        displayOrder: 1,
        dimensions: '1561 × 1008',
        fileSize: '108 KB',
        dateAdded: '2026-09-02',
      },
    ],
  },
  {
    id: 'news',
    name: 'News',
    shortDescription: 'Latest announcements, annual general meeting (AGM) notices, dividend payouts, and cooperative updates.',
    lastUpdated: '2026-02-19',
    heading: 'Latest News & Cooperative Updates',
    description: 'Stay up to date with official announcements, dividend declarations, community outreach, and holiday operating hours.',
    buttonText: 'Read All Articles',
    sectionText: 'Get the latest information regarding branch expansions, digital banking features, and financial literacy workshops.',
    secondaryHeading: 'Subscribe to Announcements',
    secondaryText: 'Members receive real-time SMS and email updates whenever key announcements and AGM notices are published.',
    images: [
      {
        id: 'img-news-1',
        name: 'news.webp',
        url: '/images/news.webp',
        altText: 'Polymed SACCO news and cooperative updates',
        displayOrder: 1,
        dimensions: '1618 × 972',
        fileSize: '79 KB',
        dateAdded: '2026-09-02',
      },
    ],
  },
  {
    id: 'contact',
    name: 'Contact Us',
    shortDescription: 'Head office location, regional branch addresses, customer care phone numbers, WhatsApp, and operating hours.',
    lastUpdated: '2026-02-16',
    heading: 'We are Here to Help You',
    description: 'Get in touch with our dedicated customer support team via phone, email, WhatsApp, or visit any of our service centers.',
    buttonText: 'Send a Message',
    sectionText: 'Head Office: Private Bag 302, Capital City, Lilongwe 3, Malawi. Phone: +265 (0) 1 772 455. Email: info@polymedsacco.mw',
    secondaryHeading: 'Operating Hours',
    secondaryText: 'Monday to Friday: 8:00 AM - 4:30 PM | Saturday: 8:30 AM - 12:00 PM | Closed on Sundays and Public Holidays.',
    images: [
      {
        id: 'img-cont-1',
        name: 'help.webp',
        url: '/images/help.webp',
        altText: 'Polymed SACCO member support and help assistance',
        displayOrder: 1,
        dimensions: '1448 × 1086',
        fileSize: '127 KB',
        dateAdded: '2026-09-02',
      },
    ],
  },
];
