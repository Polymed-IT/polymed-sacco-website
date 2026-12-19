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
    'For emergencies, at 4.5% reducing balance interest and a 4.5% administration fee.',
  illustration: 'emergency',
  isPopular: true,
  bars: [
    { label: 'Repayment period:', value: 'Up to 10 months' },
    { label: 'Maximum loan:', value: '80% of shares,\nup to MWK 1,000,000' },
  ],
};

const NDIPHUSHE_LOAN: LoanProductItem = {
  id: 'ndiphushe-loan',
  number: '02',
  title: 'Ndiphushe Loan',
  description:
    'Quick-access funds, processed and paid on the same day, at 4.5% reducing balance interest.',
  illustration: 'ndiphushe',
  bars: [
    { label: 'Repayment period:', value: 'Up to 4 months' },
    {
      label: 'Maximum loan:',
      value: 'Up to K500,000,\nlimited to 3 times shares.',
    },
  ],
};

const SOMEMORE_LOAN: LoanProductItem = {
  id: 'somemore-loan',
  number: '03',
  title: 'Somemore Loan',
  description:
    'Top-up credit for eligible members with existing loans, based on available payroll capacity.',
  illustration: 'somemore',
  bars: [
    { label: 'Repayment period:', value: '1–2 months' },
    {
      label: 'Maximum loan:',
      value: 'Equal to shares below K200,000,\notherwise up to K200,000.',
    },
  ],
};

const MATERIAL_LOAN: LoanProductItem = {
  id: 'material-loan',
  number: '04',
  title: 'Material Loan',
  description:
    'Goods such as phones and mattresses, or cash equivalent, at 4.5% reducing balance.',
  illustration: 'material',
  bars: [
    { label: 'Repayment period:', value: 'Up to 10 months' },
    { label: 'Maximum loan:', value: 'Total loans limited\nto 3 times shares' },
  ],
  expandedBars: [
    { label: 'Interest rate:', value: '4.5% reducing balance' },
    { label: 'Administration fee:', value: '4.5%' },
  ],
};

const FERTILIZER_LOAN: LoanProductItem = {
  id: 'fertilizer-loan',
  number: '05',
  title: 'Fertilizer Loan',
  description:
    'Cash equivalent of fertilizer market price; 20% interest on amount applied.',
  illustration: 'farm-inputs',
  bars: [
    { label: 'Repayment period:', value: 'Up to 6 months' },
    { label: 'Maximum loan:', value: 'Based on the market price\nof fertilizer.' },
  ],
  expandedBars: [
    { label: 'Interest rate:', value: '20% of the amount applied for' },
    { label: 'Administration fee:', value: 'None' },
  ],
};

const PROMOTIONAL_LOANS: LoanProductItem = {
  id: 'promotional-loans',
  number: '06',
  title: 'Promotional Loans',
  description:
    'Special loan offers available following management and Board approval.',
  illustration: 'somemore',
  bars: [
    { label: 'Repayment period:', value: 'Depends on the promotion.' },
    { label: 'Maximum loan:', value: 'K100,000 to K3,000,000' },
  ],
  expandedBars: [
    { label: 'Interest rate:', value: '4%' },
    {
      label: 'Shares transfer:',
      value: '10% of the applied amount is transferred to the shares account.',
    },
    {
      label: 'Minimum monthly contributions:',
      value:
        'K10,000 for loans up to K500,000.\nK15,000 for K500,001 to K1,000,000.\nK20,000 for K1,000,001 to K3,000,000.',
    },
    {
      label: 'Special terms:',
      value: 'Special terms may apply to selected institutions.',
    },
  ],
};

const INVESTMENT_LOAN: LoanProductItem = {
  id: 'investment-loan',
  number: '07',
  title: 'Investment Loan',
  description:
    'Personal welfare financing at 4.5% reducing balance interest.',
  illustration: 'investment',
  bars: [
    { label: 'Repayment period:', value: 'Up to 30 months' },
    { label: 'Maximum loan:', value: 'Depends on employer\ncategory (A–E).' },
  ],
  expandedBars: [
    {
      label: 'Employer category limits:',
      value:
        'A: According to repayment capacity.\nB: 2.5 times shares.\nC: 2 times shares.\nD: 1.5 times shares.\nE: 1 time shares.',
    },
    { label: 'Administration fee:', value: '4.5%' },
  ],
};

const SPECIAL_ENTERPRISE_LOAN: LoanProductItem = {
  id: 'special-enterprise-loan',
  number: '08',
  title: 'Special Enterprise Loan',
  description:
    'Financing for property, business start-ups and motor vehicles at 4.5% interest.',
  illustration: 'special-enterprise',
  bars: [
    { label: 'Repayment period:', value: 'Up to 36 months' },
    { label: 'Maximum loan:', value: 'Up to 3 times shares' },
  ],
  expandedBars: [
    {
      label: 'Additional conditions:',
      value:
        'At least K1,000,000 in shares held for 3 months or more.\nAnother loan is allowed only after 25% of the existing loan is repaid.',
    },
    { label: 'Administration fee:', value: '4.5%' },
  ],
};

