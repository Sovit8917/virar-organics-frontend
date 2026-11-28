'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import toast from 'react-hot-toast';
import { TOKEN_KEY, UNAUTHORIZED_EVENT } from '@/lib/api';
import {
  changePasswordRequest,
  fetchMe,
  loginRequest,
  registerRequest,
} from '@/lib/services/auth';
import type { AuthResult, AuthUser } from '@/lib/types';

type Status = 'loading' | 'authenticated' | 'guest';

interface AuthContextValue {
  user: AuthUser | null;
  status: Status;
  login: (email: string, password: string) => Promise<AuthUser>;
  register: (input: { name: string; email: string; phone?: string; password: string }) => Promise<AuthUser>;
  logout: () => void;
  changePassword: (current: string, next: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const readToken = () => {
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};
const writeToken = (token: string | null) => {
  try {
    if (token) window.localStorage.setItem(TOKEN_KEY, token);
    else window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* ignore – private mode */
  }
};

/** The customer site is for customers only. Staff accounts belong in the Staff Dashboard. */
const isCustomer = (user: AuthUser) =>
  user.permissions.includes('orders:own') && user.permissions.includes('cart:own');

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [status, setStatus] = useState<Status>('loading');

  // Restore the session once on first load.
  useEffect(() => {
    let cancelled = false;
    const token = readToken();
    if (!token) {
      setStatus('guest');
      return;
    }
    fetchMe()
      .then((me) => {
        if (cancelled) return;
        if (!isCustomer(me)) {
          writeToken(null);
          setStatus('guest');
          return;
        }
        setUser(me);
        setStatus('authenticated');
      })
      .catch(() => {
        if (cancelled) return;
        writeToken(null);
        setStatus('guest');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const logout = useCallback(() => {
    writeToken(null);
    setUser(null);
    setStatus('guest');
  }, []);

  // Any 401 from the API (expired / revoked token) signs the user out everywhere.
  useEffect(() => {
    const onUnauthorized = () => {
      logout();
      toast.error('Your session has expired. Please sign in again.');
    };
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
  }, [logout]);

  const accept = useCallback(({ user: u, token }: AuthResult) => {
    if (!isCustomer(u)) {
      throw new Error('This is a staff account. Please sign in through the Staff Dashboard.');
    }
    writeToken(token);
    setUser(u);
    setStatus('authenticated');
    return u;
  }, []);

  const login = useCallback(
    async (email: string, password: string) => accept(await loginRequest(email, password)),
    [accept],
  );

  const register = useCallback(
    async (input: { name: string; email: string; phone?: string; password: string }) =>
      accept(await registerRequest(input)),
    [accept],
  );

  const changePassword = useCallback(async (current: string, next: string) => {
    // The backend invalidates every old token and returns a fresh one.
    const { token } = await changePasswordRequest(current, next);
    writeToken(token);
  }, []);

  const value = useMemo(
    () => ({ user, status, login, register, logout, changePassword }),
    [user, status, login, register, logout, changePassword],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
