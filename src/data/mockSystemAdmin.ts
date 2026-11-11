export interface StaffMember {
  id: string;
  name: string;
  username: string;
  email: string;
  department: 'IT' | 'Loans' | 'Membership' | 'Operations' | 'CEO';
  role: string;
  accountStatus: 'Active' | 'Locked' | 'Disabled';
  passwordStatus?: 'Temporary Password' | 'Password Set';
  temporaryPassword?: string; // only stored temporarily in memory/mock for initial reveal
  lastLogin: string;
  accountCreated: string;
  failedLoginAttempts: number;
  phone?: string;
  notes?: string;
}

export type RoleCategoryFilter = 'All' | 'IT Super Admin' | 'Manager' | 'Officer' | 'CEO';

export interface AuditLogEntry {
  id: string;
  date: string; // e.g. '20 Aug 2026'
  time: string; // e.g. '10:45'
  timestamp: string; // ISO
  user: string;
  userEmail: string;
  department: 'IT' | 'Loans' | 'Membership' | 'Operations' | 'CEO';
  category: 'Logins' | 'Login Attempts' | 'Account Changes' | 'Password & Security' | 'Sessions' | 'System Changes';
  action: string;
  affectedItem: string;
  ipAddress?: string;
  device?: string;
  result?: 'Successful' | 'Failed' | 'Locked' | 'Warning' | 'Applied';
  reason?: string;
  attemptNumber?: number;
  sessionStatus?: 'Active' | 'Ended' | 'Timed Out' | 'Terminated';
  previousValue?: string;
  newValue?: string;
  details?: string;
}

export interface DataRetentionSettings {
  operationalRetentionMonths: 1 | 2 | 3 | 6 | 12; // default 3
  auditRetentionMonths: 3 | 6 | 12; // default 6
  currentReportingPeriod: string; // '2026-08'
  currentMonthName: string; // 'August 2026'
  status: 'Active';
  lastCleanupDate?: string;
}

export interface MonthlyReportSummary {
  reportingPeriod: string; // 'YYYY-MM'
  monthName: string; // 'August 2026'
  month: number;
  year: number;
  mobileBanking: {
    newQueries: number;
    resolved: number;
    pending: number;
  };
  website: {
    articlesPublished: number;
    websiteUpdates: number;
  };
  security: {
    successfulLogins: number;
    failedAttempts: number;
    lockedAccounts: number;
  };
  isCurrentMonth?: boolean;
}

export interface SystemSettingsState {
  general: {
    systemName: string;
    systemStatus: 'Operational' | 'Maintenance' | 'Degraded';
    timezone: string;
    organizationName: string;
    supportEmail: string;
    version: string;
    environment: string;
  };
  security: {
    failedLoginThreshold: number;
    accountLockoutEnabled: boolean;
    auditLoggingEnabled: boolean;
    twoFactorEnforced: boolean;
    maxConcurrentSessions: string; // '1' | '2' | '3' | '5' | 'Unlimited'
    passwordComplexity: string;
    sessionEncryption: string;
  };
  session: {
    autoLogoutEnabled: boolean;
    inactivityTimeoutMinutes: 1 | 2 | 3 | 4 | 5 | number; // ONLY 1, 2, 3, 4, 5 (default 1)
    idleWarningMinutes: number; // 1, 2, 3, 5
    singleSessionPerUser: boolean;
  };
  retention: DataRetentionSettings;
}

export interface ReportTimeMetric {
  totalLogins: number;
  failedLoginAttempts: number;
  lockedAccounts: number;
  accountChanges: number;
  securityEvents: number;
  mobileBankingQueries: number;
  websiteChanges: number;
}

