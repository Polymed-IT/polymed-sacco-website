export type AccountIllustrationKey =
  | 'ordinary-savings'
  | 'fixed-deposit'
  | 'youth-saver'
  | 'diaspora'
  | 'retirement'
  | 'group'
  | 'sme';

export type LoanIllustrationKey =
  | 'emergency'
  | 'somemore'
  | 'ndiphushe'
  | 'investment'
  | 'maziko'
  | 'business'
  | 'special-enterprise'
  | 'material'
  | 'farm-inputs';

export type SharesIllustrationKey =
  | 'share-capital'
  | 'annual-dividends'
  | 'voluntary-shares'
  | 'fixed-term';

export type CoachingIllustrationKey =
  | 'saving-smart'
  | 'investing-wisely'
  | 'budgeting-planning'
  | 'debt-management';

export interface InfoBarItem {
  label: string;
  value: string;
}

export interface AccountTypeItem {
  id: string;
  number: string;
  title: string;
  description: string;
  illustration: AccountIllustrationKey;
  isPopular?: boolean;
  primaryBars: [InfoBarItem, InfoBarItem];
  expandedBars: InfoBarItem[];
}

export interface AccountTypeSection {
  id: string;
  tabLabel: string;
  title: string;
  description: string;
  accounts: AccountTypeItem[];
}

export interface LoanProductItem {
  id: string;
  number: string;
  title: string;
  description: string;
  illustration: LoanIllustrationKey;
  isPopular?: boolean;
  bars: [InfoBarItem, InfoBarItem];
  expandedBars?: InfoBarItem[];
}

export interface LoanCategorySection {
  id: string;
  tabLabel: string;
  title: string;
  subtitle: string;
  loans: LoanProductItem[];
}

export interface SharesInvestmentItem {
  id: string;
  tabLabel: string;
  title: string;
  panelParagraph: string;
}

export interface FinancialCoachingItem {
  id: string;
  title: string;
  description: string;
  detailedParagraph: string;
  illustration: CoachingIllustrationKey;
}

export const ACCOUNT_TYPES_HEADER = {
  breadcrumbLabel: 'Account Types',
  titlePrefix: 'Explore Our',
  titleHighlight: 'Account Types',
  description:
    'Choose an account that suits your savings goals, lifestyle and financial needs. Polymed SACCO offers a range of accounts for individuals, groups, businesses and members living abroad.',
};

const ORDINARY_SAVINGS_ACCOUNT: AccountTypeItem = {
  id: 'ordinary-savings',
  number: '01',
  title: 'Ordinary Savings Account',
  description:
    'Flexible everyday savings built for regular deposits and anytime withdrawals.',
  illustration: 'ordinary-savings',
  isPopular: true,
  primaryBars: [
    { label: 'Minimum savings:', value: 'MWK 2,000' },
    { label: 'Withdrawals:', value: 'Anytime on demand' },
  ],
  expandedBars: [
    {
      label: 'Interest:',
      value: 'Paid after 30 days at rates set by the Board, up to 10% per annum, subject to change.',
    },
  ],
};

const FIXED_DEPOSIT_ACCOUNT: AccountTypeItem = {
  id: 'fixed-deposit',
  number: '02',
  title: 'Fixed Deposit Account',
  description:
    'Lock away a lump sum for a fixed period to earn predictable annual interest.',
  illustration: 'fixed-deposit',
  primaryBars: [
    { label: 'Minimum deposit:', value: 'MWK 50,000' },
    { label: 'Interest rate:', value: '15% per annum' },
  ],
  expandedBars: [{ label: 'Maturity:', value: 'Monthly' }],
};

