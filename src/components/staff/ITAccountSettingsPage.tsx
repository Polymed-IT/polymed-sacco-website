import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  UserCheck,
  Shield,
  Clock,
  Mail,
  KeyRound,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  LogOut,
  Save,
  Check,
  X,
  Laptop,
  Globe,
  Smartphone,
  ShieldCheck,
  ShieldAlert,
  User,
  Building,
  Key,
  Info
} from 'lucide-react';
import {
  ITAccountSettingsData,
  loadAccountSettings,
  saveAccountSettings,
  ACCOUNT_SETTINGS_UPDATE_EVENT,
} from '../../data/mockAccountSettings';

interface ITAccountSettingsPageProps {
  authUser?: any;
  onLogout?: () => void;
  onNavigate: (path: string) => void;
}

export const ITAccountSettingsPage: React.FC<ITAccountSettingsPageProps> = ({
  authUser,
  onLogout,
  onNavigate,
}) => {
  // Main settings state
  const [settings, setSettings] = useState<ITAccountSettingsData>(loadAccountSettings);

  // Sync settings if updated from other components
  useEffect(() => {
    const handleUpdate = () => {
      setSettings(loadAccountSettings());
    };
    window.addEventListener(ACCOUNT_SETTINGS_UPDATE_EVENT, handleUpdate);
    window.addEventListener('storage', handleUpdate);
    return () => {
      window.removeEventListener(ACCOUNT_SETTINGS_UPDATE_EVENT, handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, []);

  // Toast Notification State
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // --- 1. Profile Edit State & Modal ---
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [editDisplayName, setEditDisplayName] = useState(settings.profile.displayName);
  const [displayNameError, setDisplayNameError] = useState<string | null>(null);

  const handleOpenEditProfile = () => {
    setEditDisplayName(settings.profile.displayName);
    setDisplayNameError(null);
    setIsEditProfileOpen(true);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = editDisplayName.trim();
    if (!cleanName || cleanName.length < 2) {
      setDisplayNameError('Please enter a valid display name (at least 2 characters).');
      return;
    }

    const updated: ITAccountSettingsData = {
      ...settings,
      profile: {
        ...settings.profile,
        displayName: cleanName,
      },
    };

    setSettings(updated);
    saveAccountSettings(updated);
    setIsEditProfileOpen(false);
    showToast('Profile updated successfully.');
  };

  // --- 2. Change Username State & Confirmation ---
  const [newUsernameInput, setNewUsernameInput] = useState('');
  const [usernameError, setUsernameError] = useState<string | null>(null);
  const [isUsernameConfirmOpen, setIsUsernameConfirmOpen] = useState(false);

  const validateUsername = (uname: string): boolean => {
    const clean = uname.trim();
    if (!clean || clean.length < 3) {
      setUsernameError('Please enter a valid username (minimum 3 characters).');
      return false;
    }
    // Allow alphanumeric, dots, hyphens, and underscores
    const regex = /^[a-zA-Z0-9._-]+$/;
    if (!regex.test(clean)) {
      setUsernameError('Please enter a valid username (letters, numbers, dots, hyphens, underscores only).');
      return false;
    }
    setUsernameError(null);
    return true;
  };

  const handleTriggerUsernameChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateUsername(newUsernameInput)) {
      setIsUsernameConfirmOpen(true);
    }
  };

  const handleConfirmUsernameChange = () => {
    const clean = newUsernameInput.trim().toLowerCase();
    const updated: ITAccountSettingsData = {
      ...settings,
      profile: {
        ...settings.profile,
        username: clean,
      },
    };
    setSettings(updated);
    saveAccountSettings(updated);
    setIsUsernameConfirmOpen(false);
    setNewUsernameInput('');
    showToast('Username updated successfully.');
  };

  // --- 3. Change Password State & Validation ---
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [isPasswordConfirmOpen, setIsPasswordConfirmOpen] = useState(false);

  // Live password requirement checks
  const pwHasMinLength = newPassword.length >= 8;
  const pwHasUppercase = /[A-Z]/.test(newPassword);
  const pwHasLowercase = /[a-z]/.test(newPassword);
  const pwHasNumber = /[0-9]/.test(newPassword);
  const isPasswordValid = pwHasMinLength && pwHasUppercase && pwHasLowercase && pwHasNumber;

  const handleTriggerPasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);

    if (!currentPassword) {
      setPasswordError('Please enter your current password.');
      return;
    }

    if (!newPassword) {
      setPasswordError('Please enter a new password.');
      return;
    }

    if (!isPasswordValid) {
      setPasswordError('Password does not meet the required security requirements.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('Passwords do not match.');
      return;
    }

    setIsPasswordConfirmOpen(true);
  };

  const handleConfirmPasswordChange = () => {
    const updated: ITAccountSettingsData = {
      ...settings,
      profile: {
        ...settings.profile,
        lastPasswordChange: new Date().toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
      },
    };
    setSettings(updated);
    saveAccountSettings(updated);
    setIsPasswordConfirmOpen(false);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    showToast('Password changed successfully.');
  };

  // --- 4. Recovery Email State & Confirmation ---
  const [newRecoveryEmail, setNewRecoveryEmail] = useState('');
  const [recoveryEmailError, setRecoveryEmailError] = useState<string | null>(null);
  const [isRecoveryEmailConfirmOpen, setIsRecoveryEmailConfirmOpen] = useState(false);

  const validateRecoveryEmail = (email: string): boolean => {
    const clean = email.trim();
    if (!clean) {
      setRecoveryEmailError('Please enter a valid recovery email.');
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(clean)) {
      setRecoveryEmailError('Please enter a valid recovery email.');
      return false;
    }
    setRecoveryEmailError(null);
    return true;
  };

  const handleTriggerRecoveryEmailChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateRecoveryEmail(newRecoveryEmail)) {
      setIsRecoveryEmailConfirmOpen(true);
    }
  };

  const handleConfirmRecoveryEmailChange = () => {
    const clean = newRecoveryEmail.trim().toLowerCase();
    const updated: ITAccountSettingsData = {
      ...settings,
      profile: {
        ...settings.profile,
        recoveryEmail: clean,
      },
      security: {
        ...settings.security,
        recoveryEmailConfigured: true,
      },
    };
    setSettings(updated);
    saveAccountSettings(updated);
    setIsRecoveryEmailConfirmOpen(false);
    setNewRecoveryEmail('');
    showToast('Recovery email updated successfully.');
  };

  // --- 5. Inactivity Timeout State ---
  const [selectedTimeout, setSelectedTimeout] = useState<1 | 2 | 3 | 4 | 5>(
    settings.session.inactivityTimeoutMinutes
  );
  const [isTimeoutConfirmOpen, setIsTimeoutConfirmOpen] = useState(false);
  const [pendingTimeout, setPendingTimeout] = useState<1 | 2 | 3 | 4 | 5>(1);

  const handleSelectTimeout = (mins: 1 | 2 | 3 | 4 | 5) => {
    if (mins === settings.session.inactivityTimeoutMinutes) return;
    setPendingTimeout(mins);
    setIsTimeoutConfirmOpen(true);
  };

  const handleConfirmTimeoutChange = () => {
    setSelectedTimeout(pendingTimeout);
    const updated: ITAccountSettingsData = {
      ...settings,
      session: {
        ...settings.session,
        inactivityTimeoutMinutes: pendingTimeout,
      },
    };
    setSettings(updated);
    saveAccountSettings(updated);
    setIsTimeoutConfirmOpen(false);
    showToast(`Session settings updated successfully. Inactivity timeout set to ${pendingTimeout} minute${pendingTimeout > 1 ? 's' : ''}.`);
  };

  // --- 6. Concurrent Sessions State ---
  const [selectedConcurrentSessions, setSelectedConcurrentSessions] = useState<1 | 2 | 3 | 4 | 5>(
    settings.session.maxConcurrentSessions
  );
  const [isConcurrentConfirmOpen, setIsConcurrentConfirmOpen] = useState(false);
  const [pendingConcurrent, setPendingConcurrent] = useState<1 | 2 | 3 | 4 | 5>(1);

  const handleSelectConcurrentSessions = (count: 1 | 2 | 3 | 4 | 5) => {
    if (count === settings.session.maxConcurrentSessions) return;
    setPendingConcurrent(count);
    setIsConcurrentConfirmOpen(true);
  };

  const handleConfirmConcurrentChange = () => {
    setSelectedConcurrentSessions(pendingConcurrent);
    const updated: ITAccountSettingsData = {
      ...settings,
      session: {
        ...settings.session,
        maxConcurrentSessions: pendingConcurrent,
      },
    };
    setSettings(updated);
    saveAccountSettings(updated);
    setIsConcurrentConfirmOpen(false);
    showToast('Security settings updated successfully.');
  };

  // --- 7. Sign Out Handler ---
  const handleSignOut = () => {
    if (onLogout) {
      onLogout();
    } else {
      onNavigate('/staff/login');
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3.5 rounded-xl shadow-2xl flex items-center gap-3 border border-slate-700 animate-in fade-in slide-in-from-bottom-4 duration-200">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
          <span className="text-sm font-semibold">{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="ml-2 text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top Header & Breadcrumbs */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <button
            type="button"
            onClick={() => onNavigate('/staff/it')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#1a56db] transition-colors mb-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to IT Dashboard</span>
          </button>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-[#1a56db] shadow-xs">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight font-heading">
                Account Settings
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
                Manage your IT administrator account, security and recovery options.
              </p>
            </div>
          </div>
        </div>

        {/* Quick Sign Out Action */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Grid: Profile & Security Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* ========================================================= */}
        {/* 1. PROFILE INFORMATION CARD                               */}
        {/* ========================================================= */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6">
          <div className="flex items-center justify-between pb-4 mb-5 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#1a56db] flex items-center justify-center">
                <User className="w-4 h-4" />
              </div>
              <h2 className="text-base font-bold text-slate-900 font-heading">
                Profile Information
              </h2>
            </div>
            <button
              type="button"
              onClick={handleOpenEditProfile}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-[#1a56db] bg-blue-50 hover:bg-blue-100 transition-colors cursor-pointer"
            >
              <span>Edit Profile</span>
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            {/* Avatar */}
            <div className="relative">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#1a56db] to-[#0d3ea8] text-white flex items-center justify-center font-heading font-black text-2xl shadow-md border-2 border-white">
                {settings.profile.displayName
                  .split(' ')
                  .map((n) => n[0])
                  .join('')
                  .substring(0, 2)
                  .toUpperCase() || 'AP'}
              </div>
              <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center" title="Account Active">
                <Check className="w-3 h-3 text-white stroke-[3]" />
              </div>
            </div>

            {/* Profile Meta */}
            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
              <div>
                <label className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 block mb-0.5">
                  Display Name
                </label>
                <div className="text-sm font-bold text-slate-900">
                  {settings.profile.displayName}
                </div>
              </div>

              <div>
                <label className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 block mb-0.5">
                  Username
                </label>
                <div className="text-sm font-semibold text-slate-700 font-mono">
                  {settings.profile.username}
                </div>
              </div>

              <div>
                <label className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 block mb-0.5">
                  Email Address
                </label>
                <div className="text-sm font-semibold text-slate-700">
                  {settings.profile.email}
                </div>
              </div>

              <div>
                <label className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 block mb-0.5">
                  Department & Role
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-800">
                    {settings.profile.department}
                  </span>
                  <span className="px-2 py-0.5 text-[11px] font-extrabold rounded-md bg-blue-100 text-[#1a56db]">
                    {settings.profile.role}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-500">
            <div>
              <span className="font-semibold text-slate-600">Account Created:</span> {settings.profile.accountCreated}
            </div>
            <div>
              <span className="font-semibold text-slate-600">Last Password Change:</span> {settings.profile.lastPasswordChange}
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* 2. SECURITY SETTINGS OVERVIEW                             */}
        {/* ========================================================= */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 pb-4 mb-4 border-b border-slate-100">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <h2 className="text-base font-bold text-slate-900 font-heading">
                Security Settings
              </h2>
            </div>

            <div className="space-y-3.5">
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-xs font-bold text-slate-700">Account Lockout</span>
                <span className="px-2.5 py-0.5 text-[11px] font-extrabold rounded-md bg-emerald-100 text-emerald-700">
                  {settings.security.accountLockout ? 'Enabled' : 'Disabled'}
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-xs font-bold text-slate-700">Failed Login Attempts</span>
                <span className="px-2.5 py-0.5 text-[11px] font-extrabold rounded-md bg-blue-100 text-[#1a56db]">
                  {settings.security.failedLoginThreshold} Attempts
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-xs font-bold text-slate-700">Password Protection</span>
                <span className="px-2.5 py-0.5 text-[11px] font-extrabold rounded-md bg-emerald-100 text-emerald-700">
                  {settings.security.passwordProtection ? 'Enabled' : 'Disabled'}
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-xs font-bold text-slate-700">Recovery Email</span>
                <span className="px-2.5 py-0.5 text-[11px] font-extrabold rounded-md bg-emerald-100 text-emerald-700">
                  {settings.security.recoveryEmailConfigured ? 'Configured' : 'Not Set'}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-500 flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
            <span>Protections applied per SACCO cybersecurity policy.</span>
          </div>
        </div>

      </div>

      {/* Grid: Username & Recovery Email */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* ========================================================= */}
        {/* 3. CHANGE USERNAME SECTION                                */}
        {/* ========================================================= */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6">
          <div className="flex items-center gap-2.5 pb-4 mb-4 border-b border-slate-100">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#1a56db] flex items-center justify-center">
              <UserCheck className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 font-heading">
                Change Username
              </h2>
              <p className="text-xs text-slate-500">
                Update the administrator handle used for internal logging.
              </p>
            </div>
          </div>

          <form onSubmit={handleTriggerUsernameChange} className="space-y-4">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 block">
                  Current Username
                </span>
                <span className="text-sm font-bold text-slate-800 font-mono">
                  {settings.profile.username}
                </span>
              </div>
              <span className="text-xs text-slate-500 bg-white px-2.5 py-1 rounded-md border border-slate-200">
                Primary Account
              </span>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">
                New Username <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={newUsernameInput}
                onChange={(e) => {
                  setNewUsernameInput(e.target.value);
                  if (usernameError) setUsernameError(null);
                }}
                placeholder="e.g. alex.phiri"
                className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db] transition-colors"
              />
              {usernameError && (
                <p className="text-xs text-rose-600 font-semibold mt-1.5 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>{usernameError}</span>
                </p>
              )}
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={!newUsernameInput.trim()}
                className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-[#1a56db] hover:bg-[#1546b8] disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-xs cursor-pointer"
              >
                Save Username
              </button>
            </div>
          </form>
        </div>

        {/* ========================================================= */}
        {/* 4. ACCOUNT RECOVERY (RECOVERY EMAIL)                      */}
        {/* ========================================================= */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 pb-4 mb-4 border-b border-slate-100">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Mail className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900 font-heading">
                  Account Recovery
                </h2>
                <p className="text-xs text-slate-500">
                  Designate a verified email address for emergency credential resets.
                </p>
              </div>
            </div>

            <form onSubmit={handleTriggerRecoveryEmailChange} className="space-y-4">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 block">
                    Recovery Email
                  </span>
                  <span className="text-sm font-bold text-slate-800">
                    {settings.profile.recoveryEmail}
                  </span>
                </div>
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
                  Verified
                </span>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  New Recovery Email <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  value={newRecoveryEmail}
                  onChange={(e) => {
                    setNewRecoveryEmail(e.target.value);
                    if (recoveryEmailError) setRecoveryEmailError(null);
                  }}
                  placeholder="e.g. it-recovery@polymedsacco.mw"
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db] transition-colors"
                />
                {recoveryEmailError && (
                  <p className="text-xs text-rose-600 font-semibold mt-1.5 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>{recoveryEmailError}</span>
                  </p>
                )}
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="submit"
                  disabled={!newRecoveryEmail.trim()}
                  className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-[#1a56db] hover:bg-[#1546b8] disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-xs cursor-pointer"
                >
                  Update Recovery Email
                </button>
              </div>
            </form>
          </div>

          {/* Account Recovery Warning Notice */}
          <div className="mt-4 p-3 bg-amber-50/80 border border-amber-200/80 rounded-xl text-xs text-amber-900 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <p className="leading-relaxed font-medium">
              Keep your recovery email up to date. It will be used for future account recovery and OTP verification.
            </p>
          </div>
        </div>

      </div>

      {/* ========================================================= */}
      {/* 5. CHANGE PASSWORD SECTION                                */}
      {/* ========================================================= */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6">
        <div className="flex items-center gap-2.5 pb-4 mb-4 border-b border-slate-100">
          <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
            <Lock className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 font-heading">
              Change Password
            </h2>
            <p className="text-xs text-slate-500">
              Update your account password following mandatory SACCO password complexity standards.
            </p>
          </div>
        </div>

        <form onSubmit={handleTriggerPasswordChange} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Password Inputs (Left Column) */}
          <div className="lg:col-span-7 space-y-4">
            
            {/* Current Password */}
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">
                Current Password <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  type={showCurrentPw ? 'text' : 'password'}
                  value={currentPassword}
                  onChange={(e) => {
                    setCurrentPassword(e.target.value);
                    if (passwordError) setPasswordError(null);
                  }}
                  placeholder="Enter current password"
                  className="w-full pl-3.5 pr-10 py-2.5 bg-white border border-slate-300 rounded-xl text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db] transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPw(!showCurrentPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showCurrentPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* New Password */}
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">
                New Password <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  type={showNewPw ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                    if (passwordError) setPasswordError(null);
                  }}
                  placeholder="Enter new strong password"
                  className="w-full pl-3.5 pr-10 py-2.5 bg-white border border-slate-300 rounded-xl text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db] transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPw(!showNewPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showNewPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Confirm New Password */}
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">
                Confirm New Password <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  type={showConfirmPw ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (passwordError) setPasswordError(null);
                  }}
                  placeholder="Re-enter new password"
                  className="w-full pl-3.5 pr-10 py-2.5 bg-white border border-slate-300 rounded-xl text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db] transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPw(!showConfirmPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showConfirmPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {passwordError && (
              <p className="text-xs text-rose-600 font-semibold flex items-center gap-1.5 bg-rose-50 p-2.5 rounded-lg border border-rose-200">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{passwordError}</span>
              </p>
            )}

            <div className="pt-2">
              <button
                type="submit"
                disabled={!currentPassword || !newPassword || !confirmPassword}
                className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-[#1a56db] hover:bg-[#1546b8] disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-xs cursor-pointer"
              >
                Change Password
              </button>
            </div>

          </div>

          {/* Password Requirements Checklist (Right Column) */}
          <div className="lg:col-span-5 bg-slate-50 rounded-xl border border-slate-200/80 p-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 pb-2 mb-3 border-b border-slate-200">
                <KeyRound className="w-4 h-4 text-slate-600" />
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Password Requirements
                </h3>
              </div>

              <p className="text-xs text-slate-600 mb-3">
                Password must contain:
              </p>

              <ul className="space-y-2.5 text-xs">
                <li className={`flex items-center gap-2 font-medium ${pwHasMinLength ? 'text-emerald-700' : 'text-slate-600'}`}>
                  <div className={`w-4 h-4 rounded-full flex items-center justify-center ${pwHasMinLength ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-400'}`}>
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </div>
                  <span>At least 8 characters</span>
                </li>

                <li className={`flex items-center gap-2 font-medium ${pwHasUppercase ? 'text-emerald-700' : 'text-slate-600'}`}>
                  <div className={`w-4 h-4 rounded-full flex items-center justify-center ${pwHasUppercase ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-400'}`}>
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </div>
                  <span>At least one uppercase letter</span>
                </li>

                <li className={`flex items-center gap-2 font-medium ${pwHasLowercase ? 'text-emerald-700' : 'text-slate-600'}`}>
                  <div className={`w-4 h-4 rounded-full flex items-center justify-center ${pwHasLowercase ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-400'}`}>
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </div>
                  <span>At least one lowercase letter</span>
                </li>

                <li className={`flex items-center gap-2 font-medium ${pwHasNumber ? 'text-emerald-700' : 'text-slate-600'}`}>
                  <div className={`w-4 h-4 rounded-full flex items-center justify-center ${pwHasNumber ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-400'}`}>
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </div>
                  <span>At least one number</span>
                </li>
              </ul>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-200 text-[11px] text-slate-500">
              Passwords are encrypted using Argon2 / AES-256 standard protocols.
            </div>
          </div>

        </form>
      </div>

      {/* Grid: Session Security & Concurrent Sessions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* ========================================================= */}
        {/* 6. SESSION SECURITY (INACTIVITY TIMEOUT)                  */}
        {/* ========================================================= */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6">
          <div className="flex items-center gap-2.5 pb-4 mb-4 border-b border-slate-100">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#1a56db] flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 font-heading">
                Session Security
              </h2>
              <p className="text-xs text-slate-500">
                Configure automatic inactivity timeout policy for IT Super Admin sessions.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <div>
                  <span className="text-xs font-bold text-slate-800 block">
                    Automatic Logout
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Terminates session on prolonged inactivity
                  </span>
                </div>
              </div>
              <span className="px-2.5 py-0.5 text-xs font-extrabold rounded-md bg-emerald-100 text-emerald-700">
                Enabled
              </span>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-2">
                Inactivity Timeout Duration
              </label>
              <div className="grid grid-cols-5 gap-2">
                {([1, 2, 3, 4, 5] as (1 | 2 | 3 | 4 | 5)[]).map((mins) => {
                  const isSelected = selectedTimeout === mins;
                  return (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => handleSelectTimeout(mins)}
                      className={`py-2.5 px-2 rounded-xl text-center font-bold text-xs transition-all cursor-pointer border ${
                        isSelected
                          ? 'bg-[#1a56db] text-white border-[#1a56db] shadow-xs ring-2 ring-[#1a56db]/20'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 hover:border-slate-300'
                      }`}
                    >
                      <div>{mins} min</div>
                      <div className={`text-[10px] font-medium ${isSelected ? 'text-blue-100' : 'text-slate-400'}`}>
                        {mins === 1 ? 'Default' : ''}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="p-3 bg-blue-50/70 border border-blue-100 rounded-xl text-xs text-blue-900 flex items-start gap-2">
              <Info className="w-4 h-4 text-[#1a56db] flex-shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                Activity is automatically refreshed by mouse movement, mouse clicks, keyboard input, touch interactions, or dashboard navigation.
              </p>
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* 7. CONCURRENT SESSIONS & ACTIVE STATUS                    */}
        {/* ========================================================= */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 pb-4 mb-4 border-b border-slate-100">
              <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
                <Laptop className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900 font-heading">
                  Concurrent Sessions
                </h2>
                <p className="text-xs text-slate-500">
                  Limit simultaneous active logins permitted across devices.
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-2">
                  Permitted Active Sessions
                </label>
                <div className="grid grid-cols-5 gap-2">
                  {([1, 2, 3, 4, 5] as (1 | 2 | 3 | 4 | 5)[]).map((count) => {
                    const isSelected = selectedConcurrentSessions === count;
                    return (
                      <button
                        key={count}
                        type="button"
                        onClick={() => handleSelectConcurrentSessions(count)}
                        className={`py-2.5 px-2 rounded-xl text-center font-bold text-xs transition-all cursor-pointer border ${
                          isSelected
                            ? 'bg-[#1a56db] text-white border-[#1a56db] shadow-xs ring-2 ring-[#1a56db]/20'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 hover:border-slate-300'
                        }`}
                      >
                        <div>{count} {count === 1 ? 'Session' : 'Sessions'}</div>
                        <div className={`text-[10px] font-medium ${isSelected ? 'text-blue-100' : 'text-slate-400'}`}>
                          {count === 1 ? 'Default' : ''}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Current Session Info */}
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-700">Current Session</span>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    Active
                  </span>
                </div>
                <div className="text-slate-600 grid grid-cols-1 sm:grid-cols-2 gap-1 text-[11px]">
                  <div>
                    <span className="text-slate-400">IP Address:</span> {settings.session.currentSession.ipAddress}
                  </div>
                  <div>
                    <span className="text-slate-400">Device:</span> {settings.session.currentSession.device}
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-slate-400">Location:</span> {settings.session.currentSession.location}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs text-slate-500">
              Need to terminate all sessions?
            </span>
            <button
              type="button"
              onClick={handleSignOut}
              className="text-xs font-bold text-rose-600 hover:text-rose-700 underline cursor-pointer"
            >
              Sign Out Now
            </button>
          </div>
        </div>

      </div>

      {/* ========================================================= */}
      {/* MODAL 1: EDIT PROFILE MODAL                               */}
      {/* ========================================================= */}
      {isEditProfileOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <User className="w-5 h-5 text-[#1a56db]" />
                <h3 className="text-base font-bold text-slate-900 font-heading">
                  Edit Profile Information
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsEditProfileOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4 py-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  Display Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={editDisplayName}
                  onChange={(e) => {
                    setEditDisplayName(e.target.value);
                    if (displayNameError) setDisplayNameError(null);
                  }}
                  placeholder="e.g. Alex Phiri"
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1a56db]/20 focus:border-[#1a56db] transition-colors"
                />
                {displayNameError && (
                  <p className="text-xs text-rose-600 font-semibold mt-1">
                    {displayNameError}
                  </p>
                )}
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-600 space-y-1">
                <div><span className="font-semibold text-slate-700">Email:</span> {settings.profile.email}</div>
                <div><span className="font-semibold text-slate-700">Department:</span> {settings.profile.department}</div>
                <div><span className="font-semibold text-slate-700">Role:</span> {settings.profile.role}</div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditProfileOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#1a56db] hover:bg-[#1546b8] transition-colors cursor-pointer shadow-xs"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 2: CONFIRM USERNAME CHANGE                          */}
      {/* ========================================================= */}
      {isUsernameConfirmOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 text-left animate-in fade-in zoom-in-95 duration-150">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#1a56db] flex items-center justify-center mb-4">
              <UserCheck className="w-6 h-6" />
            </div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 font-heading mb-2">
              Change Username?
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
              Are you sure you want to change your IT Super Admin username from <strong className="font-mono text-slate-900">{settings.profile.username}</strong> to <strong className="font-mono text-[#1a56db]">{newUsernameInput.trim().toLowerCase()}</strong>?
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsUsernameConfirmOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmUsernameChange}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#1a56db] hover:bg-[#1546b8] transition-colors cursor-pointer shadow-xs"
              >
                Save Username
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 3: CONFIRM PASSWORD CHANGE                          */}
      {/* ========================================================= */}
      {isPasswordConfirmOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 text-left animate-in fade-in zoom-in-95 duration-150">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mb-4">
              <Lock className="w-6 h-6" />
            </div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 font-heading mb-2">
              Change Password?
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
              Are you sure you want to update your administrator password? You will need to use your new password for subsequent logins.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsPasswordConfirmOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmPasswordChange}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#1a56db] hover:bg-[#1546b8] transition-colors cursor-pointer shadow-xs"
              >
                Change Password
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 4: CONFIRM RECOVERY EMAIL CHANGE                    */}
      {/* ========================================================= */}
      {isRecoveryEmailConfirmOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 text-left animate-in fade-in zoom-in-95 duration-150">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
              <Mail className="w-6 h-6" />
            </div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 font-heading mb-2">
              Update Recovery Email?
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
              Are you sure you want to update your recovery email address to <strong className="text-[#1a56db]">{newRecoveryEmail.trim().toLowerCase()}</strong>?
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsRecoveryEmailConfirmOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmRecoveryEmailChange}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#1a56db] hover:bg-[#1546b8] transition-colors cursor-pointer shadow-xs"
              >
                Update Recovery Email
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 5: CONFIRM TIMEOUT CHANGE                           */}
      {/* ========================================================= */}
      {isTimeoutConfirmOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 text-left animate-in fade-in zoom-in-95 duration-150">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#1a56db] flex items-center justify-center mb-4">
              <Clock className="w-6 h-6" />
            </div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 font-heading mb-2">
              Update Inactivity Timeout?
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
              Set automatic inactivity timeout to <strong className="text-[#1a56db]">{pendingTimeout} minute{pendingTimeout > 1 ? 's' : ''}</strong>? Sessions without user interaction will automatically lock after this duration.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsTimeoutConfirmOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmTimeoutChange}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#1a56db] hover:bg-[#1546b8] transition-colors cursor-pointer shadow-xs"
              >
                Confirm & Apply
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 6: CONFIRM CONCURRENT SESSIONS CHANGE               */}
      {/* ========================================================= */}
      {isConcurrentConfirmOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 text-left animate-in fade-in zoom-in-95 duration-150">
            <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center mb-4">
              <Laptop className="w-6 h-6" />
            </div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 font-heading mb-2">
              Update Concurrent Session Limit?
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
              Set maximum permitted concurrent sessions to <strong className="text-[#1a56db]">{pendingConcurrent} {pendingConcurrent === 1 ? 'Session' : 'Sessions'}</strong>?
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsConcurrentConfirmOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmConcurrentChange}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#1a56db] hover:bg-[#1546b8] transition-colors cursor-pointer shadow-xs"
              >
                Confirm & Apply
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
