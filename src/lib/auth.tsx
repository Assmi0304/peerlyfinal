import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { apiBase, apiFetch, setToken } from './api';

export interface Me {
  id: string;
  /** Pseudonymous cohort handle (sim0047). Not an email or a roll number. */
  handle: string | null;
  branch: string;
  year: number;
  consented_at: string;
}

interface AuthValue {
  /** false in the offline demo: there is no server, so no login is needed. */
  apiOn: boolean;
  me: Me | null;
  /** Returns the code only on the public simulation demo, where the server shows it on screen. */
  requestCode: (email: string) => Promise<string | undefined>;
  verifyCode: (email: string, code: string, consent: boolean) => Promise<void>;
  logout: () => Promise<void>;
  deleteAccount: () => Promise<void>;
  /** Call when the server says the session is over (401). */
  expire: () => void;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [me, setMe] = useState<Me | null>(null);

  const expire = useCallback(() => {
    setToken(null);
    setMe(null);
  }, []);

  const requestCode = useCallback(async (email: string) => {
    const res = await apiFetch<{ demo_code?: string }>('/auth/request-code', { method: 'POST', body: { email: email.trim() } });
    return res.demo_code;
  }, []);

  const verifyCode = useCallback(async (email: string, code: string, consent: boolean) => {
    const res = await apiFetch<{ access_token: string }>('/auth/verify-code', {
      method: 'POST',
      body: { email: email.trim(), code: code.trim(), consent },
    });
    setToken(res.access_token);
    setMe(await apiFetch<Me>('/me'));
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiFetch('/auth/logout', { method: 'POST' });
    } catch {
      // even if the server cannot be reached, forget the token here
    }
    expire();
  }, [expire]);

  const deleteAccount = useCallback(async () => {
    await apiFetch('/me', { method: 'DELETE' });
    expire();
  }, [expire]);

  const value = useMemo<AuthValue>(
    () => ({ apiOn: apiBase() !== undefined, me, requestCode, verifyCode, logout, deleteAccount, expire }),
    [me, requestCode, verifyCode, logout, deleteAccount, expire],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