const YOUTH_SAVER_ACCOUNT: AccountTypeItem = {
  id: 'youth-saver',
  number: '03',
  title: 'Youth Saver Account',
  description:
    'Helps students and young people build disciplined saving habits from early on.',
  illustration: 'youth-saver',
  primaryBars: [
    { label: 'Minimum opening deposit:', value: 'MWK 1,000' },
    { label: 'Interest rate:', value: '1.5% per month (advertised)' },
  ],
  expandedBars: [
    {
      label: 'Target group:',
      value: 'Students and young people building early savings habits.',
    },
  ],
};

const GROUP_ACCOUNT: AccountTypeItem = {
  id: 'group',
  number: '04',
  title: 'Group Account',
  description:
    'Enables organised groups to pool joint savings and unlock member loan access.',
  illustration: 'group',
  primaryBars: [
    { label: 'Minimum savings:', value: 'MWK 10,000' },
    { label: 'Shares:', value: 'MWK 2,000 per member' },
  ],
  expandedBars: [{ label: 'Loan range per member:', value: 'MWK 300,000–MWK 1 million.' }],
};

export const SME_ACCOUNT_DATA: AccountTypeItem = {
  id: 'sme',
  number: '05',
  title: 'SME Accounts',
  description:
    'Tailored savings and enterprise credit for growing small and micro businesses.',
  illustration: 'sme',
  primaryBars: [
    { label: 'Account types:', value: 'Small & Micro' },
    { label: 'Loan range:', value: 'MWK 3 million–MWK 150 million' },
  ],
  expandedBars: [
    {
      label: 'Small Account:',
      value: 'MWK 20,000 opening fee; loans MWK 3 million–10 million.',
    },
    {
      label: 'Micro Account:',
      value: 'MWK 100,000 shares; MWK 50,000 savings; MWK 700 service fee; loans MWK 11 million–150 million.',
    },
  ],
};

const DIASPORA_ACCOUNT: AccountTypeItem = {
  id: 'diaspora',
  number: '06',
  title: 'Diaspora Account',
  description:
    'Save securely from abroad while maintaining active shares with Polymed SACCO.',
  illustration: 'diaspora',
  primaryBars: [
    { label: 'Opening fee:', value: 'USD 3' },
    { label: 'Minimum shares:', value: 'USD 12' },
  ],
  expandedBars: [{ label: 'Service fee:', value: 'USD 1' }],
};

const RETIREMENT_ACCOUNT: AccountTypeItem = {
  id: 'retirement',
  number: '07',
  title: 'Retirement Account',
  description:
    'Long-term retirement savings with convenient bank and mobile money deposits.',
  illustration: 'retirement',
  primaryBars: [
    { label: 'Minimum contribution:', value: 'MWK 10,000' },
    { label: 'Minimum savings:', value: 'MWK 2,000' },
  ],
  expandedBars: [
    {
      label: 'Deposits & collections:',
      value: 'Via partner banks, TNM Mpamba and Airtel Money.',
    },
  ],
};

export const ACCOUNT_TYPE_SECTIONS: AccountTypeSection[] = [
  {
    id: 'personal-savings',
    tabLabel: 'Savings',
    title: 'Personal Savings Accounts',
    description:
      'Flexible savings options to help individuals save, invest and achieve their financial goals.',
    accounts: [ORDINARY_SAVINGS_ACCOUNT, FIXED_DEPOSIT_ACCOUNT, YOUTH_SAVER_ACCOUNT],
  },
  {
    id: 'group-business',
    tabLabel: 'Group / Business Accounts',
    title: 'Group / Business Accounts',
    description:
      'Savings and financing solutions for groups and businesses to grow together.',
    accounts: [GROUP_ACCOUNT, SME_ACCOUNT_DATA],
  },
  {
    id: 'specialised',
    tabLabel: 'Special Accounts',
    title: 'Special Accounts',
    description:
      'Tailored savings solutions for members abroad and those planning for retirement.',
    accounts: [DIASPORA_ACCOUNT, RETIREMENT_ACCOUNT],
  },
];

