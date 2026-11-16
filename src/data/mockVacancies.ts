export type VacancyStatus = 'Draft' | 'Published' | 'Closed' | 'Unpublished';

export type PublicCareersDisplayMode = 'Active Opening' | 'No Vacancies' | 'Active Openings' | 'Automatic';

export interface VacancyItem {
  id: string;
  title: string;
  department: string;
  location: string;
  employmentType: 'Full-Time' | 'Part-Time' | 'Contract' | 'Internship' | string;
  positions: number;
  closingDate: string; // ISO date 'YYYY-MM-DD'
  publishedAt?: string;
  lastUpdated?: string;
  closedAt?: string;
  status: VacancyStatus;
  orderIndex: number;
  createdAt: string;
  applicationsCount?: number;
  description: string;
  responsibilities: string[];
  requirements: string[]; // Required Qualifications
  experience?: string;
  skills?: string[];
  howToApply?: string;
  contactInformation?: string;
  salaryInformation?: string;
  benefits?: string[];
  additionalNotes?: string;
}

export interface VacancySettings {
  displayMode: PublicCareersDisplayMode;
  lastUpdated?: string;
  tabOrder?: string[]; // Custom order for tabs e.g. ['active', 'draft', 'closed', 'no_vacancies']
}

export const INITIAL_MOCK_VACANCY_SETTINGS: VacancySettings = {
  displayMode: 'Active Opening',
  lastUpdated: '2026-09-25T12:00:00Z',
  tabOrder: ['active', 'draft', 'closed', 'no_vacancies'],
};

