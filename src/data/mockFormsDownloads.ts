export type FormDocumentCategory =
  | 'Membership'
  | 'KYC'
  | 'Loans'
  | 'Mobile Banking'
  | 'Other';

export type FormDocumentStatus = 'Active' | 'Draft' | 'Archived';

export interface FormDocumentItem {
  id: string;
  name: string;
  category: FormDocumentCategory;
  fileType: 'PDF' | 'DOCX' | 'XLSX' | 'ZIP';
  dateUpdated: string;
  status: FormDocumentStatus;
  fileSize: string;
  downloadsCount: number;
  description: string;
  displayOrder: number;
  fileUrl?: string;
}

export const INITIAL_MOCK_FORM_DOCUMENTS: FormDocumentItem[] = [
  {
    id: 'doc-001',
    name: 'Polymed_SACCO_Membership_Application_Form_2026.pdf',
    category: 'Membership',
    fileType: 'PDF',
    dateUpdated: '2026-02-10',
    status: 'Active',
    fileSize: '485 KB',
    downloadsCount: 1420,
    displayOrder: 1,
    description: 'Official application form for individual healthcare and civil service membership registration.',
  },
  {
    id: 'doc-002',
    name: 'Polymed_Member_KYC_Verification_Form.pdf',
    category: 'KYC',
    fileType: 'PDF',
    dateUpdated: '2026-02-08',
    status: 'Active',
    fileSize: '310 KB',
    downloadsCount: 980,
    displayOrder: 2,
    description: 'Know Your Customer (KYC) compliance document for identity and residential address verification.',
  },
  {
    id: 'doc-003',
    name: 'Emergency_Loan_Application_and_Agreement.pdf',
    category: 'Loans',
    fileType: 'PDF',
    dateUpdated: '2026-02-15',
    status: 'Active',
    fileSize: '540 KB',
    downloadsCount: 2310,
    displayOrder: 3,
    description: 'Fast-track emergency loan application form with guarantor and payroll deduction commitment.',
  },
  {
    id: 'doc-004',
    name: 'Development_and_Business_Loan_Form.pdf',
    category: 'Loans',
    fileType: 'PDF',
    dateUpdated: '2026-01-28',
    status: 'Active',
    fileSize: '620 KB',
    downloadsCount: 1150,
    displayOrder: 4,
    description: 'Major development credit facility application with project budget and collateral declaration schedules.',
  },
  {
    id: 'doc-005',
    name: 'Mobile_Banking_USSD_and_App_Registration_Form.pdf',
    category: 'Mobile Banking',
    fileType: 'PDF',
    dateUpdated: '2026-02-12',
    status: 'Active',
    fileSize: '390 KB',
    downloadsCount: 1840,
    displayOrder: 5,
    description: 'Mobile banking subscriber enrolment agreement and SIM card binding request form.',
  },
  {
    id: 'doc-006',
    name: 'Mobile_PIN_Reset_and_Account_Unlock_Affidavit.docx',
    category: 'Mobile Banking',
    fileType: 'DOCX',
    dateUpdated: '2026-02-01',
    status: 'Active',
    fileSize: '175 KB',
    downloadsCount: 620,
    displayOrder: 6,
    description: 'Security declaration for remote mobile banking PIN recovery and device authorization.',
  },
  {
    id: 'doc-007',
    name: 'Polymed_SACCO_Bylaws_and_Governance_Charter.pdf',
    category: 'Other',
    fileType: 'PDF',
    dateUpdated: '2025-11-20',
    status: 'Active',
    fileSize: '1.2 MB',
    downloadsCount: 750,
    displayOrder: 7,
    description: 'Official society constitution, member rights, annual dividend distribution rules, and code of conduct.',
  },
  {
    id: 'doc-008',
    name: 'Annual_Financial_Audited_Report_2025.pdf',
    category: 'Other',
    fileType: 'PDF',
    dateUpdated: '2026-01-15',
    status: 'Active',
    fileSize: '2.8 MB',
    downloadsCount: 1640,
    displayOrder: 8,
    description: 'Audited financial statements and dividend recommendations approved by the Board of Directors.',
  },
];