export const ACCOUNT_TYPES_GRID: AccountTypeItem[] = [
  ORDINARY_SAVINGS_ACCOUNT,
  FIXED_DEPOSIT_ACCOUNT,
  YOUTH_SAVER_ACCOUNT,
  DIASPORA_ACCOUNT,
  RETIREMENT_ACCOUNT,
  GROUP_ACCOUNT,
];

export const LOAN_PRODUCTS_HEADER = {
  breadcrumbLabel: 'Loan Products',
  titlePrefix: 'Our Loan',
  titleHighlight: 'Products',
  description:
    'Flexible and affordable loan solutions designed to meet your personal, family, agricultural and enterprise financial needs.',
};

const EMERGENCY_LOAN: LoanProductItem = {
  id: 'emergency-loan',
  number: '01',
  title: 'Emergency Loan',
  description:
    'Fast-track short-term credit designed to assist members with urgent personal or family needs.',
  illustration: 'emergency',
  isPopular: true,
  bars: [
    { label: 'Repayment period:', value: 'Up to 12 months' },
    { label: 'Maximum loan:', value: 'Up to MWK 1,000,000' },
  ],
};

const SOMEMORE_LOAN: LoanProductItem = {
  id: 'somemore-loan',
  number: '02',
  title: 'Somemore Loan',
  description:
    'A top-up loan facility allowing eligible members to access additional funds for pressing financial commitments.',
  illustration: 'somemore',
  bars: [
    { label: 'Repayment period:', value: 'Up to 24 months' },
    { label: 'Maximum loan:', value: 'Up to MWK 3,000,000' },
  ],
};

const NDIPHUSHE_LOAN: LoanProductItem = {
  id: 'ndiphushe-loan',
  number: '03',
  title: 'Ndiphushe Loan',
  description:
    'Quick-access micro credit designed to help members meet immediate financial needs.',
  illustration: 'ndiphushe',
  bars: [
    { label: 'Repayment period:', value: 'Up to 6 months' },
    { label: 'Maximum loan:', value: 'Up to MWK 500,000' },
  ],
};

const FARM_INPUTS_LOAN: LoanProductItem = {
  id: 'farm-inputs-loan',
  number: '09',
  title: 'Farm Inputs & Fertilizer Loan',
  description:
    'Seasonal agricultural financing to help members purchase seeds, fertilizer and other essential farming inputs.',
  illustration: 'farm-inputs',
  bars: [
    { label: 'Repayment period:', value: 'Up to 12 months' },
    { label: 'Maximum loan:', value: 'Up to MWK 2,500,000' },
  ],
};

const INVESTMENT_LOAN: LoanProductItem = {
  id: 'investment-loan',
  number: '04',
  title: 'Investment Loan',
  description:
    'Financing for acquiring productive assets, land and other investments that support long-term financial growth.',
  illustration: 'investment',
  bars: [
    { label: 'Repayment period:', value: 'Up to 48 months' },
    { label: 'Maximum loan:', value: 'Up to MWK 15,000,000' },
  ],
};

const BUSINESS_LOAN: LoanProductItem = {
  id: 'business-loan',
  number: '06',
  title: 'Business Loan',
  description:
    'Commercial financing designed to support business operations, working capital and enterprise expansion.',
  illustration: 'business',
  bars: [
    { label: 'Repayment period:', value: 'Up to 36 months' },
    { label: 'Maximum loan:', value: 'Up to MWK 10,000,000' },
  ],
};

const SPECIAL_ENTERPRISE_LOAN: LoanProductItem = {
  id: 'special-enterprise-loan',
  number: '07',
  title: 'Special Enterprise Loan',
  description:
    'Tailored financing for private practices, equipment purchases and specialised enterprise development.',
  illustration: 'special-enterprise',
  bars: [
    { label: 'Repayment period:', value: 'Up to 48 months' },
    { label: 'Maximum loan:', value: 'Up to MWK 20,000,000' },
  ],
};

