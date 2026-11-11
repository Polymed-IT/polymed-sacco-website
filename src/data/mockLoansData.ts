import { AuditLogEntry } from './mockSystemAdmin';

export type LoanStatus = 'New' | 'Approved' | 'Rejected';

export interface LoanApplicationRecord {
  id: string;
  referenceNumber: string;
  applicantName: string;
  phone: string;
  isMember: 'Yes' | 'No' | 'yes' | 'no';
  isEmployed: 'Yes' | 'No' | 'yes' | 'no';
  loanType: string;
  amountRequested: number;
  repaymentPeriod: number; // in months
  dateSubmitted: string;
  dateApplied?: string;
  dateApproved?: string;
  status: LoanStatus;
  notes?: string;
}

export interface LoanProductRecord {
  id: string;
  productName: string;
  name?: string;
  interestRate: number;
  maxAmount: number;
  repaymentPeriod: number;
  maxRepaymentPeriod?: number;
  status: 'Active' | 'Inactive';
  description?: string;
}

export interface ActiveLoanRecord {
  id: string;
  referenceNumber: string;
  applicant: string;
  applicantName?: string;
  loanType: string;
  amountRequested: number;
  repaymentPeriod: number;
  dateApproved: string;
  status: 'Approved';
  phone?: string;
}

export interface HistoricalMonthSummary {
  monthKey: string; // e.g. '2026-08'
  monthName: string; // e.g. 'August 2026'
  periodLabel: string; // e.g. '1 Aug 2026 – 31 Aug 2026'
  totalApplications: number;
  approved: number;
  rejected: number;
  remainingNew: number;
  applications: LoanApplicationRecord[];
}

// Current Reporting Month: September 2026
export const CURRENT_REPORTING_MONTH = {
  key: '2026-09',
  name: 'September 2026',
  startDate: '1 September 2026',
  currentDate: '1 September 2026',
};

export type LoanDateFilterTab = 'Today' | 'This Week' | 'This Month' | 'Custom Range';

// INITIAL SEPTEMBER 2026 APPLICATIONS (Active New Working Queue)
export const INITIAL_SEPTEMBER_APPLICATIONS: LoanApplicationRecord[] = [
  {
    id: 'PM-LD-20260901-729401',
    referenceNumber: 'PM-LD-20260901-729401',
    applicantName: 'Chimwemwe Gondwe',
    phone: '0999 312 845',
    isMember: 'Yes',
    isEmployed: 'Yes',
    loanType: 'Emergency Loan',
    amountRequested: 500000,
    repaymentPeriod: 12,
    dateSubmitted: '1 September 2026',
    dateApplied: '1 September 2026',
    status: 'New',
  },
  {
    id: 'PM-LD-20260901-638291',
    referenceNumber: 'PM-LD-20260901-638291',
    applicantName: 'Blessings Phiri',
    phone: '0888 456 789',
    isMember: 'Yes',
    isEmployed: 'Yes',
    loanType: 'Somemore Loan',
    amountRequested: 1200000,
    repaymentPeriod: 24,
    dateSubmitted: '1 September 2026',
    dateApplied: '1 September 2026',
    status: 'New',
  },
  {
    id: 'PM-LD-20260901-519283',
    referenceNumber: 'PM-LD-20260901-519283',
    applicantName: 'Tadala Banda',
    phone: '0991 789 012',
    isMember: 'Yes',
    isEmployed: 'Yes',
    loanType: 'Farm Inputs Loan',
    amountRequested: 800000,
    repaymentPeriod: 12,
    dateSubmitted: '1 September 2026',
    dateApplied: '1 September 2026',
    status: 'New',
  },
  {
    id: 'PM-LD-20260901-402918',
    referenceNumber: 'PM-LD-20260901-402918',
    applicantName: 'Kondwani Mwale',
    phone: '0884 123 456',
    isMember: 'Yes',
    isEmployed: 'Yes',
    loanType: 'Business Loan',
    amountRequested: 2500000,
    repaymentPeriod: 36,
    dateSubmitted: '1 September 2026',
    dateApplied: '1 September 2026',
    status: 'New',
  },
  {
    id: 'PM-LD-20260901-310928',
    referenceNumber: 'PM-LD-20260901-310928',
    applicantName: 'Limbani Chirwa',
    phone: '0995 678 901',
    isMember: 'Yes',
    isEmployed: 'Yes',
    loanType: 'Special Enterprise Loan',
    amountRequested: 3000000,
    repaymentPeriod: 36,
    dateSubmitted: '1 September 2026',
    dateApplied: '1 September 2026',
    status: 'New',
  },
];

