import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import {
  authApi,
  orgChoicesFromError,
  ORG_ID_KEY,
  STAFF_REFRESH_TOKEN_KEY,
  STAFF_TOKEN_KEY,
  type OrgChoice,
  type StaffUser,
} from '../lib/api';
import { getItem, removeItem, setItem } from '../lib/storage';

interface AuthContextValue {
  staffUser: StaffUser | null;
  loading: boolean;
  isStaff: boolean;
  signInStaff: (
    email: string,
    password: string,
    organizationId?: string,
  ) => Promise<{ error: string | null; orgChoices?: OrgChoice[] }>;
  signOutStaff: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [staffUser, setStaffUser] = useState<StaffUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function init() {
      try {
        const token = await getItem(STAFF_TOKEN_KEY);
        if (!token || cancelled) return;

        const user = await authApi.staffMe();
        if (cancelled) return;
        setStaffUser(user);
        await setItem(ORG_ID_KEY, user.organization_id);
      } catch {
        await removeItem(STAFF_TOKEN_KEY);
        await removeItem(STAFF_REFRESH_TOKEN_KEY);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    init();
    return () => {
      cancelled = true;
    };
  }, []);

  const signInStaff = useCallback(async (email: string, password: string, organizationId?: string) => {
    try {
      const { user } = await authApi.staffLogin(email, password, organizationId);
      await setItem(ORG_ID_KEY, user.organization_id);
      setStaffUser(user);
      return { error: null };
    } catch (err) {
      const choices = orgChoicesFromError(err);
      if (choices) {
        return {
          error: err instanceof Error ? err.message : 'Select your organization',
          orgChoices: choices,
        };
      }
      return { error: err instanceof Error ? err.message : 'Login failed' };
    }
  }, []);

  const signOutStaff = useCallback(async () => {
    await authApi.staffLogout();
    setStaffUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ staffUser, loading, isStaff: !!staffUser, signInStaff, signOutStaff }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