const MATERIAL_LOAN: LoanProductItem = {
  id: 'material-loan',
  number: '08',
  title: 'Material Loan',
  description:
    'Financing for building and construction materials, including cement, timber and roofing supplies.',
  illustration: 'material',
  bars: [
    { label: 'Repayment period:', value: 'Up to 36 months' },
    { label: 'Maximum loan:', value: 'Up to MWK 8,000,000' },
  ],
};

const MAZIKO_LOAN: LoanProductItem = {
  id: 'maziko-loan',
  number: '05',
  title: 'Maziko Loan',
  description:
    'Long-term financing designed to support home ownership, property development and major personal projects.',
  illustration: 'maziko',
  bars: [
    { label: 'Repayment period:', value: 'Up to 60 months' },
    { label: 'Maximum loan:', value: 'Up to MWK 25,000,000' },
  ],
};

export const LOAN_CATEGORY_SECTIONS: LoanCategorySection[] = [
  {
    id: 'short-term-loans',
    tabLabel: 'Short-Term Loans',
    title: 'Short-Term Loans',
    subtitle:
      'Flexible short-term financing designed to help members meet urgent personal, family and immediate financial needs with Polymed SACCO.',
    loans: [EMERGENCY_LOAN, SOMEMORE_LOAN, NDIPHUSHE_LOAN],
  },
  {
    id: 'long-term-loans',
    tabLabel: 'Long-Term Loans',
    title: 'Long-Term Loans',
    subtitle:
      'Extended financing designed to support long-term investments, home ownership, property development and major personal projects.',
    loans: [INVESTMENT_LOAN, MAZIKO_LOAN],
  },
  {
    id: 'business-agricultural-loans',
    tabLabel: 'Business & Agricultural Loans',
    title: 'Business & Agricultural Loans',
    subtitle:
      'Affordable financing solutions for business operations, enterprise growth, construction materials and seasonal farming inputs.',
    loans: [BUSINESS_LOAN, SPECIAL_ENTERPRISE_LOAN, MATERIAL_LOAN, FARM_INPUTS_LOAN],
  },
];

export const LOAN_PRODUCTS_DATA: LoanProductItem[] = [
  EMERGENCY_LOAN,
  SOMEMORE_LOAN,
  NDIPHUSHE_LOAN,
  INVESTMENT_LOAN,
  MAZIKO_LOAN,
  BUSINESS_LOAN,
  SPECIAL_ENTERPRISE_LOAN,
  MATERIAL_LOAN,
  FARM_INPUTS_LOAN,
];

export const LOAN_DOCUMENTED_FEES_SUMMARY = {
  processingFee: '4.5%',
  recoveryFee: '4.5%',
  sharesRecoveryFee: '10%',
  eligibilityNotice:
    'Loan facilities are open to eligible Ordinary Members only. Youth Saver members are not eligible.',
};

export const SHARES_INVESTMENT_HEADER = {
  breadcrumbLabel: 'Shares & Investment',
  titlePrefix: 'Shares &',
  titleHighlight: 'Investment',
  description:
    'Grow your wealth and enjoy long-term financial benefits with Polymed SACCO. Build your shareholding, earn returns and invest in your financial future.',
};

export const SHARES_SECTION_INTRO = {
  title: 'Investment & Share Options',
  subtitle:
    'Explore flexible ways to build your member equity, earn annual returns and grow long-term financial security with Polymed SACCO.',
};