// HISTORICAL AUGUST 2026 APPLICATIONS (Closed 31 August 2026)
// Exact match to prompt: 42 total = 27 Approved, 11 Rejected, 4 Remaining New
export const AUGUST_2026_APPLICATIONS: LoanApplicationRecord[] = [
  // 4 Remaining New Applications (Latest August)
  {
    id: 'PM-LD-20260831-904128',
    referenceNumber: 'PM-LD-20260831-904128',
    applicantName: 'Thokozani Phiri',
    phone: '0999 123 456',
    isMember: 'Yes',
    isEmployed: 'Yes',
    loanType: 'Emergency Loan',
    amountRequested: 500000,
    repaymentPeriod: 12,
    dateSubmitted: '31 August 2026',
    dateApplied: '31 August 2026',
    status: 'New',
  },
  {
    id: 'PM-LD-20260830-847291',
    referenceNumber: 'PM-LD-20260830-847291',
    applicantName: 'Memory Chirwa',
    phone: '0888 234 567',
    isMember: 'Yes',
    isEmployed: 'Yes',
    loanType: 'Somemore Loan',
    amountRequested: 1500000,
    repaymentPeriod: 24,
    dateSubmitted: '30 August 2026',
    dateApplied: '30 August 2026',
    status: 'New',
  },
  {
    id: 'PM-LD-20260829-629401',
    referenceNumber: 'PM-LD-20260829-629401',
    applicantName: 'Kondwani Banda',
    phone: '0991 345 678',
    isMember: 'Yes',
    isEmployed: 'Yes',
    loanType: 'Farm Inputs Loan',
    amountRequested: 800000,
    repaymentPeriod: 12,
    dateSubmitted: '29 August 2026',
    dateApplied: '29 August 2026',
    status: 'New',
  },
  {
    id: 'PM-LD-20260828-518290',
    referenceNumber: 'PM-LD-20260828-518290',
    applicantName: 'Tadala Mwale',
    phone: '0884 567 890',
    isMember: 'Yes',
    isEmployed: 'Yes',
    loanType: 'Emergency Loan',
    amountRequested: 400000,
    repaymentPeriod: 12,
    dateSubmitted: '28 August 2026',
    dateApplied: '28 August 2026',
    status: 'New',
  },

  // 27 Approved Applications for August 2026
  {
    id: 'PM-LD-20260828-401928',
    referenceNumber: 'PM-LD-20260828-401928',
    applicantName: 'Evelyn Nyirenda',
    phone: '0999 444 333',
    isMember: 'Yes',
    isEmployed: 'Yes',
    loanType: 'Business Loan',
    amountRequested: 2500000,
    repaymentPeriod: 24,
    dateSubmitted: '27 August 2026',
    dateApplied: '27 August 2026',
    dateApproved: '28 August 2026',
    status: 'Approved',
  },
  {
    id: 'PM-LD-20260827-381029',
    referenceNumber: 'PM-LD-20260827-381029',
    applicantName: 'Hastings Chiumia',
    phone: '0888 999 888',
    isMember: 'Yes',
    isEmployed: 'Yes',
    loanType: 'Maziko Loan',
    amountRequested: 10000000,
    repaymentPeriod: 48,
    dateSubmitted: '26 August 2026',
    dateApplied: '26 August 2026',
    dateApproved: '27 August 2026',
    status: 'Approved',
  },
  {
    id: 'PM-LD-20260826-774920',
    referenceNumber: 'PM-LD-20260826-774920',
    applicantName: 'Fyness Kanyenda',
    phone: '0995 123 789',
    isMember: 'Yes',
    isEmployed: 'Yes',
    loanType: 'Somemore Loan',
    amountRequested: 1200000,
    repaymentPeriod: 18,
    dateSubmitted: '25 August 2026',
    dateApplied: '25 August 2026',
    dateApproved: '26 August 2026',
    status: 'Approved',
  },
  {
    id: 'PM-LD-20260825-492019',
    referenceNumber: 'PM-LD-20260825-492019',
    applicantName: 'Andrew Matola',
    phone: '0881 223 344',
    isMember: 'Yes',
    isEmployed: 'Yes',
    loanType: 'Emergency Loan',
    amountRequested: 350000,
    repaymentPeriod: 12,
    dateSubmitted: '24 August 2026',
    dateApplied: '24 August 2026',
    dateApproved: '25 August 2026',
    status: 'Approved',
  },
  {
    id: 'PM-LD-20260824-659102',
    referenceNumber: 'PM-LD-20260824-659102',
    applicantName: 'Bridget Kumwenda',
    phone: '0999 888 777',
    isMember: 'Yes',
    isEmployed: 'Yes',
    loanType: 'Farm Inputs Loan',
    amountRequested: 700000,
    repaymentPeriod: 12,
    dateSubmitted: '23 August 2026',
    dateApplied: '23 August 2026',
    dateApproved: '24 August 2026',
    status: 'Approved',
  },
  {
    id: 'PM-LD-20260823-284910',
    referenceNumber: 'PM-LD-20260823-284910',
    applicantName: 'Josephine Munthali',
    phone: '0888 667 788',
    isMember: 'Yes',
    isEmployed: 'Yes',
    loanType: 'Material Loan',
    amountRequested: 3000000,
    repaymentPeriod: 24,
    dateSubmitted: '22 August 2026',
    dateApplied: '22 August 2026',
    dateApproved: '23 August 2026',
    status: 'Approved',
  },
  {
    id: 'PM-LD-20260822-194029',
    referenceNumber: 'PM-LD-20260822-194029',
    applicantName: 'Davie Kachale',
    phone: '0993 445 566',
    isMember: 'Yes',
    isEmployed: 'Yes',
    loanType: 'Investment Loan',
    amountRequested: 4000000,
    repaymentPeriod: 36,
    dateSubmitted: '21 August 2026',
    dateApplied: '21 August 2026',
    dateApproved: '22 August 2026',
    status: 'Approved',
  },
  {
    id: 'PM-LD-20260821-849201',
    referenceNumber: 'PM-LD-20260821-849201',
    applicantName: 'Zione Msowoya',
    phone: '0884 556 677',
    isMember: 'Yes',
    isEmployed: 'Yes',
    loanType: 'Special Enterprise Loan',
    amountRequested: 6000000,
    repaymentPeriod: 36,
    dateSubmitted: '20 August 2026',
    dateApplied: '20 August 2026',
    dateApproved: '21 August 2026',
    status: 'Approved',
  },
  {
    id: 'PM-LD-20260820-394810',
    referenceNumber: 'PM-LD-20260820-394810',
    applicantName: 'Brighton Mwale',
    phone: '0998 112 233',
    isMember: 'Yes',
    isEmployed: 'Yes',
    loanType: 'Business Loan',
    amountRequested: 3500000,
    repaymentPeriod: 24,
    dateSubmitted: '19 August 2026',
    dateApplied: '19 August 2026',
    dateApproved: '20 August 2026',
    status: 'Approved',
  },
  {
    id: 'PM-LD-20260819-204918',
    referenceNumber: 'PM-LD-20260819-204918',
    applicantName: 'Chisomo Gondwe',
    phone: '0887 223 344',
    isMember: 'Yes',
    isEmployed: 'Yes',
    loanType: 'Emergency Loan',
    amountRequested: 600000,
    repaymentPeriod: 12,
    dateSubmitted: '18 August 2026',
    dateApplied: '18 August 2026',
    dateApproved: '19 August 2026',
    status: 'Approved',
  },
  {
    id: 'PM-LD-20260818-119284',
    referenceNumber: 'PM-LD-20260818-119284',
    applicantName: 'Patrick Chirambo',
    phone: '0995 443 322',
    isMember: 'Yes',
    isEmployed: 'Yes',
    loanType: 'Somemore Loan',
    amountRequested: 2000000,
    repaymentPeriod: 24,
    dateSubmitted: '17 August 2026',
    dateApplied: '17 August 2026',
    dateApproved: '18 August 2026',
    status: 'Approved',
  },
  {
    id: 'PM-LD-20260817-594830',
    referenceNumber: 'PM-LD-20260817-594830',
    applicantName: 'Miriam Nkhoma',
    phone: '0885 998 877',
    isMember: 'Yes',
    isEmployed: 'Yes',
    loanType: 'Farm Inputs Loan',
    amountRequested: 1000000,
    repaymentPeriod: 12,
    dateSubmitted: '16 August 2026',
    dateApplied: '16 August 2026',
    dateApproved: '17 August 2026',
    status: 'Approved',
  },
  {
    id: 'PM-LD-20260816-483920',
    referenceNumber: 'PM-LD-20260816-483920',
    applicantName: 'Chimwemwe Banda',
    phone: '0991 776 655',
    isMember: 'Yes',
    isEmployed: 'Yes',
    loanType: 'Material Loan',
    amountRequested: 4500000,
    repaymentPeriod: 36,
    dateSubmitted: '15 August 2026',
    dateApplied: '15 August 2026',
    dateApproved: '16 August 2026',
    status: 'Approved',
  },
  {
    id: 'PM-LD-20260815-392019',
    referenceNumber: 'PM-LD-20260815-392019',
    applicantName: 'Gift Chiluba',
    phone: '0882 119 988',
    isMember: 'Yes',
    isEmployed: 'Yes',
    loanType: 'Investment Loan',
    amountRequested: 5000000,
    repaymentPeriod: 36,
    dateSubmitted: '14 August 2026',
    dateApplied: '14 August 2026',
    dateApproved: '15 August 2026',
    status: 'Approved',
  },
  {
    id: 'PM-LD-20260814-284910',
    referenceNumber: 'PM-LD-20260814-284910',
    applicantName: 'Enock Kamanga',
    phone: '0994 332 211',
    isMember: 'Yes',
    isEmployed: 'Yes',
    loanType: 'Maziko Loan',
    amountRequested: 12000000,
    repaymentPeriod: 48,
    dateSubmitted: '13 August 2026',
    dateApplied: '13 August 2026',
    dateApproved: '14 August 2026',
    status: 'Approved',
  },
  {
    id: 'PM-LD-20260813-193029',
    referenceNumber: 'PM-LD-20260813-193029',
    applicantName: 'Alice Makawa',
    phone: '0883 445 566',
    isMember: 'Yes',
    isEmployed: 'Yes',
    loanType: 'Emergency Loan',
    amountRequested: 450000,
    repaymentPeriod: 12,
    dateSubmitted: '12 August 2026',
    dateApplied: '12 August 2026',
    dateApproved: '13 August 2026',
    status: 'Approved',
  },
  {
    id: 'PM-LD-20260812-920182',
    referenceNumber: 'PM-LD-20260812-920182',
    applicantName: 'Yamikani Chisi',
    phone: '0997 665 544',
    isMember: 'Yes',
    isEmployed: 'Yes',
    loanType: 'Somemore Loan',
    amountRequested: 1800000,
    repaymentPeriod: 24,
    dateSubmitted: '11 August 2026',
    dateApplied: '11 August 2026',
    dateApproved: '12 August 2026',
    status: 'Approved',
  },
  {
    id: 'PM-LD-20260811-849201',
    referenceNumber: 'PM-LD-20260811-849201',
    applicantName: 'Taonga Gondwe',
    phone: '0889 778 899',
    isMember: 'Yes',
    isEmployed: 'Yes',
    loanType: 'Business Loan',
    amountRequested: 4000000,
    repaymentPeriod: 24,
    dateSubmitted: '10 August 2026',
    dateApplied: '10 August 2026',
    dateApproved: '11 August 2026',
    status: 'Approved',
  },
  {
    id: 'PM-LD-20260810-748291',
    referenceNumber: 'PM-LD-20260810-748291',
    applicantName: 'Stanley Msiska',
    phone: '0992 889 900',
    isMember: 'Yes',
    isEmployed: 'Yes',
    loanType: 'Special Enterprise Loan',
    amountRequested: 8000000,
    repaymentPeriod: 36,
    dateSubmitted: '9 August 2026',
    dateApplied: '9 August 2026',
    dateApproved: '10 August 2026',
    status: 'Approved',
  },
  {
    id: 'PM-LD-20260809-639201',
    referenceNumber: 'PM-LD-20260809-639201',
    applicantName: 'Lillian Chibambo',
    phone: '0886 443 322',
    isMember: 'Yes',
    isEmployed: 'Yes',
    loanType: 'Farm Inputs Loan',
    amountRequested: 900000,
    repaymentPeriod: 12,
    dateSubmitted: '8 August 2026',
    dateApplied: '8 August 2026',
    dateApproved: '9 August 2026',
    status: 'Approved',
  },
  {
    id: 'PM-LD-20260808-528190',
    referenceNumber: 'PM-LD-20260808-528190',
    applicantName: 'Gomezgani Nyirenda',
    phone: '0990 112 244',
    isMember: 'Yes',
    isEmployed: 'Yes',
    loanType: 'Material Loan',
    amountRequested: 3500000,
    repaymentPeriod: 24,
    dateSubmitted: '7 August 2026',
    dateApplied: '7 August 2026',
    dateApproved: '8 August 2026',
    status: 'Approved',
  },
  {
    id: 'PM-LD-20260807-419208',
    referenceNumber: 'PM-LD-20260807-419208',
    applicantName: 'Grace Tembo',
    phone: '0887 554 433',
    isMember: 'Yes',
    isEmployed: 'Yes',
    loanType: 'Emergency Loan',
    amountRequested: 500000,
    repaymentPeriod: 12,
    dateSubmitted: '6 August 2026',
    dateApplied: '6 August 2026',
    dateApproved: '7 August 2026',
    status: 'Approved',
  },
  {
    id: 'PM-LD-20260806-394820',
    referenceNumber: 'PM-LD-20260806-394820',
    applicantName: 'Kelvin Chirambo',
    phone: '0996 778 899',
    isMember: 'Yes',
    isEmployed: 'Yes',
    loanType: 'Investment Loan',
    amountRequested: 6000000,
    repaymentPeriod: 36,
    dateSubmitted: '5 August 2026',
    dateApplied: '5 August 2026',
    dateApproved: '6 August 2026',
    status: 'Approved',
  },
  {
    id: 'PM-LD-20260805-284910',
    referenceNumber: 'PM-LD-20260805-284910',
    applicantName: 'Mercy Mkandawire',
    phone: '0881 998 877',
    isMember: 'Yes',
    isEmployed: 'Yes',
    loanType: 'Somemore Loan',
    amountRequested: 1600000,
    repaymentPeriod: 18,
    dateSubmitted: '4 August 2026',
    dateApplied: '4 August 2026',
    dateApproved: '5 August 2026',
    status: 'Approved',
  },
  {
    id: 'PM-LD-20260804-192039',
    referenceNumber: 'PM-LD-20260804-192039',
    applicantName: 'Richard Phiri',
    phone: '0994 556 677',
    isMember: 'Yes',
    isEmployed: 'Yes',
    loanType: 'Business Loan',
    amountRequested: 4500000,
    repaymentPeriod: 24,
    dateSubmitted: '3 August 2026',
    dateApplied: '3 August 2026',
    dateApproved: '4 August 2026',
    status: 'Approved',
  },
  {
    id: 'PM-LD-20260803-918273',
    referenceNumber: 'PM-LD-20260803-918273',
    applicantName: 'Vanessa Moyo',
    phone: '0888 334 455',
    isMember: 'Yes',
    isEmployed: 'Yes',
    loanType: 'Emergency Loan',
    amountRequested: 300000,
    repaymentPeriod: 6,
    dateSubmitted: '2 August 2026',
    dateApplied: '2 August 2026',
    dateApproved: '3 August 2026',
    status: 'Approved',
  },
  {
    id: 'PM-LD-20260802-839201',
    referenceNumber: 'PM-LD-20260802-839201',
    applicantName: 'Moses Chiumia',
    phone: '0999 776 655',
    isMember: 'Yes',
    isEmployed: 'Yes',
    loanType: 'Maziko Loan',
    amountRequested: 15000000,
    repaymentPeriod: 60,
    dateSubmitted: '1 August 2026',
    dateApplied: '1 August 2026',
    dateApproved: '2 August 2026',
    status: 'Approved',
  },

  // 11 Rejected Applications for August 2026
  {
    id: 'PM-LD-20260827-482910',
    referenceNumber: 'PM-LD-20260827-482910',
    applicantName: 'Victor Phiri',
    phone: '0999 001 122',
    isMember: 'No',
    isEmployed: 'No',
    loanType: 'Business Loan',
    amountRequested: 5000000,
    repaymentPeriod: 24,
    dateSubmitted: '27 August 2026',
    dateApplied: '27 August 2026',
    status: 'Rejected',
  },
  {
    id: 'PM-LD-20260825-920182',
    referenceNumber: 'PM-LD-20260825-920182',
    applicantName: 'Dorothy Kaunda',
    phone: '0888 112 334',
    isMember: 'No',
    isEmployed: 'Yes',
    loanType: 'Emergency Loan',
    amountRequested: 1000000,
    repaymentPeriod: 12,
    dateSubmitted: '25 August 2026',
    dateApplied: '25 August 2026',
    status: 'Rejected',
  },
  {
    id: 'PM-LD-20260822-381920',
    referenceNumber: 'PM-LD-20260822-381920',
    applicantName: 'Levison Manda',
    phone: '0991 998 877',
    isMember: 'Yes',
    isEmployed: 'No',
    loanType: 'Maziko Loan',
    amountRequested: 15000000,
    repaymentPeriod: 48,
    dateSubmitted: '22 August 2026',
    dateApplied: '22 August 2026',
    status: 'Rejected',
  },
  {
    id: 'PM-LD-20260820-759102',
    referenceNumber: 'PM-LD-20260820-759102',
    applicantName: 'Mercy Chiwamba',
    phone: '0882 334 455',
    isMember: 'No',
    isEmployed: 'No',
    loanType: 'Somemore Loan',
    amountRequested: 2000000,
    repaymentPeriod: 18,
    dateSubmitted: '20 August 2026',
    dateApplied: '20 August 2026',
    status: 'Rejected',
  },
  {
    id: 'PM-LD-20260818-649201',
    referenceNumber: 'PM-LD-20260818-649201',
    applicantName: 'Precious Kayira',
    phone: '0995 223 344',
    isMember: 'No',
    isEmployed: 'No',
    loanType: 'Farm Inputs Loan',
    amountRequested: 1500000,
    repaymentPeriod: 12,
    dateSubmitted: '18 August 2026',
    dateApplied: '18 August 2026',
    status: 'Rejected',
  },
  {
    id: 'PM-LD-20260815-538291',
    referenceNumber: 'PM-LD-20260815-538291',
    applicantName: 'Samuel Kalua',
    phone: '0887 889 900',
    isMember: 'No',
    isEmployed: 'Yes',
    loanType: 'Material Loan',
    amountRequested: 6000000,
    repaymentPeriod: 36,
    dateSubmitted: '15 August 2026',
    dateApplied: '15 August 2026',
    status: 'Rejected',
  },
  {
    id: 'PM-LD-20260812-427180',
    referenceNumber: 'PM-LD-20260812-427180',
    applicantName: 'Juliet Mwale',
    phone: '0993 112 233',
    isMember: 'No',
    isEmployed: 'No',
    loanType: 'Investment Loan',
    amountRequested: 8000000,
    repaymentPeriod: 36,
    dateSubmitted: '12 August 2026',
    dateApplied: '12 August 2026',
    status: 'Rejected',
  },
  {
    id: 'PM-LD-20260810-316079',
    referenceNumber: 'PM-LD-20260810-316079',
    applicantName: 'Austin Nyasulu',
    phone: '0884 665 544',
    isMember: 'Yes',
    isEmployed: 'No',
    loanType: 'Special Enterprise Loan',
    amountRequested: 10000000,
    repaymentPeriod: 48,
    dateSubmitted: '10 August 2026',
    dateApplied: '10 August 2026',
    status: 'Rejected',
  },
  {
    id: 'PM-LD-20260807-205968',
    referenceNumber: 'PM-LD-20260807-205968',
    applicantName: 'Catherine Soko',
    phone: '0998 776 655',
    isMember: 'No',
    isEmployed: 'No',
    loanType: 'Business Loan',
    amountRequested: 3000000,
    repaymentPeriod: 24,
    dateSubmitted: '7 August 2026',
    dateApplied: '7 August 2026',
    status: 'Rejected',
  },
  {
    id: 'PM-LD-20260804-194857',
    referenceNumber: 'PM-LD-20260804-194857',
    applicantName: 'Bright Phiri',
    phone: '0886 221 100',
    isMember: 'No',
    isEmployed: 'Yes',
    loanType: 'Emergency Loan',
    amountRequested: 700000,
    repaymentPeriod: 12,
    dateSubmitted: '4 August 2026',
    dateApplied: '4 August 2026',
    status: 'Rejected',
  },
  {
    id: 'PM-LD-20260801-083746',
    referenceNumber: 'PM-LD-20260801-083746',
    applicantName: 'Edith Chawinga',
    phone: '0994 887 766',
    isMember: 'No',
    isEmployed: 'No',
    loanType: 'Somemore Loan',
    amountRequested: 2500000,
    repaymentPeriod: 24,
    dateSubmitted: '1 August 2026',
    dateApplied: '1 August 2026',
    status: 'Rejected',
  },
];

