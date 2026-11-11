import React, { useState } from 'react';
import {
  ArrowLeft,
  Users,
  UserPlus,
  Search,
  Lock,
  Unlock,
  UserCheck,
  UserX,
  KeyRound,
  Shield,
  ShieldAlert,
  CheckCircle2,
  X,
  RefreshCw,
  AlertTriangle,
  Mail,
  Phone,
  Building,
  Calendar,
  Clock,
  ChevronRight,
  Filter,
  Trash2,
  Copy,
  Check,
  Eye,
  Key
} from 'lucide-react';
import { INITIAL_MOCK_STAFF, StaffMember, RoleCategoryFilter } from '../../data/mockSystemAdmin';

interface ITStaffAdminPageProps {
  onNavigate: (path: string) => void;
  currentUserEmail?: string;
}

const DEPARTMENTS: ('All' | 'IT' | 'Loans' | 'Membership' | 'Operations' | 'CEO')[] = [
  'All',
  'IT',
  'Loans',
  'Membership',
  'Operations',
  'CEO',
];

const STATUSES: ('All' | 'Active' | 'Locked' | 'Disabled')[] = [
  'All',
  'Active',
  'Locked',
  'Disabled',
];

const ROLE_CHIPS: RoleCategoryFilter[] = [
  'All',
  'IT Super Admin',
  'Manager',
  'Officer',
  'CEO',
];

// Helper to generate temporary password like X7kP-92Lm-Q4
function generateTemporaryPassword(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const chunk1 = Array.from({ length: 4 }, () => chars.charAt(Math.floor(Math.random() * chars.length))).join('');
  const chunk2 = Array.from({ length: 4 }, () => chars.charAt(Math.floor(Math.random() * chars.length))).join('');
  const chunk3 = Array.from({ length: 2 }, () => chars.charAt(Math.floor(Math.random() * chars.length))).join('');
  return `${chunk1}-${chunk2}-${chunk3}`;
}