const MAZIKO_LOAN: LoanProductItem = {
  id: 'maziko-loan',
  number: '09',
  title: 'Maziko Loan',
  description:
    'Financing provided at once, at 4.5% reducing balance interest.',
  illustration: 'maziko',
  bars: [
    { label: 'Repayment period:', value: 'Up to 48 months' },
    { label: 'Maximum loan:', value: 'Up to 2.5 times shares' },
  ],
  expandedBars: [{ label: 'Administration fee:', value: '4.5%' }],
};

const FARM_INPUTS_LOAN: LoanProductItem = {
  id: 'farm-inputs-loan',
  number: '10',
  title: 'Farm Inputs Loan',
  description:
    'Financing for fertilizer, pesticides and seeds at 4.5% reducing balance interest.',
  illustration: 'farm-inputs',
  bars: [
    { label: 'Repayment period:', value: 'Up to 6 months' },
    {
      label: 'Maximum loan:',
      value: 'Existing members: K1,000,000;\nnew members: K500,000.',
    },
  ],
  expandedBars: [
    {
      label: 'Additional condition:',
      value:
        'For new members in employer categories B, C and D, 10% of the applied amount is transferred to the shares account.',
    },
    { label: 'Administration fee:', value: '4.5%' },
  ],
};

const BUSINESS_LOAN: LoanProductItem = {
  id: 'business-loan',
  number: '11',
  title: 'Business Loan',
  description: 'Financing for registered businesses at 5% interest.',
  illustration: 'business',
  bars: [
    { label: 'Repayment period:', value: 'Up to 24 months' },
    { label: 'Maximum loan:', value: 'Up to 3 times shares' },
  ],
  expandedBars: [
    {
      label: 'Additional conditions:',
      value:
        'Registered business only, with a business account and at least K1,000,000 in shares held for 3 months or more.',
    },
    { label: 'Administration fee:', value: '4.5%' },
  ],
};

const GROUP_LOAN: LoanProductItem = {
  id: 'group-loan',
  number: '12',
  title: 'Group Loan',
  description:
    'Financing for groups of up to 10 members at 5% reducing balance interest.',
  illustration: 'business',
  bars: [
    {
      label: 'Repayment period:',
      value: 'New groups: 6 months;\nrepeat groups: 10 months.',
    },
    {
      label: 'Maximum loan:',
      value: 'New groups: K3,000,000;\nrepeat groups: K6,000,000.',
    },
  ],
  expandedBars: [
    {
      label: 'Per-member limits:',
      value: 'K300,000 for new groups and K600,000 for repeat groups.',
    },
    { label: 'Administration fee:', value: '4.5%' },
  ],
};

export const LOAN_CATEGORY_SECTIONS: LoanCategorySection[] = [
  {
    id: 'short-term-loans',
    tabLabel: 'Short-Term Loans',
    title: 'Short-Term Loans',
    subtitle:
      'Flexible short-term financing for urgent personal needs, essential goods, seasonal fertilizer purchases and approved promotional offers with Polymed SACCO.',
    loans: [
      EMERGENCY_LOAN,
      NDIPHUSHE_LOAN,
      SOMEMORE_LOAN,
      MATERIAL_LOAN,
      FERTILIZER_LOAN,
      PROMOTIONAL_LOANS,
    ],
  },
  {
    id: 'long-term-loans',
    tabLabel: 'Long-Term Loans',
    title: 'Long-Term Loans',
    subtitle:
      'Extended financing designed to support long-term investments, special enterprise development, home ownership and major personal projects.',
    loans: [INVESTMENT_LOAN, SPECIAL_ENTERPRISE_LOAN, MAZIKO_LOAN],
  },
  {
    id: 'business-agricultural-loans',
    tabLabel: 'Business & Agricultural Loans',
    title: 'Business & Agricultural Loans',
    subtitle:
      'Affordable financing solutions for farm inputs, business operations, enterprise expansion and registered member groups.',
    loans: [FARM_INPUTS_LOAN, BUSINESS_LOAN, GROUP_LOAN],
  },
];

export const LOAN_PRODUCTS_DATA: LoanProductItem[] = [
  EMERGENCY_LOAN,
  NDIPHUSHE_LOAN,
  SOMEMORE_LOAN,
  MATERIAL_LOAN,
  FERTILIZER_LOAN,
  PROMOTIONAL_LOANS,
  INVESTMENT_LOAN,
  SPECIAL_ENTERPRISE_LOAN,
  MAZIKO_LOAN,
  FARM_INPUTS_LOAN,
  BUSINESS_LOAN,
  GROUP_LOAN,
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