// Initial Mock Staff Members
export const INITIAL_MOCK_STAFF: StaffMember[] = [
  {
    id: 'STF-001',
    name: 'Alex Phiri',
    username: 'alex.phiri',
    email: 'admin@polymedsacco.mw',
    department: 'IT',
    role: 'IT Super Admin',
    accountStatus: 'Active',
    passwordStatus: 'Password Set',
    lastLogin: '20 Aug 2026, 11:15',
    accountCreated: '12 Jan 2024',
    failedLoginAttempts: 0,
    phone: '+265 999 123 456',
    notes: 'Primary digital infrastructure & portal administrator.',
  },
  {
    id: 'STF-002',
    name: 'Chikondi Banda',
    username: 'chikondi.banda',
    email: 'loans@polymedsacco.mw',
    department: 'Loans',
    role: 'Loans Manager',
    accountStatus: 'Active',
    passwordStatus: 'Password Set',
    lastLogin: '20 Aug 2026, 10:20',
    accountCreated: '15 Mar 2024',
    failedLoginAttempts: 0,
    phone: '+265 888 234 567',
    notes: 'Manages credit portfolio, loan appraisals and disbursement schedules.',
  },
  {
    id: 'STF-003',
    name: 'Chifundo Mwale',
    username: 'chifundo.mwale',
    email: 'membership@polymedsacco.mw',
    department: 'Membership',
    role: 'Membership Officer',
    accountStatus: 'Active',
    passwordStatus: 'Password Set',
    lastLogin: '20 Aug 2026, 09:45',
    accountCreated: '04 Feb 2024',
    failedLoginAttempts: 0,
    phone: '+265 991 345 678',
    notes: 'Handles member onboarding, share capital verification and KYC audits.',
  },
  {
    id: 'STF-004',
    name: 'Tawonga Nyirenda',
    username: 'tawonga.nyirenda',
    email: 'operations@polymedsacco.mw',
    department: 'Operations',
    role: 'Operations Lead',
    accountStatus: 'Active',
    passwordStatus: 'Password Set',
    lastLogin: '20 Aug 2026, 08:30',
    accountCreated: '10 May 2024',
    failedLoginAttempts: 0,
    phone: '+265 882 456 789',
    notes: 'Supervises branch daily settlements, treasury and teller cash flows.',
  },
  {
    id: 'STF-005',
    name: 'Dr. Hastings Tembo',
    username: 'hastings.tembo',
    email: 'ceo@polymedsacco.mw',
    department: 'CEO',
    role: 'Chief Executive Officer',
    accountStatus: 'Active',
    passwordStatus: 'Password Set',
    lastLogin: '19 Aug 2026, 16:50',
    accountCreated: '01 Jan 2024',
    failedLoginAttempts: 0,
    phone: '+265 999 567 890',
    notes: 'Executive oversight, strategic growth and regulatory compliance.',
  },
  {
    id: 'STF-006',
    name: 'Grace Chirwa',
    username: 'grace.chirwa',
    email: 'g.chirwa@polymedsacco.mw',
    department: 'IT',
    role: 'Systems Support Officer',
    accountStatus: 'Locked',
    passwordStatus: 'Temporary Password',
    lastLogin: '19 Aug 2026, 14:12',
    accountCreated: '20 Jun 2024',
    failedLoginAttempts: 3,
    phone: '+265 884 678 901',
    notes: 'Account locked automatically following 3 consecutive invalid authentication attempts.',
  },
  {
    id: 'STF-007',
    name: 'Ephraim Gondwe',
    username: 'ephraim.gondwe',
    email: 'e.gondwe@polymedsacco.mw',
    department: 'Loans',
    role: 'Senior Credit Officer',
    accountStatus: 'Active',
    passwordStatus: 'Password Set',
    lastLogin: '20 Aug 2026, 09:10',
    accountCreated: '01 Jul 2024',
    failedLoginAttempts: 0,
    phone: '+265 993 789 012',
    notes: 'Medical scheme emergency loan appraisals.',
  },
  {
    id: 'STF-008',
    name: 'Miriam Kaunda',
    username: 'miriam.kaunda',
    email: 'm.kaunda@polymedsacco.mw',
    department: 'Operations',
    role: 'Customer Service Clerk',
    accountStatus: 'Disabled',
    passwordStatus: 'Password Set',
    lastLogin: '12 Aug 2026, 17:00',
    accountCreated: '15 Aug 2024',
    failedLoginAttempts: 0,
    phone: '+265 885 890 123',
    notes: 'Temporary leave of absence. Account disabled per SACCO security protocol.',
  },
  {
    id: 'STF-009',
    name: 'Blessings Mvula',
    username: 'blessings.mvula',
    email: 'b.mvula@polymedsacco.mw',
    department: 'Membership',
    role: 'Membership Officer',
    accountStatus: 'Active',
    passwordStatus: 'Temporary Password',
    lastLogin: 'Never (Pending First Login)',
    accountCreated: '18 Aug 2026',
    failedLoginAttempts: 0,
    phone: '+265 995 334 112',
    notes: 'Newly onboarded member registration officer. Temporary password issued.',
  },
];

