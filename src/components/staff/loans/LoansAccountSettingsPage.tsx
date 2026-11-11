import React, { useState } from 'react';
import {
  User,
  Shield,
  KeyRound,
  Mail,
  CheckCircle2,
  AlertCircle,
  Lock,
  Info,
  ShieldCheck,
  Building
} from 'lucide-react';

interface LoansAccountSettingsPageProps {
  userName?: string;
  userRole?: string;
  onNavigate?: (path: string) => void;
}

export const LoansAccountSettingsPage: React.FC<LoansAccountSettingsPageProps> = ({
  userName = 'Chikondi Banda',
  userRole = 'Loans Manager',
}) => {
  // Account Information State
  const [username, setUsername] = useState('cbanda');
  const [displayName, setDisplayName] = useState(userName);
  const [recoveryEmail, setRecoveryEmail] = useState('cbanda.recovery@gmail.com');
  const [phone, setPhone] = useState('+265 999 112 233');
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(true);
  const [sessionTimeout, setSessionTimeout] = useState('15');
  const [profileFeedback, setProfileFeedback] = useState<string | null>(null);

  // Password Management State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordFeedback, setPasswordFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const handleSaveChanges = (e: React.FormEvent) => {
    e.preventDefault();
    setProfileFeedback('Account settings saved successfully.');
    setTimeout(() => setProfileFeedback(null), 4000);
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword) {
      setPasswordFeedback({ type: 'error', message: 'Please enter your current or temporary password.' });
      return;
    }
    if (newPassword.length < 8) {
      setPasswordFeedback({ type: 'error', message: 'New password must be at least 8 characters in length.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordFeedback({ type: 'error', message: 'New password and confirmation do not match.' });
      return;
    }

    setPasswordFeedback({
      type: 'success',
      message: 'Password updated successfully.',
    });
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setTimeout(() => setPasswordFeedback(null), 4000);
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl mx-auto">
      
      {/* Page Title & Subtitle */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-black font-heading text-slate-900 tracking-tight">
          Account Settings
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 mt-1">
          Manage your Loans Department staff profile and security credentials.
        </p>
      </div>

      {/* Temporary Password Initial State Notice (Section 20 UI Concept) */}
      <div className="p-4 rounded-2xl bg-blue-50/80 border border-blue-200 text-xs text-blue-900 flex items-start gap-3">
        <Info className="w-5 h-5 text-[#1a56db] flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold">Initial Account Activation & Security</p>
          <p className="text-blue-800 leading-relaxed">
            Staff accounts initialized with a system-generated temporary password must update their password upon first login. Once set, your personalized credentials remain active.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Left Column: Staff Overview Card */}
        <div className="md:col-span-1 space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <User className="w-4 h-4 text-[#1a56db]" />
              <h2 className="text-sm font-bold text-slate-900 font-heading">
                Staff Identity
              </h2>
            </div>

            <div className="text-center py-2">
              <div className="w-16 h-16 rounded-full bg-blue-50 text-[#1a56db] border-2 border-blue-200 flex items-center justify-center font-black text-xl mx-auto shadow-xs">
                {displayName.slice(0, 2).toUpperCase()}
              </div>
              <h3 className="font-bold text-slate-900 text-base mt-2.5">{displayName}</h3>
              <span className="text-xs font-bold text-[#1a56db] block">{userRole}</span>
              <span className="text-[11px] font-mono text-slate-500 block mt-0.5">STF-LN-0042</span>
            </div>

            <div className="space-y-2.5 pt-2 border-t border-slate-100 text-xs">
              <div className="flex items-center justify-between py-1">
                <span className="text-slate-500 font-medium">Department</span>
                <span className="font-bold text-slate-800">Loans Department</span>
              </div>
              <div className="flex items-center justify-between py-1">
                <span className="text-slate-500 font-medium">Official Email</span>
                <span className="font-semibold text-slate-800">loans@polymedsacco.mw</span>
              </div>
              <div className="flex items-center justify-between py-1">
                <span className="text-slate-500 font-medium">Account Status</span>
                <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Active Staff</span>
                </span>
              </div>
            </div>
          </div>

          {/* Account Deletion Notice (Section 21) */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1.5">
            <div className="flex items-center gap-1.5 text-slate-800 font-bold">
              <Shield className="w-4 h-4 text-slate-500" />
              <span>Administrative Policy</span>
            </div>
            <p className="text-[11px] leading-relaxed">
              Loans Officers cannot delete their staff account. Account provisioning and deactivation are managed exclusively by IT Super Administrators.
            </p>
          </div>
        </div>

        {/* Right Column: Settings & Password Forms */}
        <div className="md:col-span-2 space-y-6">
          
          {/* Profile & Security Settings Form */}
          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <User className="w-4 h-4 text-[#1a56db]" />
              <h2 className="text-sm font-bold text-slate-900 font-heading">
                Profile & Security Settings
              </h2>
            </div>

            {profileFeedback && (
              <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                <span>{profileFeedback}</span>
              </div>
            )}

            <form onSubmit={handleSaveChanges} className="space-y-4 text-xs sm:text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Username
                  </label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#1a56db]/30"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Display Name
                  </label>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#1a56db]/30"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Recovery Email
                  </label>
                  <input
                    type="email"
                    value={recoveryEmail}
                    onChange={(e) => setRecoveryEmail(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#1a56db]/30"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Security Session Timeout
                  </label>
                  <select
                    value={sessionTimeout}
                    onChange={(e) => setSessionTimeout(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl bg-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#1a56db]/30"
                  >
                    <option value="15">15 Minutes Inactivity</option>
                    <option value="30">30 Minutes Inactivity</option>
                    <option value="60">60 Minutes Inactivity</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={twoFactorEnabled}
                    onChange={(e) => setTwoFactorEnabled(e.target.checked)}
                    className="w-4 h-4 text-[#1a56db] rounded border-slate-300 focus:ring-[#1a56db]"
                  />
                  <div className="text-xs">
                    <span className="font-bold text-slate-900 block">Require Two-Factor Security Prompt</span>
                    <span className="text-slate-500">Enhanced login verification for Loans Officer session access.</span>
                  </div>
                </label>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#1a56db] hover:bg-[#1242b3] active:bg-[#0e3594] text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer"
                >
                  [ Save Changes ]
                </button>
              </div>
            </form>
          </div>

          {/* Change Password Form */}
          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <KeyRound className="w-4 h-4 text-[#1a56db]" />
              <h2 className="text-sm font-bold text-slate-900 font-heading">
                Change Password
              </h2>
            </div>

            {passwordFeedback && (
              <div
                className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                  passwordFeedback.type === 'success'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-rose-50 text-rose-800 border border-rose-200'
                }`}
              >
                {passwordFeedback.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                )}
                <span>{passwordFeedback.message}</span>
              </div>
            )}

            <form onSubmit={handleChangePassword} className="space-y-4 text-xs sm:text-sm">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Current / Temporary Password
                </label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current or temporary password"
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#1a56db]/30"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    New Password
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#1a56db]/30"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#1a56db]/30"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#1a56db] hover:bg-[#1242b3] active:bg-[#0e3594] text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer"
                >
                  [ Change Password ]
                </button>
              </div>
            </form>
          </div>

        </div>

      </div>

    </div>
  );
};
