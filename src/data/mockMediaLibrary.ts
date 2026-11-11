export type MediaSectionCategory =
  | 'Homepage'
  | 'Management'
  | 'News'
  | 'Careers'
  | 'Services'
  | 'About Us'
  | 'Other';

export interface MediaItem {
  id: string;
  name: string;
  section: MediaSectionCategory;
  url: string;
  dateAdded: string;
  fileSize: string;
  dimensions: string;
  altText: string;
}

export const INITIAL_MOCK_MEDIA_ITEMS: MediaItem[] = [
  {
    id: 'med-001',
    name: 'hero_diverse_professionals_slide1.jpg',
    section: 'Homepage',
    url: '/images/hero_slide1.jpg',
    dateAdded: '2026-02-15',
    fileSize: '640 KB',
    dimensions: '1920 × 1080',
    altText: 'Diverse African professionals group including healthcare worker, farmer, executive, and lawyer',
  },
  {
    id: 'med-002',
    name: 'affordable.webp',
    section: 'Homepage',
    url: '/images/affordable.webp',
    dateAdded: '2026-09-02',
    fileSize: '126 KB',
    dimensions: '1537 × 1023',
    altText: 'Polymed SACCO Affordable Loans & Flexible Solutions banner',
  },
  {
    id: 'med-003',
    name: 'higher-returns.webp',
    section: 'Homepage',
    url: '/images/higher-returns.webp',
    dateAdded: '2026-09-02',
    fileSize: '80 KB',
    dimensions: '1122 × 1402',
    altText: 'Polymed SACCO Higher Returns on Savings & Share Capital banner',
  },
  {
    id: 'med-004',
    name: 'about-us.webp',
    section: 'About Us',
    url: '/images/about-us.webp',
    dateAdded: '2026-09-02',
    fileSize: '132 KB',
    dimensions: '1536 × 1024',
    altText: 'Polymed SACCO Board of Directors and Management Meeting',
  },
  {
    id: 'med-005',
    name: 'ceo_john_banda_portrait.jpg',
    section: 'Management',
    url: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=600',
    dateAdded: '2026-01-20',
    fileSize: '312 KB',
    dimensions: '800 × 800',
    altText: 'Chief Executive Officer John Banda portrait',
  },
  {
    id: 'med-006',
    name: 'finance_manager_mary_phiri.jpg',
    section: 'Management',
    url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=600',
    dateAdded: '2026-01-22',
    fileSize: '298 KB',
    dimensions: '800 × 800',
    altText: 'Finance Manager Mary Phiri portrait',
  },
  {
    id: 'med-007',
    name: 'news.webp',
    section: 'News',
    url: '/images/news.webp',
    dateAdded: '2026-09-02',
    fileSize: '79 KB',
    dimensions: '1618 × 972',
    altText: 'Polymed SACCO News and Announcements banner',
  },
  {
    id: 'med-008',
    name: 'download.webp',
    section: 'Other',
    url: '/images/download.webp',
    dateAdded: '2026-09-02',
    fileSize: '142 KB',
    dimensions: '1536 × 1024',
    altText: 'Polymed SACCO Official Forms and Documents Download image',
  },
  {
    id: 'med-009',
    name: 'careers.webp',
    section: 'Careers',
    url: '/images/careers.webp',
    dateAdded: '2026-09-02',
    fileSize: '108 KB',
    dimensions: '1561 × 1008',
    altText: 'Polymed SACCO Careers Team',
  },
  {
    id: 'med-010',
    name: 'help.webp',
    section: 'Other',
    url: '/images/help.webp',
    dateAdded: '2026-09-02',
    fileSize: '127 KB',
    dimensions: '1448 × 1086',
    altText: 'Polymed SACCO Member Support & Contact Help photograph',
  },
  {
    id: 'med-011',
    name: 'become-a-member.png.png',
    section: 'Homepage',
    url: '/images/become-a-member.png.png',
    dateAdded: '2026-09-08',
    fileSize: '1.6 MB',
    dimensions: '1070 × 1470',
    altText: 'Polymed SACCO Join Membership banner photograph',
  },
  {
    id: 'med-012',
    name: 'financial-security(2).png',
    section: 'Homepage',
    url: '/images/financial-security(2).png',
    dateAdded: '2026-09-08',
    fileSize: '2.0 MB',
    dimensions: '1374 × 1145',
    altText: 'Polymed SACCO Financial Security For Your Future hero photograph',
  },
  {
    id: 'med-013',
    name: 'affordable-loans(1).png',
    section: 'Homepage',
    url: '/images/affordable-loans(1).png',
    dateAdded: '2026-09-08',
    fileSize: '1.9 MB',
    dimensions: '1460 × 1077',
    altText: 'Polymed SACCO Affordable Loans hero photograph',
  },
  {
    id: 'med-014',
    name: 'quick-loan.png',
    section: 'Homepage',
    url: '/images/quick-loan.png',
    dateAdded: '2026-09-08',
    fileSize: '1.7 MB',
    dimensions: '1536 × 1024',
    altText: 'Polymed SACCO Quick Loan Processing 20 Minutes hero photograph',
  },
  {
    id: 'med-015',
    name: 'community-initiatives(1).png',
    section: 'Homepage',
    url: '/images/community-initiatives(1).png',
    dateAdded: '2026-09-08',
    fileSize: '2.5 MB',
    dimensions: '1536 × 1024',
    altText: 'Polymed SACCO Building Stronger Communities Together hero photograph',
  },
  {
    id: 'med-016',
    name: 'digital-banking(1).png',
    section: 'Homepage',
    url: '/images/digital-banking(1).png',
    dateAdded: '2026-09-08',
    fileSize: '1.6 MB',
    dimensions: '1122 × 1402',
    altText: 'Polymed SACCO Banking At Your Convenience hero photograph',
  },
  {
    id: 'med-017',
    name: 'member-support.png',
    section: 'Homepage',
    url: '/images/member-support.png',
    dateAdded: '2026-09-08',
    fileSize: '1.7 MB',
    dimensions: '1536 × 1024',
    altText: 'Polymed SACCO Here To Support You hero photograph',
  },
];
