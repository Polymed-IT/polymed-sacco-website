export interface QueryMessage {
  id: string;
  sender: 'MEMBER' | 'SYSTEM';
  text: string;
  time: string;
}

export interface MobileBankingQuery {
  id: string;
  referenceNumber: string; // PM-IT-YYYYMMDD-NNNNNN
  reference_number?: string;
  memberName: string;
  member_name?: string;
  phoneNumber: string;
  phone_number?: string;
  message: string;
  createdAt: string; // "11 Aug 2026 • 10:45 AM"
  created_at: string; // ISO string e.g. "2026-08-11T10:45:00Z"
  date: string;
  time: string;
  status: 'new' | 'resolved';
  resolvedAt?: string;
  resolved_at?: string;
  resolved_by?: string;
  reportingPeriod?: string; // e.g. '2026-08'
  month?: number;
  year?: number;
  retentionEligible?: boolean;
  messages: QueryMessage[];
}

/**
 * Utility to generate reference numbers in format PM-IT-YYYYMMDD-NNNNNN
 * Sequence starts from 000001 for each new date.
 */
export function generateReferenceNumber(
  existingQueries: MobileBankingQuery[],
  dateObj: Date = new Date()
): {
  referenceNumber: string;
  dateStr: string;
  formattedDate: string;
  formattedTime: string;
  isoString: string;
} {
  const yyyy = dateObj.getFullYear();
  const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
  const dd = String(dateObj.getDate()).padStart(2, '0');
  const dateCode = `${yyyy}${mm}${dd}`; // e.g. 20260811

  // Find max sequence number for this date code
  const prefix = `PM-IT-${dateCode}-`;
  let maxSeq = 0;

  existingQueries.forEach((q) => {
    const ref = q.referenceNumber || q.reference_number || '';
    if (ref.startsWith(prefix)) {
      const seqStr = ref.replace(prefix, '');
      const seqNum = parseInt(seqStr, 10);
      if (!isNaN(seqNum) && seqNum > maxSeq) {
        maxSeq = seqNum;
      }
    }
  });

  const nextSeq = maxSeq + 1;
  const seqPadded = String(nextSeq).padStart(6, '0');
  const referenceNumber = `PM-IT-${dateCode}-${seqPadded}`;

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const formattedDate = `${dd} ${monthNames[dateObj.getMonth()]} ${yyyy}`;

  let hours = dateObj.getHours();
  const minutes = String(dateObj.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12;
  const formattedTime = `${String(hours).padStart(2, '0')}:${minutes} ${ampm}`;

  return {
    referenceNumber,
    dateStr: dateCode,
    formattedDate,
    formattedTime,
    isoString: dateObj.toISOString(),
  };
}

/**
 * Sorts queries dynamically:
 * 1. Date received - newest first
 * 2. Time received - newest first
 * 3. Sequence number - highest first when date/time are identical
 */
export function sortQueriesByNewestFirst(queriesList: MobileBankingQuery[]): MobileBankingQuery[] {
  return [...queriesList].sort((a, b) => {
    const timeA = new Date(a.created_at || a.createdAt).getTime();
    const timeB = new Date(b.created_at || b.createdAt).getTime();

    if (timeB !== timeA) {
      return timeB - timeA;
    }

    // Sequence / reference compare descending
    const refA = a.referenceNumber || a.reference_number || '';
    const refB = b.referenceNumber || b.reference_number || '';
    return refB.localeCompare(refA);
  });
}

export const INITIAL_MOCK_QUERIES: MobileBankingQuery[] = [
  {
    id: 'PM-IT-20260811-000008',
    referenceNumber: 'PM-IT-20260811-000008',
    reference_number: 'PM-IT-20260811-000008',
    memberName: 'John Banda',
    member_name: 'John Banda',
    phoneNumber: '+265 991 234 567',
    phone_number: '+265 991 234 567',
    message: 'I cannot access my mobile banking account.',
    createdAt: '11 Aug 2026 • 10:45 AM',
    created_at: '2026-08-11T10:45:00Z',
    date: '11 Aug 2026',
    time: '10:45 AM',
    status: 'new',
    reportingPeriod: '2026-08',
    month: 8,
    year: 2026,
    retentionEligible: true,
    messages: [
      {
        id: 'msg-1-1',
        sender: 'MEMBER',
        text: 'I cannot access my mobile banking account.',
        time: '10:45 AM',
      },
      {
        id: 'msg-1-2',
        sender: 'MEMBER',
        text: 'I tried several times but it is not working.',
        time: '10:47 AM',
      },
    ],
  },
  {
    id: 'PM-IT-20260811-000007',
    referenceNumber: 'PM-IT-20260811-000007',
    reference_number: 'PM-IT-20260811-000007',
    memberName: 'Mary Phiri',
    member_name: 'Mary Phiri',
    phoneNumber: '+265 888 345 678',
    phone_number: '+265 888 345 678',
    message: 'My balance is not showing correctly.',
    createdAt: '11 Aug 2026 • 10:32 AM',
    created_at: '2026-08-11T10:32:00Z',
    date: '11 Aug 2026',
    time: '10:32 AM',
    status: 'new',
    reportingPeriod: '2026-08',
    month: 8,
    year: 2026,
    retentionEligible: true,
    messages: [
      {
        id: 'msg-2-1',
        sender: 'MEMBER',
        text: 'My balance is not showing correctly.',
        time: '10:32 AM',
      },
      {
        id: 'msg-2-2',
        sender: 'MEMBER',
        text: 'It displays zero savings despite my contribution yesterday.',
        time: '10:34 AM',
      },
    ],
  },
  {
    id: 'PM-IT-20260811-000006',
    referenceNumber: 'PM-IT-20260811-000006',
    reference_number: 'PM-IT-20260811-000006',
    memberName: 'Peter Mbewe',
    member_name: 'Peter Mbewe',
    phoneNumber: '+265 999 456 789',
    phone_number: '+265 999 456 789',
    message: 'I registered for mobile banking but cannot log in.',
    createdAt: '11 Aug 2026 • 10:15 AM',
    created_at: '2026-08-11T10:15:00Z',
    date: '11 Aug 2026',
    time: '10:15 AM',
    status: 'new',
    reportingPeriod: '2026-08',
    month: 8,
    year: 2026,
    retentionEligible: true,
    messages: [
      {
        id: 'msg-3-1',
        sender: 'MEMBER',
        text: 'I registered for mobile banking but cannot log in.',
        time: '10:15 AM',
      },
      {
        id: 'msg-3-2',
        sender: 'MEMBER',
        text: 'The app keeps telling me my credentials are invalid.',
        time: '10:17 AM',
      },
    ],
  },
  {
    id: 'PM-IT-20260810-000004',
    referenceNumber: 'PM-IT-20260810-000004',
    reference_number: 'PM-IT-20260810-000004',
    memberName: 'Grace Chirwa',
    member_name: 'Grace Chirwa',
    phoneNumber: '+265 884 567 890',
    phone_number: '+265 884 567 890',
    message: 'My mobile banking transaction failed.',
    createdAt: '10 Aug 2026 • 04:20 PM',
    created_at: '2026-08-10T16:20:00Z',
    date: '10 Aug 2026',
    time: '04:20 PM',
    status: 'new',
    reportingPeriod: '2026-08',
    month: 8,
    year: 2026,
    retentionEligible: true,
    messages: [
      {
        id: 'msg-4-1',
        sender: 'MEMBER',
        text: 'My mobile banking transaction failed.',
        time: '04:20 PM',
      },
      {
        id: 'msg-4-2',
        sender: 'MEMBER',
        text: 'Money was deducted from my account but the recipient did not get it.',
        time: '04:22 PM',
      },
    ],
  },
  {
    id: 'PM-IT-20260810-000003',
    referenceNumber: 'PM-IT-20260810-000003',
    reference_number: 'PM-IT-20260810-000003',
    memberName: 'David Kamanga',
    member_name: 'David Kamanga',
    phoneNumber: '+265 993 678 901',
    phone_number: '+265 993 678 901',
    message: 'I need assistance with my PIN.',
    createdAt: '10 Aug 2026 • 02:15 PM',
    created_at: '2026-08-10T14:15:00Z',
    date: '10 Aug 2026',
    time: '02:15 PM',
    status: 'new',
    reportingPeriod: '2026-08',
    month: 8,
    year: 2026,
    retentionEligible: true,
    messages: [
      {
        id: 'msg-5-1',
        sender: 'MEMBER',
        text: 'I need assistance with my PIN.',
        time: '02:15 PM',
      },
      {
        id: 'msg-5-2',
        sender: 'MEMBER',
        text: 'I forgot my security PIN after updating the mobile app.',
        time: '02:18 PM',
      },
    ],
  },
  {
    id: 'PM-IT-20260810-000002',
    referenceNumber: 'PM-IT-20260810-000002',
    reference_number: 'PM-IT-20260810-000002',
    memberName: 'Ruth Nyirenda',
    member_name: 'Ruth Nyirenda',
    phoneNumber: '+265 881 789 012',
    phone_number: '+265 881 789 012',
    message: 'My account is showing an incorrect transaction.',
    createdAt: '10 Aug 2026 • 11:20 AM',
    created_at: '2026-08-10T11:20:00Z',
    date: '10 Aug 2026',
    time: '11:20 AM',
    status: 'new',
    reportingPeriod: '2026-08',
    month: 8,
    year: 2026,
    retentionEligible: true,
    messages: [
      {
        id: 'msg-6-1',
        sender: 'MEMBER',
        text: 'My account is showing an incorrect transaction.',
        time: '11:20 AM',
      },
      {
        id: 'msg-6-2',
        sender: 'MEMBER',
        text: 'There is a duplicate service fee charge listed on my statement.',
        time: '11:22 AM',
      },
    ],
  },
  {
    id: 'PM-IT-20260809-000002',
    referenceNumber: 'PM-IT-20260809-000002',
    reference_number: 'PM-IT-20260809-000002',
    memberName: 'Brian Tembo',
    member_name: 'Brian Tembo',
    phoneNumber: '+265 995 890 123',
    phone_number: '+265 995 890 123',
    message: 'I cannot receive the mobile banking verification message.',
    createdAt: '09 Aug 2026 • 03:40 PM',
    created_at: '2026-08-09T15:40:00Z',
    date: '09 Aug 2026',
    time: '03:40 PM',
    status: 'new',
    reportingPeriod: '2026-08',
    month: 8,
    year: 2026,
    retentionEligible: true,
    messages: [
      {
        id: 'msg-7-1',
        sender: 'MEMBER',
        text: 'I cannot receive the mobile banking verification message.',
        time: '03:40 PM',
      },
      {
        id: 'msg-7-2',
        sender: 'MEMBER',
        text: 'SMS OTP is not delivering to my Airtel number.',
        time: '03:42 PM',
      },
    ],
  },
  {
    id: 'PM-IT-20260809-000001',
    referenceNumber: 'PM-IT-20260809-000001',
    reference_number: 'PM-IT-20260809-000001',
    memberName: 'Agnes Zulu',
    member_name: 'Agnes Zulu',
    phoneNumber: '+265 887 901 234',
    phone_number: '+265 887 901 234',
    message: 'I need help registering my phone number.',
    createdAt: '09 Aug 2026 • 01:05 PM',
    created_at: '2026-08-09T13:05:00Z',
    date: '09 Aug 2026',
    time: '01:05 PM',
    status: 'new',
    reportingPeriod: '2026-08',
    month: 8,
    year: 2026,
    retentionEligible: true,
    messages: [
      {
        id: 'msg-8-1',
        sender: 'MEMBER',
        text: 'I need help registering my phone number.',
        time: '01:05 PM',
      },
      {
        id: 'msg-8-2',
        sender: 'MEMBER',
        text: 'I recently changed my phone number and want to link it to mobile banking.',
        time: '01:08 PM',
      },
    ],
  },
  // Historical Operational Records (eligible for cleanup past retention period)
  {
    id: 'PM-IT-20260715-000001',
    referenceNumber: 'PM-IT-20260715-000001',
    reference_number: 'PM-IT-20260715-000001',
    memberName: 'Ephraim Gondwe',
    member_name: 'Ephraim Gondwe',
    phoneNumber: '+265 888 777 666',
    phone_number: '+265 888 777 666',
    message: 'Account activation inquiry for mobile banking portal.',
    createdAt: '15 Jul 2026 • 09:30 AM',
    created_at: '2026-07-15T09:30:00Z',
    date: '15 Jul 2026',
    time: '09:30 AM',
    status: 'resolved',
    resolvedAt: '15 Jul 2026, 10:00 AM',
    resolved_at: '2026-07-15T10:00:00Z',
    resolved_by: 'admin@polymedsacco.mw',
    reportingPeriod: '2026-07',
    month: 7,
    year: 2026,
    retentionEligible: true,
    messages: [
      {
        id: 'msg-7-hist-1',
        sender: 'MEMBER',
        text: 'Account activation inquiry for mobile banking portal.',
        time: '09:30 AM',
      },
    ],
  },
  {
    id: 'PM-IT-20260420-000001',
    referenceNumber: 'PM-IT-20260420-000001',
    reference_number: 'PM-IT-20260420-000001',
    memberName: 'Samson Phiri',
    member_name: 'Samson Phiri',
    phoneNumber: '+265 999 111 222',
    phone_number: '+265 999 111 222',
    message: 'Password reset request for legacy mobile app.',
    createdAt: '20 Apr 2026 • 11:15 AM',
    created_at: '2026-04-20T11:15:00Z',
    date: '20 Apr 2026',
    time: '11:15 AM',
    status: 'resolved',
    resolvedAt: '20 Apr 2026, 11:45 AM',
    resolved_at: '2026-04-20T11:45:00Z',
    resolved_by: 'admin@polymedsacco.mw',
    reportingPeriod: '2026-04',
    month: 4,
    year: 2026,
    retentionEligible: true,
    messages: [
      {
        id: 'msg-4-hist-1',
        sender: 'MEMBER',
        text: 'Password reset request for legacy mobile app.',
        time: '11:15 AM',
      },
    ],
  },
];
