import type { User } from '../types';

const KEY = 'baztab.session.v2';

interface StoredSession {
  token: string;
  user: User;
}

export const readSession = (): StoredSession | null => {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as StoredSession) : null;
  } catch {
    return null;
  }
};

export const writeSession = (s: StoredSession) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* ذخیره‌سازی در دسترس نیست */
  }
};

export const clearSession = () => {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
};

export const getToken = () => readSession()?.token ?? null;