export const ITStaffAdminPage: React.FC<ITStaffAdminPageProps> = ({
  onNavigate,
  currentUserEmail = 'admin@polymedsacco.mw',
}) => {
  // Staff list state with session persistence
  const [staffList, setStaffList] = useState<StaffMember[]>(() => {
    try {
      const saved = sessionStorage.getItem('polymed_staff_members');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error(e);
    }
    return INITIAL_MOCK_STAFF;
  });

  const saveStaffList = (updated: StaffMember[]) => {
    setStaffList(updated);
    try {
      sessionStorage.setItem('polymed_staff_members', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  };

  // Filter and Search States
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState<'All' | 'IT' | 'Loans' | 'Membership' | 'Operations' | 'CEO'>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Locked' | 'Disabled'>('All');
  const [roleFilter, setRoleFilter] = useState<RoleCategoryFilter>('All');

  // Modal & Drawer States
  const [selectedStaff, setSelectedStaff] = useState<StaffMember | null>(null);
  const [isManageModalOpen, setIsManageModalOpen] = useState(false);
  const [isAddStaffModalOpen, setIsAddStaffModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Temporary Password Reveal Modal State
  const [tempPasswordModal, setTempPasswordModal] = useState<{
    isOpen: boolean;
    staffName: string;
    username: string;
    email: string;
    tempPassword: string;
    isCopied: boolean;
  }>({
    isOpen: false,
    staffName: '',
    username: '',
    email: '',
    tempPassword: '',
    isCopied: false,
  });

  // Delete Confirmation Dialog State
  const [deleteConfirmStaff, setDeleteConfirmStaff] = useState<StaffMember | null>(null);

  // First-Login Password Change Simulation Modal State
  const [simulateLoginStaff, setSimulateLoginStaff] = useState<StaffMember | null>(null);
  const [newSimulatedPassword, setNewSimulatedPassword] = useState('');
  const [confirmSimulatedPassword, setConfirmSimulatedPassword] = useState('');
  const [simulatedPasswordError, setSimulatedPasswordError] = useState<string | null>(null);

  // Add Staff Form State
  const [newStaff, setNewStaff] = useState<Partial<StaffMember>>({
    name: '',
    username: '',
    email: '',
    department: 'IT',
    role: 'Systems Support Officer',
    accountStatus: 'Active',
    phone: '',
    notes: '',
  });

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // Filter logic matching Role Chips
  const filteredStaff = staffList.filter((staff) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      staff.name.toLowerCase().includes(q) ||
      staff.username.toLowerCase().includes(q) ||
      staff.email.toLowerCase().includes(q) ||
      staff.role.toLowerCase().includes(q);

    const matchesDept = departmentFilter === 'All' || staff.department === departmentFilter;
    const matchesStatus = statusFilter === 'All' || staff.accountStatus === statusFilter;

    let matchesRole = true;
    if (roleFilter === 'IT Super Admin') {
      matchesRole = staff.role.toLowerCase().includes('it super admin') || staff.role.toLowerCase().includes('admin');
    } else if (roleFilter === 'Manager') {
      matchesRole = staff.role.toLowerCase().includes('manager') || staff.role.toLowerCase().includes('lead');
    } else if (roleFilter === 'Officer') {
      matchesRole = staff.role.toLowerCase().includes('officer') || staff.role.toLowerCase().includes('clerk');
    } else if (roleFilter === 'CEO') {
      matchesRole = staff.role.toLowerCase().includes('ceo') || staff.role.toLowerCase().includes('chief executive');
    }

    return matchesSearch && matchesDept && matchesStatus && matchesRole;
  });

  // Action handlers
  const handleOpenManage = (staff: StaffMember) => {
    setSelectedStaff(staff);
    setIsManageModalOpen(true);
  };

  const handleUnlockAccount = (staffId: string) => {
    const updated = staffList.map((s) =>
      s.id === staffId
        ? {
            ...s,
            accountStatus: 'Active' as const,
            failedLoginAttempts: 0,
            notes: (s.notes || '') + ' [Account manually unlocked by IT Administrator on ' + new Date().toLocaleDateString() + ']',
          }
        : s
    );
    saveStaffList(updated);
    if (selectedStaff && selectedStaff.id === staffId) {
      setSelectedStaff({
        ...selectedStaff,
        accountStatus: 'Active',
        failedLoginAttempts: 0,
      });
    }
    showToast('Account successfully unlocked and status restored to Active.');
  };

  const handleDisableAccount = (staffId: string) => {
    const updated = staffList.map((s) =>
      s.id === staffId
        ? {
            ...s,
            accountStatus: 'Disabled' as const,
          }
        : s
    );
    saveStaffList(updated);
    if (selectedStaff && selectedStaff.id === staffId) {
      setSelectedStaff({
        ...selectedStaff,
        accountStatus: 'Disabled',
      });
    }
    showToast('Staff account access has been disabled.');
  };

  const handleEnableAccount = (staffId: string) => {
    const updated = staffList.map((s) =>
      s.id === staffId
        ? {
            ...s,
            accountStatus: 'Active' as const,
            failedLoginAttempts: 0,
          }
        : s
    );
    saveStaffList(updated);
    if (selectedStaff && selectedStaff.id === staffId) {
      setSelectedStaff({
        ...selectedStaff,
        accountStatus: 'Active',
        failedLoginAttempts: 0,
      });
    }
    showToast('Staff account access has been activated.');
  };

  // Mock Password Reset with Temporary Password Generation
  const handleResetPassword = (staff: StaffMember) => {
    const generatedTemp = generateTemporaryPassword();
    const updated = staffList.map((s) =>
      s.id === staff.id
        ? {
            ...s,
            passwordStatus: 'Temporary Password' as const,
            temporaryPassword: generatedTemp,
            failedLoginAttempts: 0,
            notes: (s.notes || '') + ' [Password reset triggered on ' + new Date().toLocaleDateString() + ']',
          }
        : s
    );
    saveStaffList(updated);
    if (selectedStaff && selectedStaff.id === staff.id) {
      setSelectedStaff({
        ...selectedStaff,
        passwordStatus: 'Temporary Password',
        failedLoginAttempts: 0,
      });
    }

    setTempPasswordModal({
      isOpen: true,
      staffName: staff.name,
      username: staff.username,
      email: staff.email,
      tempPassword: generatedTemp,
      isCopied: false,
    });

    showToast(`Temporary password generated for ${staff.name}.`);
  };

  // Delete Account Request
  const handleDeleteRequest = (staff: StaffMember) => {
    // Check if the account is the currently logged in IT Super Admin
    const isCurrentAdmin =
      staff.email.toLowerCase() === currentUserEmail.toLowerCase() ||
      staff.username.toLowerCase() === 'alex.phiri' ||
      staff.id === 'STF-001';

    if (isCurrentAdmin) {
      showToast('You cannot delete the account currently in use.');
      return;
    }

    setDeleteConfirmStaff(staff);
  };

  const handleConfirmDelete = () => {
    if (!deleteConfirmStaff) return;

    const staffIdToDelete = deleteConfirmStaff.id;
    const staffNameToDelete = deleteConfirmStaff.name;

    const updated = staffList.filter((s) => s.id !== staffIdToDelete);
    saveStaffList(updated);

    if (selectedStaff && selectedStaff.id === staffIdToDelete) {
      setIsManageModalOpen(false);
      setSelectedStaff(null);
    }

    setDeleteConfirmStaff(null);
    showToast(`Staff account for ${staffNameToDelete} has been permanently deleted.`);
  };

  // Create Staff Account Form Submission
  const handleCreateStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStaff.name || !newStaff.username || !newStaff.email) {
      showToast('Please provide full name, username, and email address.');
      return;
    }

    const newId = `STF-${String(staffList.length + 1).padStart(3, '0')}`;
    const generatedTemp = generateTemporaryPassword();

    const createdStaff: StaffMember = {
      id: newId,
      name: newStaff.name.trim(),
      username: newStaff.username.trim().toLowerCase(),
      email: newStaff.email.trim().toLowerCase(),
      department: (newStaff.department as any) || 'IT',
      role: newStaff.role || 'Officer',
      accountStatus: (newStaff.accountStatus as any) || 'Active',
      passwordStatus: 'Temporary Password',
      temporaryPassword: generatedTemp,
      lastLogin: 'Never (Pending First Login)',
      accountCreated: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      failedLoginAttempts: 0,
      phone: newStaff.phone || '+265 999 000 000',
      notes: newStaff.notes || 'Newly registered staff member.',
    };

    const updated = [createdStaff, ...staffList];
    saveStaffList(updated);
    setIsAddStaffModalOpen(false);

    // Reset create form
    setNewStaff({
      name: '',
      username: '',
      email: '',
      department: 'IT',
      role: 'Systems Support Officer',
      accountStatus: 'Active',
      phone: '',
      notes: '',
    });

    // Show temporary password modal ONCE to IT Admin
    setTempPasswordModal({
      isOpen: true,
      staffName: createdStaff.name,
      username: createdStaff.username,
      email: createdStaff.email,
      tempPassword: generatedTemp,
      isCopied: false,
    });

    showToast(`Staff account created for ${createdStaff.name}.`);
  };

  // Copy temporary password handler
  const handleCopyTempPassword = () => {
    navigator.clipboard.writeText(tempPasswordModal.tempPassword);
    setTempPasswordModal((prev) => ({ ...prev, isCopied: true }));
    setTimeout(() => {
      setTempPasswordModal((prev) => ({ ...prev, isCopied: false }));
    }, 2000);
    showToast('Temporary password copied to clipboard.');
  };

  // Simulate First Login Password Change
  const handleSimulateFirstLoginPasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (!simulateLoginStaff) return;
    setSimulatedPasswordError(null);

    if (newSimulatedPassword.length < 8) {
      setSimulatedPasswordError('New password must be at least 8 characters long.');
      return;
    }

    if (newSimulatedPassword !== confirmSimulatedPassword) {
      setSimulatedPasswordError('New password and confirm password do not match.');
      return;
    }

    const updated = staffList.map((s) =>
      s.id === simulateLoginStaff.id
        ? {
            ...s,
            passwordStatus: 'Password Set' as const,
            temporaryPassword: undefined,
            lastLogin: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ', ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            notes: (s.notes || '') + ' [First login password established on ' + new Date().toLocaleDateString() + ']',
          }
        : s
    );

    saveStaffList(updated);
    if (selectedStaff && selectedStaff.id === simulateLoginStaff.id) {
      setSelectedStaff({
        ...selectedStaff,
        passwordStatus: 'Password Set',
      });
    }

    setSimulateLoginStaff(null);
    setNewSimulatedPassword('');
    setConfirmSimulatedPassword('');
    showToast(`Password successfully established for ${simulateLoginStaff.name}. Status updated to "Password Set".`);
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-xl shadow-xl border border-slate-700 text-sm font-bold flex items-center gap-3 animate-fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Breadcrumb */}
      <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
        <button
          type="button"
          onClick={() => onNavigate('/staff/it')}
          className="hover:text-[#1a56db] transition-colors flex items-center gap-1 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>IT Dashboard</span>
        </button>
        <span className="text-slate-300">/</span>
        <span className="text-slate-800 font-bold">System Administration</span>
        <span className="text-slate-300">/</span>
        <span className="text-[#1a56db] font-bold">Staff & Administrators</span>
      </div>

      {/* Page Title & Add Staff Action Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-[#1a56db]">
              <Users className="w-4 h-4" />
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 font-heading">
              Staff & Administrators
            </h1>
          </div>
          <p className="text-slate-600 text-xs sm:text-sm">
            Manage staff accounts, access and security.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAddStaffModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#1a56db] hover:bg-blue-700 text-white rounded-xl text-xs sm:text-sm font-bold shadow-sm transition-colors cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          <span>+ Add Staff</span>
        </button>
      </div>

      {/* Improved Filter Bar with Search, Department, Status and Role Chips */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
        {/* Row 1: Search & Dropdown Filters */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search Box */}
          <div className="md:col-span-6 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, username, email or role..."
              className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db] transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Department Filter */}
          <div className="md:col-span-3">
            <div className="relative">
              <select
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value as any)}
                className="w-full px-3 py-2 text-xs sm:text-sm border border-slate-200 rounded-xl bg-slate-50 text-slate-700 font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db] cursor-pointer"
              >
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept === 'All' ? 'All Departments' : `${dept} Department`}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Status Filter */}
          <div className="md:col-span-3">
            <div className="relative">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="w-full px-3 py-2 text-xs sm:text-sm border border-slate-200 rounded-xl bg-slate-50 text-slate-700 font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db] cursor-pointer"
              >
                {STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st === 'All' ? 'All Statuses' : `Status: ${st}`}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Row 2: Clean Compact Role Filter Chips */}
        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider mr-1 flex items-center gap-1">
              <Filter className="w-3 h-3 text-slate-400" />
              Role:
            </span>
            {ROLE_CHIPS.map((roleChip) => {
              const isSelected = roleFilter === roleChip;
              return (
                <button
                  key={roleChip}
                  type="button"
                  onClick={() => setRoleFilter(roleChip)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer select-none ${
                    isSelected
                      ? 'bg-[#1a56db] text-white shadow-xs'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  {roleChip === 'All' ? 'All Roles' : roleChip}
                </button>
              );
            })}
          </div>

          {(searchQuery || departmentFilter !== 'All' || statusFilter !== 'All' || roleFilter !== 'All') && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setDepartmentFilter('All');
                setStatusFilter('All');
                setRoleFilter('All');
              }}
              className="text-xs font-semibold text-slate-500 hover:text-rose-600 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Staff Accounts Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Staff Records
            </span>
            <span className="px-2 py-0.5 rounded-full bg-blue-100 text-[#1a56db] text-xs font-extrabold">
              {filteredStaff.length} of {staffList.length} Accounts
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/50 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-3.5 px-4">Staff Member</th>
                <th className="py-3.5 px-4">Department</th>
                <th className="py-3.5 px-4">Role</th>
                <th className="py-3.5 px-4">Account Status</th>
                <th className="py-3.5 px-4">Password Status</th>
                <th className="py-3.5 px-4">Last Login</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
              {filteredStaff.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <Users className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                    <p className="font-semibold">No staff records match your criteria.</p>
                    <p className="text-xs text-slate-500 mt-1">Try adjusting your search terms or filters.</p>
                  </td>
                </tr>
              ) : (
                filteredStaff.map((staff) => {
                  const isLocked = staff.accountStatus === 'Locked';
                  const isDisabled = staff.accountStatus === 'Disabled';
                  const isTempPassword = staff.passwordStatus === 'Temporary Password';

                  return (
                    <tr
                      key={staff.id}
                      className={`hover:bg-slate-50/80 transition-colors ${
                        isLocked ? 'bg-rose-50/30' : isDisabled ? 'bg-slate-50/40 opacity-80' : ''
                      }`}
                    >
                      {/* Staff Member & Avatar */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs flex-shrink-0 ${
                              isLocked
                                ? 'bg-rose-100 text-rose-700 border border-rose-200'
                                : isDisabled
                                ? 'bg-slate-200 text-slate-600'
                                : 'bg-blue-50 text-[#1a56db] border border-blue-100'
                            }`}
                          >
                            {staff.name.charAt(0)}
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 flex items-center gap-1.5">
                              <span>{staff.name}</span>
                              {staff.id === 'STF-001' && (
                                <span className="px-1.5 py-0.5 rounded bg-blue-100 text-[#1a56db] text-[10px] font-extrabold uppercase">
                                  Current User
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-slate-500 font-mono">
                              @{staff.username} • {staff.email}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Department */}
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-slate-100 text-slate-700">
                          {staff.department}
                        </span>
                      </td>

                      {/* Role */}
                      <td className="py-3.5 px-4">
                        <span className="font-medium text-slate-800">{staff.role}</span>
                      </td>

                      {/* Account Status Badge */}
                      <td className="py-3.5 px-4">
                        {isLocked ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-700 border border-rose-200 animate-pulse">
                            <Lock className="w-3 h-3" />
                            <span>🔒 Account Locked</span>
                          </span>
                        ) : isDisabled ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-slate-200 text-slate-700">
                            <UserX className="w-3 h-3 text-slate-500" />
                            <span>Disabled</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                            <UserCheck className="w-3 h-3 text-emerald-600" />
                            <span>Active</span>
                          </span>
                        )}
                      </td>

                      {/* Password Status */}
                      <td className="py-3.5 px-4">
                        {isTempPassword ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                            <Key className="w-3 h-3 text-amber-600" />
                            <span>Temporary Password</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-100">
                            <Check className="w-3 h-3 text-blue-600" />
                            <span>Password Set</span>
                          </span>
                        )}
                      </td>

                      {/* Last Login */}
                      <td className="py-3.5 px-4 text-xs text-slate-600">
                        {staff.lastLogin}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {staff.id === 'STF-001' || staff.email === currentUserEmail ? (
                            <span className="text-[11px] font-medium text-slate-400 italic">
                              You cannot delete the account currently in use.
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setDeleteConfirmStaff(staff)}
                              className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1"
                              title="Delete Staff Account"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete Account</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleOpenManage(staff)}
                            className="px-3 py-1.5 bg-[#1a56db] hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
                            title="Manage Account Security & Roles"
                          >
                            Manage
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Staff Profile & Security Management Drawer / Modal */}
      {isManageModalOpen && selectedStaff && (
        <div className="fixed inset-0 z-50 overflow-hidden flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
            onClick={() => setIsManageModalOpen(false)}
          />

          <div className="relative bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto z-10 animate-fade-in">
            {/* Header */}
            <div className="p-6 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-3">
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center font-extrabold text-lg ${
                    selectedStaff.accountStatus === 'Locked'
                      ? 'bg-rose-100 text-rose-700'
                      : 'bg-blue-100 text-[#1a56db]'
                  }`}
                >
                  {selectedStaff.name.charAt(0)}
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-slate-900 font-heading">
                    {selectedStaff.name}
                  </h3>
                  <p className="text-xs text-slate-500 font-mono">
                    ID: {selectedStaff.id} • @{selectedStaff.username}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsManageModalOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content Body */}
            <div className="p-6 space-y-6">
              {/* Account Security Alert if Locked */}
              {selectedStaff.accountStatus === 'Locked' && (
                <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 flex items-start gap-3">
                  <ShieldAlert className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-rose-900 uppercase tracking-wider">
                      Account Locked by System Security
                    </h4>
                    <p className="text-xs text-rose-700 leading-relaxed">
                      This staff account was locked after reaching 3 consecutive invalid authentication attempts. As IT Super Admin, you can review the profile and manually unlock access.
                    </p>
                  </div>
                </div>
              )}

              {/* Staff Details Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 space-y-1">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    Full Name
                  </span>
                  <div className="text-sm font-bold text-slate-900">{selectedStaff.name}</div>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 space-y-1">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    Staff ID
                  </span>
                  <div className="text-sm font-mono font-bold text-slate-900">{selectedStaff.id}</div>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 space-y-1">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    Username
                  </span>
                  <div className="text-sm font-mono text-slate-800">{selectedStaff.username}</div>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 space-y-1">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    Email Address
                  </span>
                  <div className="text-sm text-slate-800">{selectedStaff.email}</div>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 space-y-1">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    Department
                  </span>
                  <div className="text-sm font-bold text-[#1a56db]">{selectedStaff.department}</div>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 space-y-1">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    Role Title
                  </span>
                  <div className="text-sm font-bold text-slate-900">{selectedStaff.role}</div>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 space-y-1">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    Account Status
                  </span>
                  <div>
                    {selectedStaff.accountStatus === 'Locked' ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-800">
                        <Lock className="w-3 h-3" /> Locked
                      </span>
                    ) : selectedStaff.accountStatus === 'Disabled' ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-200 text-slate-700">
                        <UserX className="w-3 h-3" /> Disabled
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                        <UserCheck className="w-3 h-3" /> Active
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 space-y-1">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    Password Status
                  </span>
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-xs font-bold ${selectedStaff.passwordStatus === 'Temporary Password' ? 'text-amber-700' : 'text-slate-800'}`}>
                      {selectedStaff.passwordStatus || 'Password Set'}
                    </span>
                    {selectedStaff.passwordStatus === 'Temporary Password' && (
                      <button
                        type="button"
                        onClick={() => {
                          setSimulateLoginStaff(selectedStaff);
                          setNewSimulatedPassword('');
                          setConfirmSimulatedPassword('');
                          setSimulatedPasswordError(null);
                        }}
                        className="text-[10px] font-bold text-[#1a56db] hover:underline"
                        title="Simulate user logging in and setting password"
                      >
                        [ Set New Password ]
                      </button>
                    )}
                  </div>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 space-y-1">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    Last Login Timestamp
                  </span>
                  <div className="text-xs text-slate-700">{selectedStaff.lastLogin}</div>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 space-y-1">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    Account Created
                  </span>
                  <div className="text-xs text-slate-700">{selectedStaff.accountCreated}</div>
                </div>
              </div>

              {/* Administrative Notes */}
              {selectedStaff.notes && (
                <div className="p-3.5 bg-blue-50/50 rounded-xl border border-blue-100 text-xs text-slate-700">
                  <span className="font-bold text-slate-900 block mb-1">Administrative Notes:</span>
                  <p>{selectedStaff.notes}</p>
                </div>
              )}

              {/* Account Management & Security Actions */}
              <div className="pt-4 border-t border-slate-200 space-y-3">
                <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                  Administrative Account Actions
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Unlock Account Action */}
                  {selectedStaff.accountStatus === 'Locked' && (
                    <button
                      type="button"
                      onClick={() => handleUnlockAccount(selectedStaff.id)}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors cursor-pointer"
                    >
                      <Unlock className="w-4 h-4" />
                      <span>Unlock Account</span>
                    </button>
                  )}

                  {/* Disable / Enable Account */}
                  {selectedStaff.accountStatus === 'Active' ? (
                    <button
                      type="button"
                      onClick={() => handleDisableAccount(selectedStaff.id)}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold shadow-xs transition-colors cursor-pointer"
                    >
                      <UserX className="w-4 h-4 text-amber-400" />
                      <span>Disable Account</span>
                    </button>
                  ) : selectedStaff.accountStatus === 'Disabled' ? (
                    <button
                      type="button"
                      onClick={() => handleEnableAccount(selectedStaff.id)}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors cursor-pointer"
                    >
                      <UserCheck className="w-4 h-4" />
                      <span>Enable Account</span>
                    </button>
                  ) : null}

                  {/* Reset Password Action */}
                  <button
                    type="button"
                    onClick={() => handleResetPassword(selectedStaff)}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-50 hover:bg-blue-100 text-[#1a56db] border border-blue-200 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                  >
                    <KeyRound className="w-4 h-4" />
                    <span>Reset Password</span>
                  </button>

                  {/* Delete Staff Account Action */}
                  <button
                    type="button"
                    onClick={() => handleDeleteRequest(selectedStaff)}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Delete Account</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-end">
              <button
                type="button"
                onClick={() => setIsManageModalOpen(false)}
                className="px-5 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                Close Drawer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Staff Account Confirmation Dialog */}
      {deleteConfirmStaff && (
        <div className="fixed inset-0 z-50 overflow-hidden flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
            onClick={() => setDeleteConfirmStaff(null)}
          />

          <div className="relative bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full p-6 z-10 animate-fade-in space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div className="text-center space-y-2">
              <h3 className="text-lg font-extrabold text-slate-900 font-heading">
                Delete Staff Account?
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Are you sure you want to delete this staff account? This action cannot be undone.
              </p>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-700 space-y-1">
              <div><strong>Staff ID:</strong> {deleteConfirmStaff.id}</div>
              <div><strong>Department:</strong> {deleteConfirmStaff.department}</div>
              <div><strong>Role:</strong> {deleteConfirmStaff.role}</div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3">
              <button
                type="button"
                onClick={() => setDeleteConfirmStaff(null)}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors cursor-pointer"
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Staff Account Modal */}
      {isAddStaffModalOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
            onClick={() => setIsAddStaffModalOpen(false)}
          />

          <div className="relative bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full max-h-[90vh] overflow-y-auto z-10 animate-fade-in">
            {/* Header */}
            <div className="p-6 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-[#1a56db]">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 font-heading">
                    Create Staff Account
                  </h3>
                  <p className="text-xs text-slate-500">
                    Register a new authorized Polymed SACCO staff member.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsAddStaffModalOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleCreateStaff} className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={newStaff.name}
                  onChange={(e) => setNewStaff({ ...newStaff, name: e.target.value })}
                  placeholder="e.g. Chikondi Banda"
                  className="w-full px-3.5 py-2 text-xs sm:text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Username <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={newStaff.username}
                    onChange={(e) => setNewStaff({ ...newStaff, username: e.target.value })}
                    placeholder="e.g. chikondi.banda"
                    className="w-full px-3.5 py-2 text-xs sm:text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Email Address <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={newStaff.email}
                    onChange={(e) => setNewStaff({ ...newStaff, email: e.target.value })}
                    placeholder="e.g. c.banda@polymedsacco.mw"
                    className="w-full px-3.5 py-2 text-xs sm:text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Department
                  </label>
                  <select
                    value={newStaff.department}
                    onChange={(e) => setNewStaff({ ...newStaff, department: e.target.value as any })}
                    className="w-full px-3.5 py-2 text-xs sm:text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db] cursor-pointer"
                  >
                    <option value="IT">IT Department</option>
                    <option value="Loans">Loans Department</option>
                    <option value="Membership">Membership Department</option>
                    <option value="Operations">Operations Department</option>
                    <option value="CEO">CEO / Executive</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Role Title
                  </label>
                  <input
                    type="text"
                    value={newStaff.role}
                    onChange={(e) => setNewStaff({ ...newStaff, role: e.target.value })}
                    placeholder="e.g. Credit Officer"
                    className="w-full px-3.5 py-2 text-xs sm:text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Initial Account Status
                </label>
                <select
                  value={newStaff.accountStatus}
                  onChange={(e) => setNewStaff({ ...newStaff, accountStatus: e.target.value as any })}
                  className="w-full px-3.5 py-2 text-xs sm:text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db] cursor-pointer"
                >
                  <option value="Active">Active</option>
                  <option value="Disabled">Disabled</option>
                </select>
              </div>

              {/* Notice: Password will be automatically generated */}
              <div className="p-3 bg-blue-50 border border-blue-100 rounded-xl text-xs text-slate-700 space-y-1">
                <div className="font-bold text-[#1a56db] flex items-center gap-1.5">
                  <Key className="w-3.5 h-3.5" />
                  <span>Automatic Temporary Password Generation</span>
                </div>
                <p className="text-slate-600 leading-relaxed">
                  A high-entropy temporary password will be automatically generated upon creation and displayed to you once. The staff member will be required to change it on their first login.
                </p>
              </div>

              {/* Actions */}
              <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsAddStaffModalOpen(false)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#1a56db] hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors cursor-pointer"
                >
                  Create Staff Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Temporary Password Reveal Modal (Shown ONCE right after staff creation or reset) */}
      {tempPasswordModal.isOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
            onClick={() => setTempPasswordModal((prev) => ({ ...prev, isOpen: false }))}
          />

          <div className="relative bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full p-6 z-10 animate-fade-in space-y-5">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>

            <div className="text-center space-y-1">
              <h3 className="text-lg font-extrabold text-slate-900 font-heading">
                Staff Account Created
              </h3>
              <p className="text-xs text-slate-600">
                Temporary credentials for <strong>{tempPasswordModal.staffName}</strong> (@{tempPasswordModal.username})
              </p>
            </div>

            {/* Generated Temporary Password Box */}
            <div className="p-4 bg-slate-900 text-white rounded-xl space-y-2 text-center">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Temporary Password
              </span>
              <div className="text-xl sm:text-2xl font-mono font-black text-amber-400 tracking-wider select-all">
                {tempPasswordModal.tempPassword}
              </div>
              <button
                type="button"
                onClick={handleCopyTempPassword}
                className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                {tempPasswordModal.isCopied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Password</span>
                  </>
                )}
              </button>
            </div>

            {/* Important Notice */}
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 space-y-1">
              <div className="font-bold flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                <span>One-Time Notification</span>
              </div>
              <p className="text-amber-800 leading-relaxed">
                Provide this temporary password securely to the staff member. They will be prompted to set a permanent password upon their initial sign in.
              </p>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setTempPasswordModal((prev) => ({ ...prev, isOpen: false }))}
                className="w-full py-2.5 bg-[#1a56db] hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Simulate First Login Password Change UI Modal */}
      {simulateLoginStaff && (
        <div className="fixed inset-0 z-50 overflow-hidden flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
            onClick={() => setSimulateLoginStaff(null)}
          />

          <div className="relative bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full p-6 z-10 animate-fade-in space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <Key className="w-5 h-5 text-[#1a56db]" />
                <h3 className="text-base font-extrabold text-slate-900 font-heading">
                  First Login: Force Password Change
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSimulateLoginStaff(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-600">
              Simulating initial login flow for <strong>{simulateLoginStaff.name}</strong> (@{simulateLoginStaff.username}). Setting a new password will update account state from <em>Temporary Password</em> to <em>Password Set</em>.
            </p>

            {simulatedPasswordError && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                <span>{simulatedPasswordError}</span>
              </div>
            )}

            <form onSubmit={handleSimulateFirstLoginPasswordChange} className="space-y-3">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  New Password <span className="text-rose-500">*</span>
                </label>
                <input
                  type="password"
                  required
                  value={newSimulatedPassword}
                  onChange={(e) => setNewSimulatedPassword(e.target.value)}
                  placeholder="Enter new permanent password"
                  className="w-full px-3.5 py-2 text-xs sm:text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db]"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Confirm New Password <span className="text-rose-500">*</span>
                </label>
                <input
                  type="password"
                  required
                  value={confirmSimulatedPassword}
                  onChange={(e) => setConfirmSimulatedPassword(e.target.value)}
                  placeholder="Confirm new permanent password"
                  className="w-full px-3.5 py-2 text-xs sm:text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSimulateLoginStaff(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#1a56db] hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors cursor-pointer"
                >
                  Set New Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
