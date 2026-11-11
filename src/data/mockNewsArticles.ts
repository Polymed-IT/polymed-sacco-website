export interface NewsArticle {
  id: string;
  title: string;
  category: string;
  status: 'published' | 'draft' | 'unpublished';
  featuredImage: string;
  date: string; // e.g. "08 Aug 2026"
  summary: string;
  content?: string;
  lastUpdated?: string;
  publishedAt?: string;
}

export const INITIAL_MOCK_NEWS_ARTICLES: NewsArticle[] = [
  {
    id: 'news-001',
    title: 'Polymed SACCO Announces 18% Dividend Growth at 2026 Annual General Meeting',
    category: 'Financial Results',
    status: 'published',
    featuredImage: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=800&q=80',
    date: '08 Aug 2026',
    summary: 'Polymed SACCO records remarkable growth for FY2025/26, approving enhanced dividend payouts to member healthcare workers across Malawi.',
  },
  {
    id: 'news-002',
    title: 'Upgraded Mobile Banking USSD & App Platform Now Live for All Members',
    category: 'Digital Services',
    status: 'published',
    featuredImage: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=800&q=80',
    date: '01 Aug 2026',
    summary: 'Members can now enjoy faster loan requests, instant balance checks, and instant bank transfers via the improved *384# USSD gateway.',
  },
  {
    id: 'news-003',
    title: 'SACCO Extends Special Emergency Relief Loan Facilities for Rural Health Workers',
    category: 'Member Notices',
    status: 'published',
    featuredImage: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=800&q=80',
    date: '22 Jul 2026',
    summary: 'In response to rising fuel and utility costs, Polymed SACCO introduces low-interest emergency support packages for district hospital staff.',
  },
  {
    id: 'news-004',
    title: 'Annual Member Education & Financial Literacy Workshops Kick Off in Blantyre',
    category: 'Community & Outreach',
    status: 'published',
    featuredImage: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=800&q=80',
    date: '10 Jul 2026',
    summary: 'Over 350 healthcare personnel attended the opening session on personal wealth building and retirement investment planning.',
  },
  {
    id: 'news-005',
    title: 'Q3 2026 Member Savings Drive: Bonus Interest Rates Preview',
    category: 'Member Notices',
    status: 'draft',
    featuredImage: 'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?auto=format&fit=crop&w=800&q=80',
    date: 'Created 09 Aug 2026',
    summary: 'Draft announcement outlining the upcoming 3-month high-yield fixed deposit scheme for senior medical officers and SACCO members.',
  },
  {
    id: 'news-006',
    title: 'Partnership Announcement: Polymed SACCO & National Health Service Association',
    category: 'Governance & AGM',
    status: 'draft',
    featuredImage: 'https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=800&q=80',
    date: 'Created 04 Aug 2026',
    summary: 'Internal draft detailing proposed direct salary deduction integrations for accredited private and public health clinic employees.',
  },
  {
    id: 'news-007',
    title: 'System Maintenance Notice: Temporary Weekend USSD Downtime (Archived)',
    category: 'Digital Services',
    status: 'unpublished',
    featuredImage: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=800&q=80',
    date: 'Unpublished 15 Jun 2026',
    summary: 'Archived notice regarding the scheduled database upgrade on 18 June 2026.',
  },
  {
    id: 'news-008',
    title: '2025 Board of Directors Election Results (Archived Notice)',
    category: 'Governance & AGM',
    status: 'unpublished',
    featuredImage: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80',
    date: 'Unpublished 02 Jan 2026',
    summary: 'Archived notice containing election outcomes for board representatives from the Central and Northern regions.',
  },
];