// Initial Security-focused Audit Logs
export const INITIAL_MOCK_AUDIT_LOGS: AuditLogEntry[] = [
  // Logins
  {
    id: 'AUD-101',
    date: '20 Aug 2026',
    time: '11:15',
    timestamp: '2026-08-20T11:15:00Z',
    user: 'Alex Phiri',
    userEmail: 'admin@polymedsacco.mw',
    department: 'IT',
    category: 'Logins',
    action: 'Successful Login',
    affectedItem: 'IT Super Admin Portal',
    device: 'Chrome 128 / Windows 11',
    ipAddress: '192.168.10.14',
    result: 'Successful',
    details: 'User authenticated via password + MFA biometric credential from internal workstation.',
  },
  {
    id: 'AUD-102',
    date: '20 Aug 2026',
    time: '10:20',
    timestamp: '2026-08-20T10:20:00Z',
    user: 'Chikondi Banda',
    userEmail: 'loans@polymedsacco.mw',
    department: 'Loans',
    category: 'Logins',
    action: 'Successful Login',
    affectedItem: 'Loans Portal',
    device: 'Edge 127 / macOS Sequoia',
    ipAddress: '192.168.10.22',
    result: 'Successful',
    details: 'Staff member authenticated into Loans management workspace.',
  },
  {
    id: 'AUD-103',
    date: '20 Aug 2026',
    time: '09:45',
    timestamp: '2026-08-20T09:45:00Z',
    user: 'Chifundo Mwale',
    userEmail: 'membership@polymedsacco.mw',
    department: 'Membership',
    category: 'Logins',
    action: 'Successful Login',
    affectedItem: 'Membership Portal',
    device: 'Firefox 129 / Ubuntu Linux',
    ipAddress: '192.168.10.35',
    result: 'Successful',
    details: 'Standard daily operator session established from Branch KYC terminal.',
  },
  {
    id: 'AUD-104',
    date: '19 Aug 2026',
    time: '16:50',
    timestamp: '2026-08-19T16:50:00Z',
    user: 'Dr. Hastings Tembo',
    userEmail: 'ceo@polymedsacco.mw',
    department: 'CEO',
    category: 'Logins',
    action: 'Successful Login',
    affectedItem: 'Executive Portal',
    device: 'Safari 18 / iPadOS',
    ipAddress: '192.168.10.02',
    result: 'Successful',
    details: 'Executive director authorized login from secured executive tablet.',
  },

  // Login Attempts & Lockout triggers
  {
    id: 'AUD-201',
    date: '19 Aug 2026',
    time: '14:15',
    timestamp: '2026-08-19T14:15:00Z',
    user: 'grace.chirwa',
    userEmail: 'g.chirwa@polymedsacco.mw',
    department: 'IT',
    category: 'Login Attempts',
    action: 'Failed Login Attempt',
    affectedItem: 'g.chirwa (Staff Account)',
    attemptNumber: 3,
    result: 'Locked',
    reason: 'Incorrect Password',
    ipAddress: '192.168.10.88',
    device: 'Chrome 126 / Windows 10',
    details: 'Threshold of 3 consecutive invalid authentication attempts exceeded. 🔒 Account Locked automatically.',
  },
  {
    id: 'AUD-202',
    date: '19 Aug 2026',
    time: '14:13',
    timestamp: '2026-08-19T14:13:00Z',
    user: 'grace.chirwa',
    userEmail: 'g.chirwa@polymedsacco.mw',
    department: 'IT',
    category: 'Login Attempts',
    action: 'Failed Login Attempt',
    affectedItem: 'g.chirwa (Staff Account)',
    attemptNumber: 2,
    result: 'Failed',
    reason: 'Incorrect Password',
    ipAddress: '192.168.10.88',
    device: 'Chrome 126 / Windows 10',
    details: 'Second invalid credential entry.',
  },
  {
    id: 'AUD-203',
    date: '19 Aug 2026',
    time: '14:10',
    timestamp: '2026-08-19T14:10:00Z',
    user: 'grace.chirwa',
    userEmail: 'g.chirwa@polymedsacco.mw',
    department: 'IT',
    category: 'Login Attempts',
    action: 'Failed Login Attempt',
    affectedItem: 'g.chirwa (Staff Account)',
    attemptNumber: 1,
    result: 'Failed',
    reason: 'Incorrect Password',
    ipAddress: '192.168.10.88',
    device: 'Chrome 126 / Windows 10',
    details: 'Initial failed password authentication entry.',
  },
  {
    id: 'AUD-204',
    date: '18 Aug 2026',
    time: '08:22',
    timestamp: '2026-08-18T08:22:00Z',
    user: 'tawonga.nyirenda',
    userEmail: 'operations@polymedsacco.mw',
    department: 'Operations',
    category: 'Login Attempts',
    action: 'Failed Login Attempt',
    affectedItem: 'tawonga.nyirenda',
    attemptNumber: 1,
    result: 'Failed',
    reason: 'Mismatched Caps Lock / Typo',
    ipAddress: '192.168.10.41',
    device: 'Chrome / Windows 11',
    details: 'Single failed attempt resolved upon subsequent correct login.',
  },

  // Account Changes
  {
    id: 'AUD-301',
    date: '20 Aug 2026',
    time: '09:00',
    timestamp: '2026-08-20T09:00:00Z',
    user: 'Alex Phiri',
    userEmail: 'admin@polymedsacco.mw',
    department: 'IT',
    category: 'Account Changes',
    action: 'Staff account created',
    affectedItem: 'Blessings Mvula (b.mvula@polymedsacco.mw)',
    result: 'Applied',
    ipAddress: '192.168.10.14',
    details: 'Created new staff profile for Membership Officer role. Temporary password dispatched.',
  },
  {
    id: 'AUD-302',
    date: '19 Aug 2026',
    time: '14:20',
    timestamp: '2026-08-19T14:20:00Z',
    user: 'System Security Daemon',
    userEmail: 'security@polymedsacco.mw',
    department: 'IT',
    category: 'Account Changes',
    action: 'Account locked',
    affectedItem: 'Grace Chirwa (g.chirwa@polymedsacco.mw)',
    result: 'Locked',
    ipAddress: '192.168.10.88',
    details: 'Automated lockout trigger placed on staff account following 3 failed password trials.',
  },
  {
    id: 'AUD-303',
    date: '15 Aug 2026',
    time: '11:30',
    timestamp: '2026-08-15T11:30:00Z',
    user: 'Alex Phiri',
    userEmail: 'admin@polymedsacco.mw',
    department: 'IT',
    category: 'Account Changes',
    action: 'Account disabled',
    affectedItem: 'Miriam Kaunda (m.kaunda@polymedsacco.mw)',
    result: 'Applied',
    ipAddress: '192.168.10.14',
    details: 'Temporary leave of absence. Staff account disabled in compliance with SACCO policy.',
  },
  {
    id: 'AUD-304',
    date: '10 Aug 2026',
    time: '16:00',
    timestamp: '2026-08-10T16:00:00Z',
    user: 'Alex Phiri',
    userEmail: 'admin@polymedsacco.mw',
    department: 'IT',
    category: 'Account Changes',
    action: 'Role changed',
    affectedItem: 'Ephraim Gondwe (e.gondwe@polymedsacco.mw)',
    result: 'Applied',
    ipAddress: '192.168.10.14',
    details: 'Role updated from Credit Officer to Senior Credit Officer.',
  },

  // Password & Security Logs (CRITICAL: NEVER DISPLAY ACTUAL PASSWORDS!)
  {
    id: 'AUD-401',
    date: '20 Aug 2026',
    time: '09:02',
    timestamp: '2026-08-20T09:02:00Z',
    user: 'Alex Phiri',
    userEmail: 'admin@polymedsacco.mw',
    department: 'IT',
    category: 'Password & Security',
    action: 'Temporary password generated',
    affectedItem: 'Blessings Mvula (b.mvula@polymedsacco.mw)',
    result: 'Applied',
    ipAddress: '192.168.10.14',
    details: 'One-time secure temporary access token issued for initial employee onboarding.',
  },
  {
    id: 'AUD-402',
    date: '18 Aug 2026',
    time: '15:10',
    timestamp: '2026-08-18T15:10:00Z',
    user: 'Chikondi Banda',
    userEmail: 'loans@polymedsacco.mw',
    department: 'Loans',
    category: 'Password & Security',
    action: 'Password changed',
    affectedItem: 'Loans Manager Account',
    result: 'Successful',
    ipAddress: '192.168.10.22',
    details: 'Routine 90-day password rotation completed successfully. Complexity criteria satisfied.',
  },
  {
    id: 'AUD-403',
    date: '17 Aug 2026',
    time: '10:45',
    timestamp: '2026-08-17T10:45:00Z',
    user: 'Alex Phiri',
    userEmail: 'admin@polymedsacco.mw',
    department: 'IT',
    category: 'Password & Security',
    action: 'Password reset requested',
    affectedItem: 'Tawonga Nyirenda (operations@polymedsacco.mw)',
    result: 'Applied',
    ipAddress: '192.168.10.14',
    details: 'Administrative password reset triggered by IT Super Admin.',
  },

  // Sessions
  {
    id: 'AUD-501',
    date: '20 Aug 2026',
    time: '11:15',
    timestamp: '2026-08-20T11:15:00Z',
    user: 'Alex Phiri',
    userEmail: 'admin@polymedsacco.mw',
    department: 'IT',
    category: 'Sessions',
    action: 'Login session started',
    affectedItem: 'Session #SES-8812',
    device: 'Chrome / Windows 11',
    sessionStatus: 'Active',
    ipAddress: '192.168.10.14',
    result: 'Successful',
    details: 'Interactive session initiated with 5-minute inactivity policy.',
  },
  {
    id: 'AUD-502',
    date: '20 Aug 2026',
    time: '09:55',
    timestamp: '2026-08-20T09:55:00Z',
    user: 'Chifundo Mwale',
    userEmail: 'membership@polymedsacco.mw',
    department: 'Membership',
    category: 'Sessions',
    action: 'Automatic logout',
    affectedItem: 'Session #SES-8799',
    device: 'Firefox / Ubuntu Linux',
    sessionStatus: 'Timed Out',
    reason: 'Inactivity timeout reached (5 minutes)',
    ipAddress: '192.168.10.35',
    result: 'Applied',
    details: 'Session cleared automatically after 5 minutes of detected inactivity.',
  },
  {
    id: 'AUD-503',
    date: '19 Aug 2026',
    time: '17:05',
    timestamp: '2026-08-19T17:05:00Z',
    user: 'Dr. Hastings Tembo',
    userEmail: 'ceo@polymedsacco.mw',
    department: 'CEO',
    category: 'Sessions',
    action: 'Session ended',
    affectedItem: 'Session #SES-8760',
    device: 'Safari / iPadOS',
    sessionStatus: 'Ended',
    reason: 'User manual sign out',
    ipAddress: '192.168.10.02',
    result: 'Successful',
    details: 'Staff member signed out cleanly.',
  },

  // System Changes
  {
    id: 'AUD-601',
    date: '20 Aug 2026',
    time: '08:15',
    timestamp: '2026-08-20T08:15:00Z',
    user: 'Alex Phiri',
    userEmail: 'admin@polymedsacco.mw',
    department: 'IT',
    category: 'System Changes',
    action: 'System setting changed',
    affectedItem: 'Inactivity Timeout',
    previousValue: '5 minutes',
    newValue: '5 minutes',
    result: 'Applied',
    ipAddress: '192.168.10.14',
    details: 'Session inactivity timeout policy validated at 5 minutes with 1-minute warning prompt.',
  },
  {
    id: 'AUD-602',
    date: '18 Aug 2026',
    time: '14:00',
    timestamp: '2026-08-18T14:00:00Z',
    user: 'Alex Phiri',
    userEmail: 'admin@polymedsacco.mw',
    department: 'IT',
    category: 'System Changes',
    action: 'Failed login threshold changed',
    affectedItem: 'Failed Login Attempts Threshold',
    previousValue: '5 attempts',
    newValue: '3 attempts',
    result: 'Applied',
    ipAddress: '192.168.10.14',
    details: 'Security hardening: Reduced max consecutive failed attempts to 3 before account lockout.',
  },
  {
    id: 'AUD-603',
    date: '15 Aug 2026',
    time: '10:00',
    timestamp: '2026-08-15T10:00:00Z',
    user: 'Alex Phiri',
    userEmail: 'admin@polymedsacco.mw',
    department: 'IT',
    category: 'System Changes',
    action: 'Concurrent session limit changed',
    affectedItem: 'Maximum Concurrent Sessions',
    previousValue: '2 sessions',
    newValue: '1 session',
    result: 'Applied',
    ipAddress: '192.168.10.14',
    details: 'Enforced single active device session per staff account.',
  },
];