export const INITIAL_MOCK_VACANCIES: VacancyItem[] = [
  // 1. Active Opening 1 (Example from Section 5)
  {
    id: 'vac-001',
    title: 'IT Officer',
    department: 'Information Technology',
    location: 'Blantyre, Head Office',
    employmentType: 'Full-Time',
    positions: 1,
    closingDate: '2026-10-30',
    publishedAt: '2026-09-25',
    lastUpdated: '2026-09-25',
    status: 'Published',
    orderIndex: 1,
    createdAt: '2026-09-25',
    applicationsCount: 24,
    description: 'Manage and support Polymed SACCO information technology systems, core networks, cybersecurity safeguards, and member digital portals.',
    responsibilities: [
      'Maintain reliable uptime for core banking, server networks, and member digital portals.',
      'Enforce cybersecurity measures, patch management, and strict access controls.',
      'Provide rapid IT troubleshooting support across all branch offices.',
      'Oversee nightly encrypted off-site database backups and failover mechanisms.',
    ],
    requirements: [
      'Bachelor’s Degree in Information Technology, Computer Science, or Systems Engineering.',
      'At least 3 years practical experience managing enterprise networks and banking infrastructure.',
      'Industry certifications (CCNA, CompTIA Security+, MCSE, or CEH) are advantageous.',
    ],
    experience: '3+ years in IT infrastructure or financial systems administration',
    skills: ['Network Security', 'Database Management', 'Core Banking Software', 'Disaster Recovery', 'Helpdesk Support'],
    howToApply: 'Submit your detailed curriculum vitae, cover letter, and copies of academic certificates to recruitment@polymedsacco.mw.',
    contactInformation: 'Human Resources & IT Directorate, Polymed SACCO, P.O. Box 3012, Blantyre | Phone: +265 883 335 340',
    salaryInformation: 'Competitive salary package commensurate with qualifications and SACCO salary scale.',
    benefits: ['Comprehensive Medical Cover', 'SACCO Contributory Pension Scheme', 'Annual Performance Bonus', 'Subsidized Staff Loans'],
    additionalNotes: 'Polymed SACCO is an equal opportunity employer. Only shortlisted candidates will be contacted.',
  },

  // 2. Active Opening 2
  {
    id: 'vac-002',
    title: 'Loans Officer',
    department: 'Credit & Risk',
    location: 'Blantyre, Head Office',
    employmentType: 'Full-Time',
    positions: 2,
    closingDate: '2026-11-15',
    publishedAt: '2026-09-24',
    lastUpdated: '2026-09-24',
    status: 'Published',
    orderIndex: 2,
    createdAt: '2026-09-24',
    applicationsCount: 18,
    description: 'Evaluate member loan applications, conduct thorough credit risk assessments, and ensure compliance with SACCO lending guidelines.',
    responsibilities: [
      'Assess loan applications and evaluate borrower creditworthiness and debt service ratios.',
      'Analyze financial statements, credit bureau ratings, and collateral sufficiency.',
      'Monitor loan portfolio risk exposure and prepare monthly Non-Performing Loan reports.',
      'Participate in Credit Committee appraisal sessions and policy reviews.',
    ],
    requirements: [
      'Bachelor’s Degree in Banking, Finance, Economics, or related quantitative field.',
      'Minimum of 3 years credit analysis experience in a regulated financial institution or SACCO.',
      'Demonstrated understanding of Reserve Bank of Malawi SACCO supervisory guidelines.',
    ],
    experience: '3 years in credit risk assessment or commercial lending',
    skills: ['Financial Analysis', 'Risk Assessment', 'RBM SACCO Regulations', 'Credit Scoring', 'Excel Modeling'],
    howToApply: 'Send your application with the subject "Loans Officer Application" to recruitment@polymedsacco.mw.',
    contactInformation: 'Credit & Risk Directorate, Polymed SACCO Head Office, Blantyre',
    salaryInformation: 'Commensurate with experience and industry benchmarks.',
    benefits: ['Health Insurance', 'Life Cover', 'Staff Loan Facilities', 'Continuous Professional Development'],
    additionalNotes: 'Strict vetting and background checks apply.',
  },

  // 3. Active Opening 3
  {
    id: 'vac-003',
    title: 'Membership Officer',
    department: 'Customer Care & Operations',
    location: 'Lilongwe Branch',
    employmentType: 'Full-Time',
    positions: 1,
    closingDate: '2026-11-20',
    publishedAt: '2026-09-20',
    lastUpdated: '2026-09-20',
    status: 'Published',
    orderIndex: 3,
    createdAt: '2026-09-20',
    applicationsCount: 32,
    description: 'Deliver welcoming, proactive customer assistance, membership onboarding, and query resolution for our growing membership in Lilongwe.',
    responsibilities: [
      'Handle member enquiries across phone, digital channels, and walk-in branch visits.',
      'Facilitate new member registrations, passbook issuances, and savings plan activations.',
      'Guide members on loan product benefits, requirements, and repayment structures.',
      'Maintain an organized enquiries registry with prompt follow-up on unresolved tickets.',
    ],
    requirements: [
      'Diploma or Bachelor’s Degree in Business Administration, Marketing, or Communications.',
      'At least 2 years demonstrated experience in customer relationship management in banking or SACCOs.',
      'Fluency in spoken and written English and Chichewa.',
    ],
    experience: '2+ years customer service experience',
    skills: ['Member Relationship Management', 'Communication', 'Conflict Resolution', 'Front-Office Operations'],
    howToApply: 'Deliver hard copies or email recruitment@polymedsacco.mw.',
    contactInformation: 'Polymed SACCO Lilongwe Branch, City Centre',
    salaryInformation: 'Attractive salary with branch allowances.',
    benefits: ['Medical Insurance', 'Pension', 'Staff Savings Scheme'],
  },

  // 4. Active Opening 4
  {
    id: 'vac-004',
    title: 'Digital Banking Specialist',
    department: 'Information Technology',
    location: 'Blantyre, Head Office',
    employmentType: 'Full-Time',
    positions: 1,
    closingDate: '2026-11-25',
    publishedAt: '2026-09-18',
    lastUpdated: '2026-09-18',
    status: 'Published',
    orderIndex: 4,
    createdAt: '2026-09-18',
    applicationsCount: 15,
    description: 'Drive innovations and member integrations for the Polymed SACCO USSD (*384*55#), Web Member Portal, and mobile app channels.',
    responsibilities: [
      'Coordinate integrations between the core banking system and mobile network operators (Airtel Money, TNM Mpamba).',
      'Track digital transaction performance, query resolution times, and system reliability.',
      'Collaborate with developers to deliver enhancements to mobile member self-service portals.',
    ],
    requirements: [
      'Degree in Computer Science, Software Engineering, or Information Systems.',
      'Proven experience working with fintech APIs, payment gateways, and banking aggregators.',
    ],
    experience: '2-4 years in digital channels, mobile money integrations, or fintech',
    skills: ['API Integrations', 'USSD Systems', 'Fintech Gateways', 'System Auditing', 'SQL'],
    howToApply: 'Email your resume to recruitment@polymedsacco.mw indicating Digital Banking Specialist in the subject line.',
    contactInformation: 'Digital Services Desk, Polymed SACCO',
    salaryInformation: 'Attractive package based on qualifications.',
    benefits: ['Medical Scheme', 'Transport Allowance', 'Pension Scheme'],
  },

  // 5. Draft Vacancy 1
  {
    id: 'vac-005',
    title: 'Finance & Payroll Intern',
    department: 'Finance & Accounting',
    location: 'Blantyre, Head Office',
    employmentType: 'Internship',
    positions: 2,
    closingDate: '2026-11-30',
    lastUpdated: '2026-09-22',
    status: 'Draft',
    orderIndex: 5,
    createdAt: '2026-09-22',
    description: 'Provide administrative and computational support to the finance team in monthly payroll deductions and reconciliations.',
    responsibilities: [
      'Support data capture for member standing orders and employer payroll deductions.',
      'Assist with filing accounting vouchers, invoices, and bank statements.',
      'Perform basic ledger entries and bank reconciliation assistance.',
    ],
    requirements: [
      'Recent graduate with a Degree or Diploma in Accounting or Finance.',
      'Proficiency in Microsoft Excel and computerized accounting concepts.',
    ],
    experience: 'Entry level / recent graduate',
    skills: ['Excel', 'Bookkeeping', 'Attention to Detail'],
    howToApply: 'Draft instructions pending committee approval.',
    contactInformation: 'Finance Department, Polymed SACCO',
  },

  // 6. Draft Vacancy 2
  {
    id: 'vac-006',
    title: 'Operations Assistant',
    department: 'Operations',
    location: 'Mzuzu Branch',
    employmentType: 'Full-Time',
    positions: 1,
    closingDate: '2026-12-15',
    lastUpdated: '2026-09-24',
    status: 'Draft',
    orderIndex: 6,
    createdAt: '2026-09-24',
    description: 'Support daily branch teller transactions, document archiving, and cash handling verification.',
    responsibilities: [
      'Assist teller staff with passbook updates and transaction slip verifications.',
      'Maintain physical and digitized member records in the branch registry.',
    ],
    requirements: [
      'Diploma in Business Administration, Accounting, or Banking.',
    ],
    experience: '1 year banking or office administration experience',
    skills: ['Cash Handling', 'Document Management', 'Customer Etiquette'],
    howToApply: 'Internal draft - not yet open.',
    contactInformation: 'Mzuzu Branch Manager',
  },

  // 7. Closed Vacancy 1
  {
    id: 'vac-007',
    title: 'Senior Loan Recovery Specialist',
    department: 'Credit & Risk',
    location: 'Blantyre, Head Office',
    employmentType: 'Contract',
    positions: 1,
    closingDate: '2026-06-30',
    publishedAt: '2026-05-01',
    lastUpdated: '2026-07-01',
    closedAt: '2026-07-01',
    status: 'Closed',
    orderIndex: 7,
    createdAt: '2026-04-20',
    applicationsCount: 14,
    description: 'Execute recovery strategies for delinquent loan portfolios and negotiate structured settlement arrangements with defaulters.',
    responsibilities: [
      'Manage non-performing loan recoveries and track repayment agreements.',
      'Engage guarantors and employer payroll units for debt recoveries.',
    ],
    requirements: [
      'Bachelor’s Degree in Law, Banking, or Business Administration.',
      '5+ years experience in loan recovery or debt workout in financial institutions.',
    ],
    experience: '5+ years debt workout experience',
    skills: ['Loan Restructuring', 'Legal Recovery', 'Negotiation'],
    howToApply: 'Applications closed on 30 June 2026.',
    contactInformation: 'Credit Directorate, Polymed SACCO',
  },

  // 8. Closed Vacancy 2
  {
    id: 'vac-008',
    title: 'Branch Operations Trainee',
    department: 'Operations',
    location: 'Mzuzu Branch',
    employmentType: 'Full-Time',
    positions: 1,
    closingDate: '2026-05-15',
    publishedAt: '2026-04-01',
    lastUpdated: '2026-05-16',
    closedAt: '2026-05-16',
    status: 'Closed',
    orderIndex: 8,
    createdAt: '2026-03-25',
    applicationsCount: 41,
    description: 'Participate in intensive rotational training across teller operations, savings administration, and member service desks.',
    responsibilities: [
      'Shadow senior branch officers in daily cash handling and reconciliation.',
    ],
    requirements: [
      'Diploma in Banking, Business Studies, or related discipline.',
    ],
    experience: 'Entry level trainee',
    skills: ['Banking Essentials', 'Communication'],
    howToApply: 'Applications closed on 15 May 2026.',
    contactInformation: 'Operations Directorate, Polymed SACCO',
  },

  // 9. Closed Vacancy 3
  {
    id: 'vac-009',
    title: 'Database Administrator',
    department: 'Information Technology',
    location: 'Blantyre, Head Office',
    employmentType: 'Full-Time',
    positions: 1,
    closingDate: '2026-04-10',
    publishedAt: '2026-03-01',
    lastUpdated: '2026-04-11',
    closedAt: '2026-04-11',
    status: 'Closed',
    orderIndex: 9,
    createdAt: '2026-02-20',
    applicationsCount: 19,
    description: 'Oversee relational database performance, automated failovers, replication, and disaster recovery architectures.',
    responsibilities: [
      'Administer SQL server instances and maintain database high availability.',
    ],
    requirements: [
      'BSc in Computer Science or Information Systems with DBA certification.',
    ],
    experience: '4+ years SQL DBA experience',
    skills: ['SQL Server', 'PostgreSQL', 'Replication', 'Backup Management'],
    howToApply: 'Applications closed on 10 April 2026.',
    contactInformation: 'IT Directorate, Polymed SACCO',
  },

  // 10. Closed Vacancy 4
  {
    id: 'vac-010',
    title: 'Chief Executive Officer',
    department: 'Executive / CEO',
    location: 'Blantyre, Head Office',
    employmentType: 'Full-Time',
    positions: 1,
    closingDate: '2026-03-01',
    publishedAt: '2026-01-15',
    lastUpdated: '2026-03-02',
    closedAt: '2026-03-02',
    status: 'Closed',
    orderIndex: 10,
    createdAt: '2026-01-10',
    applicationsCount: 8,
    description: 'Provide visionary leadership, financial stewardship, and strategic management for Polymed SACCO under the guidance of the Board of Directors.',
    responsibilities: [
      'Drive corporate strategy, asset growth, and member value creation.',
    ],
    requirements: [
      'Master’s Degree in Finance, Economics, or Strategic Management; 10+ years senior executive experience.',
    ],
    experience: '10+ years C-suite leadership in financial services',
    skills: ['Strategic Planning', 'Regulatory Governance', 'Executive Leadership'],
    howToApply: 'Position filled by appointment of Board of Directors.',
    contactInformation: 'Board of Directors, Polymed SACCO',
  },

  // 11. Closed Vacancy 5
  {
    id: 'vac-011',
    title: 'Compliance Officer',
    department: 'Internal Audit & Compliance',
    location: 'Blantyre, Head Office',
    employmentType: 'Full-Time',
    positions: 1,
    closingDate: '2026-02-15',
    publishedAt: '2026-01-05',
    lastUpdated: '2026-02-16',
    closedAt: '2026-02-16',
    status: 'Closed',
    orderIndex: 11,
    createdAt: '2026-01-02',
    applicationsCount: 22,
    description: 'Ensure institutional adherence to RBM guidelines, Anti-Money Laundering (AML/CFT) frameworks, and SACCO bylaws.',
    responsibilities: [
      'Monitor statutory returns, risk compliance matrices, and AML suspicious transaction reports.',
    ],
    requirements: [
      'Degree in Law, Finance, or Compliance Certification.',
    ],
    experience: '3+ years financial regulatory compliance',
    skills: ['AML/CFT', 'RBM Guidelines', 'Audit Review'],
    howToApply: 'Applications closed on 15 February 2026.',
    contactInformation: 'Compliance Committee, Polymed SACCO',
  },

  // 12. Closed Vacancy 6
  {
    id: 'vac-012',
    title: 'Marketing & Communications Associate',
    department: 'Customer Care & Operations',
    location: 'Blantyre, Head Office',
    employmentType: 'Full-Time',
    positions: 1,
    closingDate: '2026-01-20',
    publishedAt: '2025-12-10',
    lastUpdated: '2026-01-21',
    closedAt: '2026-01-21',
    status: 'Closed',
    orderIndex: 12,
    createdAt: '2025-12-05',
    applicationsCount: 36,
    description: 'Create member outreach publications, newsletter editorials, AGM notices, and cooperative community campaigns.',
    responsibilities: [
      'Draft promotional collateral for loan campaigns and savings drives.',
    ],
    requirements: [
      'Degree or Diploma in Mass Communications, Journalism, or Public Relations.',
    ],
    experience: '2 years marketing communications',
    skills: ['Content Writing', 'Media Relations', 'Campaign Design'],
    howToApply: 'Applications closed on 20 January 2026.',
    contactInformation: 'Marketing Unit, Polymed SACCO',
  },
];