// HISTORICAL JULY 2026 APPLICATIONS (Closed 31 July 2026: Total 38 = 25 Approved, 10 Rejected, 3 Remaining New)
export const JULY_2026_APPLICATIONS: LoanApplicationRecord[] = [
  {
    id: 'PM-LD-20260731-889102',
    referenceNumber: 'PM-LD-20260731-889102',
    applicantName: 'Mwai Kumwenda',
    phone: '0999 556 677',
    isMember: 'Yes',
    isEmployed: 'Yes',
    loanType: 'Emergency Loan',
    amountRequested: 450000,
    repaymentPeriod: 12,
    dateSubmitted: '31 July 2026',
    dateApplied: '31 July 2026',
    status: 'New',
  },
  {
    id: 'PM-LD-20260730-778091',
    referenceNumber: 'PM-LD-20260730-778091',
    applicantName: 'Francis Gondwe',
    phone: '0888 667 788',
    isMember: 'Yes',
    isEmployed: 'Yes',
    loanType: 'Somemore Loan',
    amountRequested: 1200000,
    repaymentPeriod: 18,
    dateSubmitted: '30 July 2026',
    dateApplied: '30 July 2026',
    status: 'New',
  },
  {
    id: 'PM-LD-20260729-667980',
    referenceNumber: 'PM-LD-20260729-667980',
    applicantName: 'Gladys Chirwa',
    phone: '0991 778 899',
    isMember: 'Yes',
    isEmployed: 'Yes',
    loanType: 'Farm Inputs Loan',
    amountRequested: 750000,
    repaymentPeriod: 12,
    dateSubmitted: '29 July 2026',
    dateApplied: '29 July 2026',
    status: 'New',
  },
  // Sample Approved for July
  {
    id: 'PM-LD-20260728-556879',
    referenceNumber: 'PM-LD-20260728-556879',
    applicantName: 'Chimwemwe Mphande',
    phone: '0884 889 900',
    isMember: 'Yes',
    isEmployed: 'Yes',
    loanType: 'Business Loan',
    amountRequested: 3000000,
    repaymentPeriod: 24,
    dateSubmitted: '27 July 2026',
    dateApplied: '27 July 2026',
    dateApproved: '28 July 2026',
    status: 'Approved',
  },
  {
    id: 'PM-LD-20260726-445768',
    referenceNumber: 'PM-LD-20260726-445768',
    applicantName: 'Chikumbutso Banda',
    phone: '0995 990 011',
    isMember: 'Yes',
    isEmployed: 'Yes',
    loanType: 'Material Loan',
    amountRequested: 5000000,
    repaymentPeriod: 36,
    dateSubmitted: '25 July 2026',
    dateApplied: '25 July 2026',
    dateApproved: '26 July 2026',
    status: 'Approved',
  },
  {
    id: 'PM-LD-20260724-334657',
    referenceNumber: 'PM-LD-20260724-334657',
    applicantName: 'Innocent Mwafulirwa',
    phone: '0881 112 233',
    isMember: 'Yes',
    isEmployed: 'Yes',
    loanType: 'Investment Loan',
    amountRequested: 7000000,
    repaymentPeriod: 48,
    dateSubmitted: '23 July 2026',
    dateApplied: '23 July 2026',
    dateApproved: '24 July 2026',
    status: 'Approved',
  },
  {
    id: 'PM-LD-20260720-223546',
    referenceNumber: 'PM-LD-20260720-223546',
    applicantName: 'Arthur Msowoya',
    phone: '0998 223 344',
    isMember: 'No',
    isEmployed: 'No',
    loanType: 'Business Loan',
    amountRequested: 4000000,
    repaymentPeriod: 24,
    dateSubmitted: '20 July 2026',
    dateApplied: '20 July 2026',
    status: 'Rejected',
  },
];

