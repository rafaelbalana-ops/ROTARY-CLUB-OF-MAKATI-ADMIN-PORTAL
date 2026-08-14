import { AuthUser } from '../types';

export interface HardcodedUser extends AuthUser {
  password_hash: string; // Plaintext for demo validation
}

// Hardcoded Administrator Accounts for Demonstration Purposes
export const HARDCODED_ADMINS: HardcodedUser[] = [
  {
    id: 'admin-1',
    name: 'Rafael Balana',
    email: 'rafael.balana@rotaryclubmakati.org',
    password_hash: 'Admin@123',
    role: 'super_admin',
    role_display: 'Super Admin',
  },
  {
    id: 'admin-2',
    name: 'Ronnel Dela Cruz',
    email: 'ronnel.delacruz@rotaryclubmakati.org',
    password_hash: 'Admin@123',
    role: 'admin',
    role_display: 'Admin',
  },
];

const SESSION_STORAGE_KEY = 'rc_makati_admin_session';

/**
  * Authenticates user against hardcoded admin accounts.
  * Extensible design allowing future replacement with Base44 API call.
  */
export function authenticateUser(email: string, password: string): { success: boolean; user?: AuthUser; error?: string } {
  const cleanEmail = email.trim().toLowerCase();
  
  const foundUser = HARDCODED_ADMINS.find(
    (u) => u.email.toLowerCase() === cleanEmail && u.password_hash === password
  );

  if (!foundUser) {
    return {
      success: false,
      error: 'Invalid email or password.',
    };
  }

  const sessionUser: AuthUser = {
    id: foundUser.id,
    name: foundUser.name,
    email: foundUser.email,
    role: foundUser.role,
    role_display: foundUser.role_display,
  };

  // Save session in localStorage for persistence
  try {
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sessionUser));
  } catch (err) {
    console.warn('Unable to write to localStorage', err);
  }

  return {
    success: true,
    user: sessionUser,
  };
}

/**
 * Retrieves current logged in user session from storage if present.
 */
export function getStoredSession(): AuthUser | null {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AuthUser;
  } catch (err) {
    return null;
  }
}

/**
 * Clears current session and logs out user.
 */
export function clearSession(): void {
  try {
    localStorage.removeItem(SESSION_STORAGE_KEY);
  } catch (err) {
    console.warn('Unable to clear localStorage', err);
  }
}