// Initial System Settings
export const INITIAL_MOCK_SYSTEM_SETTINGS: SystemSettingsState = {
  general: {
    systemName: 'Polymed SACCO',
    systemStatus: 'Operational',
    timezone: 'Africa/Blantyre',
    organizationName: 'Polymed SACCO Limited',
    supportEmail: 'it-support@polymedsacco.mw',
    version: 'v2.4.1 (Enterprise SACCO Core)',
    environment: 'Production (High-Availability Cloud Container)',
  },
  security: {
    failedLoginThreshold: 3,
    accountLockoutEnabled: true,
    auditLoggingEnabled: true,
    twoFactorEnforced: true,
    maxConcurrentSessions: '1',
    passwordComplexity: 'Min 8 characters, alphanumeric + symbols',
    sessionEncryption: 'TLS 1.3 AES-256-GCM',
  },
  session: {
    autoLogoutEnabled: true,
    inactivityTimeoutMinutes: 1,
    idleWarningMinutes: 1,
    singleSessionPerUser: true,
  },
  retention: {
    operationalRetentionMonths: 3,
    auditRetentionMonths: 6,
    currentReportingPeriod: '2026-08',
    currentMonthName: 'August 2026',
    status: 'Active',
    lastCleanupDate: '01 Aug 2026',
  },
};

