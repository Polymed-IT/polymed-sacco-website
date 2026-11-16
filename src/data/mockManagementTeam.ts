export interface BoardDirector {
  id: string;
  fullName: string;
  position: string;
  photo: string;
  displayOrder: number;
  status: 'Published' | 'Hidden';
  createdAt: string;
  updatedAt: string;
}

export interface ManagementMember {
  id: string;
  fullName: string;
  position: string;
  photo: string;
  displayOrder: number;
  status: 'Published' | 'Hidden';
  createdAt: string;
  updatedAt: string;
}

export const INITIAL_MOCK_BOARD_DIRECTORS: BoardDirector[] = [
  {
    id: 'bod-001',
    fullName: 'Samson Kalulu',
    position: 'Chairperson',
    photo: '/images/chairperson.png',
    displayOrder: 1,
    status: 'Published',
    createdAt: '2025-01-10T08:00:00Z',
    updatedAt: '2026-01-10T10:30:00Z',
  },
  {
    id: 'bod-002',
    fullName: 'Sylvia Chiroma',
    position: 'Vice Chairperson',
    photo: '/images/vice-chairperson.png',
    displayOrder: 2,
    status: 'Published',
    createdAt: '2025-01-12T09:00:00Z',
    updatedAt: '2026-01-12T11:15:00Z',
  },
  {
    id: 'bod-003',
    fullName: 'Henry Chitsulo',
    position: 'Treasurer',
    photo: '/images/treasurer.png',
    displayOrder: 3,
    status: 'Published',
    createdAt: '2025-01-14T10:00:00Z',
    updatedAt: '2026-01-15T14:20:00Z',
  },
  {
    id: 'bod-004',
    fullName: 'Memory Banda',
    position: 'Secretary',
    photo: '/images/board-member-1.png',
    displayOrder: 4,
    status: 'Published',
    createdAt: '2025-01-16T08:30:00Z',
    updatedAt: '2026-02-01T09:00:00Z',
  },
  {
    id: 'bod-005',
    fullName: 'Linduwe Tilika',
    position: 'Board Member',
    photo: '/images/board-member-2.png',
    displayOrder: 5,
    status: 'Published',
    createdAt: '2025-01-20T11:00:00Z',
    updatedAt: '2026-02-05T16:45:00Z',
  },
  {
    id: 'bod-006',
    fullName: 'Gloria Chitsulo',
    position: 'Board Member',
    photo: '/images/board-member-3.png',
    displayOrder: 6,
    status: 'Published',
    createdAt: '2025-01-22T11:00:00Z',
    updatedAt: '2026-02-05T16:45:00Z',
  },
  {
    id: 'bod-007',
    fullName: 'Henry Kamanga',
    position: 'Board Member',
    photo: '/images/board-member-4.png',
    displayOrder: 7,
    status: 'Published',
    createdAt: '2025-01-25T11:00:00Z',
    updatedAt: '2026-02-05T16:45:00Z',
  },
  {
    id: 'bod-008',
    fullName: 'Mercy Banda',
    position: 'Board Member',
    photo: '/images/board-member-1.png',
    displayOrder: 8,
    status: 'Published',
    createdAt: '2025-01-28T11:00:00Z',
    updatedAt: '2026-02-05T16:45:00Z',
  },
];

export const INITIAL_MOCK_MANAGEMENT_MEMBERS: ManagementMember[] = [
  {
    id: 'mgmt-001',
    fullName: 'Mary Musona',
    position: 'Chief Executive Officer',
    photo: '/images/ceo.png',
    displayOrder: 1,
    status: 'Published',
    createdAt: '2025-01-15T08:00:00Z',
    updatedAt: '2026-01-10T10:30:00Z',
  },
  {
    id: 'mgmt-002',
    fullName: "Kettie Mang'anya",
    position: 'Finance Manager',
    photo: '/images/finance -manager.png',
    displayOrder: 2,
    status: 'Published',
    createdAt: '2025-01-16T09:00:00Z',
    updatedAt: '2026-01-12T11:15:00Z',
  },
  {
    id: 'mgmt-003',
    fullName: 'Marco Mambo',
    position: 'Business Development Manager',
    photo: '/images/business-develoment-officer.png',
    displayOrder: 3,
    status: 'Published',
    createdAt: '2025-01-18T10:00:00Z',
    updatedAt: '2026-01-15T14:20:00Z',
  },
  {
    id: 'mgmt-004',
    fullName: 'Mayamiko Dube',
    position: 'Head of Credit Department',
    photo: '/images/head of credit-relations-department.png',
    displayOrder: 4,
    status: 'Published',
    createdAt: '2025-02-01T08:30:00Z',
    updatedAt: '2026-02-01T09:00:00Z',
  },
  {
    id: 'mgmt-005',
    fullName: 'Thandie Kasambo',
    position: 'Head of Member Relations Department',
    photo: '/images/head of member-relations-department.png',
    displayOrder: 5,
    status: 'Published',
    createdAt: '2025-02-10T11:00:00Z',
    updatedAt: '2026-02-05T16:45:00Z',
  },
  {
    id: 'mgmt-006',
    fullName: 'Isaac Kaliati',
    position: 'Operations Manager',
    photo: '/images/operations-manager.png',
    displayOrder: 6,
    status: 'Published',
    createdAt: '2025-03-01T12:00:00Z',
    updatedAt: '2026-02-10T08:00:00Z',
  },
  {
    id: 'mgmt-007',
    fullName: 'Attineta Salijeni',
    position: 'Branch Supervisor',
    photo: '/images/branch-supervisor.png',
    displayOrder: 7,
    status: 'Published',
    createdAt: '2025-03-05T12:00:00Z',
    updatedAt: '2026-02-10T08:00:00Z',
  },
];
