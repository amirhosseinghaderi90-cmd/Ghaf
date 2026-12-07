import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api } from '../api';
import type { LoginInput, User } from '../types';
import { clearSession, readSession, writeSession } from '../lib/session';

interface AuthState {
  user: User | null;
  /** در حال بررسی نشست ذخیره‌شده هنگام بارگذاری اولیه */
  booting: boolean;
  login: (input: LoginInput) => Promise<User>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => readSession()?.user ?? null);
  const [booting, setBooting] = useState<boolean>(() => readSession() !== null);

  // اعتبارسنجی توکن ذخیره‌شده هنگام ورود به برنامه
  useEffect(() => {
    if (!readSession()) return;
    let alive = true;
    api.auth
      .me()
      .then((u) => alive && setUser(u))
      .catch(() => {
        clearSession();
        if (alive) setUser(null);
      })
      .finally(() => alive && setBooting(false));
    return () => {
      alive = false;
    };
  }, []);

  const login = useCallback(async (input: LoginInput) => {
    const res = await api.auth.login(input);
    writeSession({ token: res.token, user: res.user });
    setUser(res.user);
    return res.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.auth.logout();
    } finally {
      clearSession();
      setUser(null);
    }
  }, []);

  const value = useMemo(() => ({ user, booting, login, logout }), [user, booting, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