// HISTORICAL JUNE 2026 APPLICATIONS (Closed 30 June 2026: Total 35 = 22 Approved, 9 Rejected, 4 Remaining New)
export const JUNE_2026_APPLICATIONS: LoanApplicationRecord[] = [
  {
    id: 'PM-LD-20260630-112435',
    referenceNumber: 'PM-LD-20260630-112435',
    applicantName: 'Taonga Chawinga',
    phone: '0887 334 455',
    isMember: 'Yes',
    isEmployed: 'Yes',
    loanType: 'Emergency Loan',
    amountRequested: 350000,
    repaymentPeriod: 12,
    dateSubmitted: '30 June 2026',
    dateApplied: '30 June 2026',
    status: 'New',
  },
  {
    id: 'PM-LD-20260628-991324',
    referenceNumber: 'PM-LD-20260628-991324',
    applicantName: 'George Gondwe',
    phone: '0993 445 566',
    isMember: 'Yes',
    isEmployed: 'Yes',
    loanType: 'Somemore Loan',
    amountRequested: 1500000,
    repaymentPeriod: 18,
    dateSubmitted: '28 June 2026',
    dateApplied: '28 June 2026',
    dateApproved: '29 June 2026',
    status: 'Approved',
  },
  {
    id: 'PM-LD-20260625-880213',
    referenceNumber: 'PM-LD-20260625-880213',
    applicantName: 'Stella Msiska',
    phone: '0885 556 677',
    isMember: 'No',
    isEmployed: 'No',
    loanType: 'Business Loan',
    amountRequested: 3500000,
    repaymentPeriod: 24,
    dateSubmitted: '25 June 2026',
    dateApplied: '25 June 2026',
    status: 'Rejected',
  },
];

