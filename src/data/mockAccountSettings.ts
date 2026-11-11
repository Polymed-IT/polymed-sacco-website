// Mock Account Settings Data & Storage Management for IT Super Admin

export interface ITAccountProfile {
  displayName: string;
  username: string;
  email: string;
  recoveryEmail: string;
  department: string;
  role: string;
  accountCreated: string;
  lastPasswordChange: string;
  avatarColor: string;
}

export interface ITSecuritySettings {
  accountLockout: boolean;
  failedLoginThreshold: number;
  passwordProtection: boolean;
  recoveryEmailConfigured: boolean;
  twoFactorEnforced: boolean;
}

export interface ITSessionSecuritySettings {
  autoLogoutEnabled: boolean;
  inactivityTimeoutMinutes: 1 | 2 | 3 | 4 | 5;
  maxConcurrentSessions: 1 | 2 | 3 | 4 | 5;
  currentSession: {
    status: 'Active';
    ipAddress: string;
    device: string;
    location: string;
    loginTime: string;
  };
}

export interface ITAccountSettingsData {
  profile: ITAccountProfile;
  security: ITSecuritySettings;
  session: ITSessionSecuritySettings;
}

export const INITIAL_IT_ACCOUNT_SETTINGS: ITAccountSettingsData = {
  profile: {
    displayName: 'Alex Phiri',
    username: 'alex.phiri',
    email: 'admin@polymedsacco.mw',
    recoveryEmail: 'admin@polymedsacco.mw',
    department: 'IT',
    role: 'IT Super Admin',
    accountCreated: '12 Jan 2024',
    lastPasswordChange: '18 Aug 2026',
    avatarColor: 'from-[#1a56db] to-[#0d3ea8]',
  },
  security: {
    accountLockout: true,
    failedLoginThreshold: 3,
    passwordProtection: true,
    recoveryEmailConfigured: true,
    twoFactorEnforced: true,
  },
  session: {
    autoLogoutEnabled: true,
    inactivityTimeoutMinutes: 1,
    maxConcurrentSessions: 1,
    currentSession: {
      status: 'Active',
      ipAddress: '192.168.10.14',
      device: 'Chrome 126 / Windows 11',
      location: 'Blantyre Head Office (Secure SACCO LAN)',
      loginTime: '20 Aug 2026, 11:15 AM',
    },
  },
};

export const ACCOUNT_SETTINGS_STORAGE_KEY = 'polymed_it_account_settings';
export const ACCOUNT_SETTINGS_UPDATE_EVENT = 'polymed_account_settings_updated';

// Helper to load settings from storage
export function loadAccountSettings(): ITAccountSettingsData {
  try {
    const saved = localStorage.getItem(ACCOUNT_SETTINGS_STORAGE_KEY) || sessionStorage.getItem(ACCOUNT_SETTINGS_STORAGE_KEY);
    
    // Check if system settings has an inactivity timeout override
    let systemTimeout: 1 | 2 | 3 | 4 | 5 | null = null;
    try {
      const savedSys = sessionStorage.getItem('polymed_system_settings');
      if (savedSys) {
        const parsedSys = JSON.parse(savedSys);
        if (parsedSys.session?.inactivityTimeoutMinutes && [1, 2, 3, 4, 5].includes(parsedSys.session.inactivityTimeoutMinutes)) {
          systemTimeout = parsedSys.session.inactivityTimeoutMinutes;
        }
      }
    } catch {
      // ignore
    }

    if (saved) {
      const parsed: ITAccountSettingsData = JSON.parse(saved);
      if (systemTimeout && parsed.session) {
        parsed.session.inactivityTimeoutMinutes = systemTimeout;
      }
      return parsed;
    }

    const initial = { ...INITIAL_IT_ACCOUNT_SETTINGS };
    if (systemTimeout) {
      initial.session.inactivityTimeoutMinutes = systemTimeout;
    }
    return initial;
  } catch (e) {
    console.error('Failed to load account settings:', e);
    return INITIAL_IT_ACCOUNT_SETTINGS;
  }
}

// Helper to save settings and synchronize with system & session storage
export function saveAccountSettings(settings: ITAccountSettingsData): void {
  try {
    const serialized = JSON.stringify(settings);
    localStorage.setItem(ACCOUNT_SETTINGS_STORAGE_KEY, serialized);
    sessionStorage.setItem(ACCOUNT_SETTINGS_STORAGE_KEY, serialized);

    // Sync inactivity timeout to polymed_system_settings so StaffAdminPortalPage picks it up
    try {
      const savedSys = sessionStorage.getItem('polymed_system_settings');
      let systemObj: any = {};
      if (savedSys) {
        systemObj = JSON.parse(savedSys);
      }
      if (!systemObj.session) {
        systemObj.session = {};
      }
      systemObj.session.inactivityTimeoutMinutes = settings.session.inactivityTimeoutMinutes;
      systemObj.session.autoLogoutEnabled = settings.session.autoLogoutEnabled;
      
      if (!systemObj.security) {
        systemObj.security = {};
      }
      systemObj.security.maxConcurrentSessions = String(settings.session.maxConcurrentSessions);
      
      sessionStorage.setItem('polymed_system_settings', JSON.stringify(systemObj));
    } catch (err) {
      console.error('Error syncing system settings:', err);
    }

    // Sync profile display name and username with polymed_staff_session if applicable
    try {
      const savedStaff = sessionStorage.getItem('polymed_staff_session');
      if (savedStaff) {
        const staffObj = JSON.parse(savedStaff);
        if (staffObj.email === settings.profile.email) {
          staffObj.name = settings.profile.displayName;
          sessionStorage.setItem('polymed_staff_session', JSON.stringify(staffObj));
        }
      }
    } catch (err) {
      console.error('Error syncing staff session:', err);
    }

    // Dispatch custom event for real-time reactivity
    window.dispatchEvent(new CustomEvent(ACCOUNT_SETTINGS_UPDATE_EVENT, { detail: settings }));
  } catch (e) {
    console.error('Failed to save account settings:', e);
  }
}