// Historical Monthly Report Summaries (Retained permanently for high-level management reports)
export const INITIAL_MONTHLY_SUMMARIES: MonthlyReportSummary[] = [
  {
    reportingPeriod: '2026-08',
    monthName: 'August 2026',
    month: 8,
    year: 2026,
    mobileBanking: {
      newQueries: 160,
      resolved: 152,
      pending: 8,
    },
    website: {
      articlesPublished: 8,
      websiteUpdates: 68,
    },
    security: {
      successfulLogins: 486,
      failedAttempts: 34,
      lockedAccounts: 3,
    },
    isCurrentMonth: true,
  },
  {
    reportingPeriod: '2026-07',
    monthName: 'July 2026',
    month: 7,
    year: 2026,
    mobileBanking: {
      newQueries: 134,
      resolved: 130,
      pending: 4,
    },
    website: {
      articlesPublished: 5,
      websiteUpdates: 42,
    },
    security: {
      successfulLogins: 412,
      failedAttempts: 21,
      lockedAccounts: 1,
    },
    isCurrentMonth: false,
  },
  {
    reportingPeriod: '2026-06',
    monthName: 'June 2026',
    month: 6,
    year: 2026,
    mobileBanking: {
      newQueries: 119,
      resolved: 115,
      pending: 4,
    },
    website: {
      articlesPublished: 7,
      websiteUpdates: 39,
    },
    security: {
      successfulLogins: 388,
      failedAttempts: 19,
      lockedAccounts: 2,
    },
    isCurrentMonth: false,
  },
  {
    reportingPeriod: '2026-05',
    monthName: 'May 2026',
    month: 5,
    year: 2026,
    mobileBanking: {
      newQueries: 98,
      resolved: 96,
      pending: 2,
    },
    website: {
      articlesPublished: 4,
      websiteUpdates: 31,
    },
    security: {
      successfulLogins: 345,
      failedAttempts: 14,
      lockedAccounts: 0,
    },
    isCurrentMonth: false,
  },
];

// Helper to calculate the next automated monthly cleanup date
export function calculateNextMonthlyCleanupDate(referenceDate: Date = new Date()): string {
  const nextMonth = new Date(referenceDate.getFullYear(), referenceDate.getMonth() + 1, 1);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `1 ${months[nextMonth.getMonth()]} ${nextMonth.getFullYear()} at 00:00 CAT`;
}

// Periodic Report Data Mocks
export const REPORT_PERIOD_METRICS: Record<'today' | 'week' | 'month', ReportTimeMetric> = {
  today: {
    totalLogins: 14,
    failedLoginAttempts: 2,
    lockedAccounts: 0,
    accountChanges: 3,
    securityEvents: 0,
    mobileBankingQueries: 6,
    websiteChanges: 4,
  },
  week: {
    totalLogins: 118,
    failedLoginAttempts: 9,
    lockedAccounts: 1,
    accountChanges: 8,
    securityEvents: 0,
    mobileBankingQueries: 28,
    websiteChanges: 19,
  },
  month: {
    totalLogins: 486,
    failedLoginAttempts: 34,
    lockedAccounts: 3,
    accountChanges: 22,
    securityEvents: 1,
    mobileBankingQueries: 160,
    websiteChanges: 68,
  },
};