export const SHARES_INVESTMENT_DATA: SharesInvestmentItem[] = [
  {
    id: 'share-capital',
    tabLabel: 'Share Capital',
    title: 'Membership Share Capital',
    panelParagraph:
      'Share capital represents your permanent equity ownership in Polymed SACCO and unlocks access to member benefits and loan facilities. Ordinary members maintain minimum shares in line with SACCO bylaws, with Diaspora members starting from USD 12 in minimum shares. Keeping your share account active strengthens your voice in the cooperative and supports your borrowing eligibility.',
  },
  {
    id: 'dividends',
    tabLabel: 'Dividends',
    title: 'Annual Dividends on Shares',
    panelParagraph:
      'Members share in Polymed SACCO’s annual financial surplus through dividends paid on their paid-up share capital. Dividend rates are recommended each year by the Board from audited financial results and approved by members at the Annual General Meeting. Holding a stronger share balance throughout the year increases the return you receive whenever dividends are declared.',
  },
  {
    id: 'additional-shares',
    tabLabel: 'Additional Shares',
    title: 'Additional & Redeemable Shares',
    panelParagraph:
      'You can add voluntary shares alongside your regular monthly savings to build your equity stake and increase your borrowing capacity. During loan appraisal, a 10% shares recovery contribution helps expand your shareholding alongside your loan facility. Any redemption of voluntary shares remains subject to SACCO liquidity rules and clearance of active loan or guarantor obligations.',
  },
  {
    id: 'term-investments',
    tabLabel: 'Term Investments',
    title: 'Fixed Deposit & Term Investments',
    panelParagraph:
      'Term investments allow registered members to place a lump sum from MWK 50,000 for a defined period and earn 15% interest per annum with monthly maturity options. This provides a predictable, steady way to grow surplus funds without taking speculative market risk. Specific placement terms and withdrawal conditions are confirmed when you open your fixed deposit.',
  },
];

export const FINANCIAL_COACHING_HEADER = {
  breadcrumbLabel: 'Financial Coaching',
  titlePrefix: 'Explore Our',
  titleHighlight: 'Financial Coaching',
  description:
    'Practical guidance, tools and learning resources to help you save, budget, invest and make informed financial decisions for a secure future.',
};

export const FINANCIAL_COACHING_DATA: FinancialCoachingItem[] = [
  {
    id: 'saving-smart',
    title: 'Saving Smart',
    description:
      'Build a consistent savings habit and set realistic targets for everyday security and future needs.',
    detailedParagraph:
      'Get practical guidance on building a consistent savings habit, setting realistic goals and managing your money better for financial security and future needs. By pairing regular payroll or monthly contributions with dedicated accounts such as Ordinary Savings, Youth Saver, or Fixed Deposit plans, you can steadily build an emergency reserve and prepare for major family commitments without financial stress.',
    illustration: 'saving-smart',
  },
  {
    id: 'investing-wisely',
    title: 'Investing Wisely',
    description:
      'Understand investment options and grow your wealth over time.',
    detailedParagraph:
      'Learn how cooperative shareholdings, fixed-term deposits, and long-term asset planning work together to build sustainable wealth over time. Our coaching walks you through evaluating time horizons, understanding how annual AGM dividends complement interest-bearing deposits, and allocating surplus funds toward productive, goal-aligned investments.',
    illustration: 'investing-wisely',
  },
  {
    id: 'budgeting-planning',
    title: 'Budgeting & Planning',
    description:
      'Manage your income, expenses and set realistic financial goals.',
    detailedParagraph:
      'Develop practical monthly spending plans that balance household essentials, regular savings commitments, and upcoming obligations such as school fees or agricultural inputs. Structured budgeting helps salaried professionals, groups, and small business owners track cash flow accurately and stay prepared for both planned milestones and unexpected costs.',
    illustration: 'budgeting-planning',
  },
  {
    id: 'debt-management',
    title: 'Debt Management',
    description:
      'Make informed borrowing decisions and stay in control of your loans.',
    detailedParagraph:
      'Make informed borrowing decisions by matching loan amounts and repayment periods comfortably to your net monthly income. Understanding reducing-balance schedules, processing and recovery fees, and guarantor obligations helps you use credit purposefully, meet instalments on time, and protect your long-term financial wellbeing.',
    illustration: 'debt-management',
  },
];