// Historical Month Summaries
export const HISTORICAL_MONTHS_DATA: HistoricalMonthSummary[] = [
  {
    monthKey: '2026-08',
    monthName: 'August 2026',
    periodLabel: '1 Aug 2026 – 31 Aug 2026',
    totalApplications: 42,
    approved: 27,
    rejected: 11,
    remainingNew: 4,
    applications: AUGUST_2026_APPLICATIONS,
  },
  {
    monthKey: '2026-07',
    monthName: 'July 2026',
    periodLabel: '1 Jul 2026 – 31 Jul 2026',
    totalApplications: 38,
    approved: 25,
    rejected: 10,
    remainingNew: 3,
    applications: JULY_2026_APPLICATIONS,
  },
  {
    monthKey: '2026-06',
    monthName: 'June 2026',
    periodLabel: '1 Jun 2026 – 30 Jun 2026',
    totalApplications: 35,
    approved: 22,
    rejected: 9,
    remainingNew: 4,
    applications: JUNE_2026_APPLICATIONS,
  },
];

// Initial Loan Products
export const INITIAL_LOAN_PRODUCTS: LoanProductRecord[] = [
  {
    id: 'LP-01',
    productName: 'Emergency Loan',
    name: 'Emergency Loan',
    interestRate: 10,
    maxAmount: 1000000,
    repaymentPeriod: 12,
    maxRepaymentPeriod: 12,
    status: 'Active',
    description: 'Fast-track short-term facility designed to assist healthcare members with urgent financial needs.',
  },
  {
    id: 'LP-02',
    productName: 'Somemore Loan',
    name: 'Somemore Loan',
    interestRate: 12,
    maxAmount: 3000000,
    repaymentPeriod: 24,
    maxRepaymentPeriod: 24,
    status: 'Active',
    description: 'Top-up facility allowing members to supplement existing facilities for family and personal milestones.',
  },
  {
    id: 'LP-03',
    productName: 'Ndipushe Loan',
    name: 'Ndipushe Loan',
    interestRate: 8,
    maxAmount: 500000,
    repaymentPeriod: 6,
    maxRepaymentPeriod: 6,
    status: 'Active',
    description: 'Quick-access micro credit for immediate bridging cash needs before month-end payroll.',
  },
  {
    id: 'LP-04',
    productName: 'Farm Inputs Loan',
    name: 'Farm Inputs Loan',
    interestRate: 11,
    maxAmount: 2500000,
    repaymentPeriod: 12,
    maxRepaymentPeriod: 12,
    status: 'Active',
    description: 'Seasonal agricultural support providing seeds, fertilizer, chemicals, and irrigation machinery.',
  },
  {
    id: 'LP-05',
    productName: 'Investment Loan',
    name: 'Investment Loan',
    interestRate: 13,
    maxAmount: 15000000,
    repaymentPeriod: 48,
    maxRepaymentPeriod: 48,
    status: 'Active',
    description: 'Medium to long term capital financing for acquisition of assets, real estate plots, and securities.',
  },
  {
    id: 'LP-06',
    productName: 'Material Loan',
    name: 'Material Loan',
    interestRate: 14,
    maxAmount: 8000000,
    repaymentPeriod: 36,
    maxRepaymentPeriod: 36,
    status: 'Active',
    description: 'Direct financing for building and construction supplies including cement, timber, and roofing.',
  },
  {
    id: 'LP-07',
    productName: 'Special Enterprise Loan',
    name: 'Special Enterprise Loan',
    interestRate: 15,
    maxAmount: 20000000,
    repaymentPeriod: 48,
    maxRepaymentPeriod: 48,
    status: 'Active',
    description: 'Tailored facility for private medical practices, laboratory equipment, pharmacy inventory.',
  },
  {
    id: 'LP-08',
    productName: 'Business Loan',
    name: 'Business Loan',
    interestRate: 16,
    maxAmount: 10000000,
    repaymentPeriod: 36,
    maxRepaymentPeriod: 36,
    status: 'Active',
    description: 'Commercial working capital and expansion finance for member-owned trading businesses.',
  },
  {
    id: 'LP-09',
    productName: 'Maziko Loan',
    name: 'Maziko Loan',
    interestRate: 12.5,
    maxAmount: 25000000,
    repaymentPeriod: 60,
    maxRepaymentPeriod: 60,
    status: 'Active',
    description: 'Long-term foundational mortgage and infrastructure loan for residential home ownership.',
  },
];