const STORAGE_KEY_VACANCIES = 'polymed_vacancies_data';
const STORAGE_KEY_SETTINGS = 'polymed_vacancies_settings';
export const VACANCIES_UPDATE_EVENT = 'polymed_vacancies_updated';

// Helper to check if deadline date has passed (end of day comparison)
export function isDatePassed(dateStr: string): boolean {
  if (!dateStr) return false;
  try {
    const targetDate = new Date(dateStr);
    if (isNaN(targetDate.getTime())) return false;
    
    // Set target to end of that day (23:59:59)
    targetDate.setHours(23, 59, 59, 999);
    
    const now = new Date();
    return now.getTime() > targetDate.getTime();
  } catch (e) {
    return false;
  }
}

// Format date into standard human readable string e.g. "30 October 2026"
export function formatClosingDateDisplay(dateStr?: string): string {
  if (!dateStr) return 'Not Specified';
  try {
    if (/[a-zA-Z]/.test(dateStr) && !dateStr.includes('T')) {
      return dateStr;
    }
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  } catch (e) {
    return dateStr;
  }
}

// Convert human date to standard HTML date input value 'YYYY-MM-DD'
export function formatToDateInputValue(dateStr?: string): string {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return '';
    return d.toISOString().split('T')[0];
  } catch (e) {
    return '';
  }
}

// Check if vacancy is strictly active (Published AND Not Closed AND Deadline not passed)
export function isVacancyActive(vacancy: VacancyItem): boolean {
  if (vacancy.status !== 'Published') {
    return false;
  }
  if (isDatePassed(vacancy.closingDate)) {
    return false;
  }
  return true;
}

// Load vacancies with fallback to initial data
export function loadVacanciesFromStorage(): VacancyItem[] {
  try {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEY_VACANCIES);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.sort((a, b) => a.orderIndex - b.orderIndex);
        }
      }
    }
  } catch (e) {
    console.error('Error loading vacancies from storage:', e);
  }
  return INITIAL_MOCK_VACANCIES.slice().sort((a, b) => a.orderIndex - b.orderIndex);
}

// Save vacancies to storage and dispatch cross-tab/cross-component update event
export function saveVacanciesToStorage(items: VacancyItem[]): void {
  try {
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY_VACANCIES, JSON.stringify(items));
      window.dispatchEvent(new CustomEvent(VACANCIES_UPDATE_EVENT, { detail: { items } }));
    }
  } catch (e) {
    console.error('Error saving vacancies to storage:', e);
  }
}

// Load vacancy settings
export function loadVacancySettingsFromStorage(): VacancySettings {
  try {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEY_SETTINGS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.displayMode === 'Active Openings' || parsed.displayMode === 'Automatic') {
          parsed.displayMode = 'Active Opening';
        }
        return parsed;
      }
    }
  } catch (e) {
    console.error('Error loading vacancy settings from storage:', e);
  }
  return INITIAL_MOCK_VACANCY_SETTINGS;
}

// Save vacancy settings
export function saveVacancySettingsToStorage(settings: VacancySettings): void {
  try {
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings));
      window.dispatchEvent(new CustomEvent(VACANCIES_UPDATE_EVENT, { detail: { settings } }));
    }
  } catch (e) {
    console.error('Error saving vacancy settings to storage:', e);
  }
}