// Helper to sort applications NEWEST -> OLDEST
export const sortApplicationsNewestFirst = (apps: LoanApplicationRecord[]): LoanApplicationRecord[] => {
  return [...apps].sort((a, b) => {
    // 1. Sort by reference number or ID descending
    const refA = a.referenceNumber || a.id;
    const refB = b.referenceNumber || b.id;
    return refB.localeCompare(refA);
  });
};

// Date Filter checker
export const isApplicationInDateFilter = (
  app: LoanApplicationRecord,
  dateTab: LoanDateFilterTab,
  customStart?: string,
  customEnd?: string
): boolean => {
  const dateStr = (app.dateSubmitted || app.dateApplied || '').toLowerCase();
  const ref = app.referenceNumber || app.id || '';

  if (dateTab === 'Today') {
    return (
      dateStr.includes('1 sep') ||
      dateStr.includes('1 september') ||
      dateStr.startsWith('2026-09-01') ||
      ref.includes('20260901')
    );
  }

  if (dateTab === 'This Week') {
    return (
      dateStr.includes('sep') ||
      dateStr.includes('september') ||
      ref.includes('202609')
    );
  }

  if (dateTab === 'This Month') {
    return (
      dateStr.includes('sep') ||
      dateStr.includes('september') ||
      ref.includes('202609')
    );
  }

  if (dateTab === 'Custom Range') {
    if (!customStart && !customEnd) return true;

    // Determine comparable date
    let appIso = '';
    const matchRef = ref.match(/(\d{4})(\d{2})(\d{2})/);
    if (matchRef) {
      appIso = `${matchRef[1]}-${matchRef[2]}-${matchRef[3]}`;
    } else {
      appIso = '2026-09-01';
    }

    if (customStart && appIso < customStart) return false;
    if (customEnd && appIso > customEnd) return false;
    return true;
  }

  return true;
};

// Helper to generate new September 2026 application
export const createIncomingSeptemberApplication = (
  applicantName: string,
  phone: string,
  loanType: string,
  amount: number,
  period: number,
  isMember: 'Yes' | 'No' = 'Yes',
  isEmployed: 'Yes' | 'No' = 'Yes'
): LoanApplicationRecord => {
  const randomSuffix = Math.floor(100000 + Math.random() * 900000);
  const ref = `PM-LD-20260901-${randomSuffix}`;
  return {
    id: ref,
    referenceNumber: ref,
    applicantName,
    phone,
    isMember,
    isEmployed,
    loanType,
    amountRequested: amount,
    repaymentPeriod: period,
    dateSubmitted: '1 September 2026',
    dateApplied: '1 September 2026',
    status: 'New',
  };
};

export const initialLoanApplications = INITIAL_SEPTEMBER_APPLICATIONS;
export const initialLoanProducts = INITIAL_LOAN_PRODUCTS;
