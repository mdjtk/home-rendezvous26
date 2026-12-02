'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import {
  clearAuthStorage,
  clearCachesFor,
  getStudent,
  getToken,
  STUDENT_KEY,
  TOKEN_KEY,
  type StoredStudent,
} from './storage';

type AuthContextValue = {
  isAuthenticated: boolean;
  loading: boolean;
  student: StoredStudent | null;
  refreshAuth: () => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);
const AUTH_CHANGE_EVENT = 'rendezvous-auth-change';

let cachedStudentRaw: string | null | undefined;
let cachedStudent: StoredStudent | null = null;

function getStudentSnapshot(): StoredStudent | null {
  if (typeof window === 'undefined') return null;
  const raw = window.localStorage.getItem(STUDENT_KEY);
  if (raw === cachedStudentRaw) return cachedStudent;

  cachedStudentRaw = raw;
  if (!raw) {
    cachedStudent = null;
    return null;
  }

  try {
    cachedStudent = JSON.parse(raw) as StoredStudent;
  } catch {
    cachedStudent = null;
  }
  return cachedStudent;
}

function getAuthSnapshot(): boolean {
  return Boolean(getToken() && getStudentSnapshot());
}

function getHydratedSnapshot(): boolean {
  return true;
}

function getServerAuthSnapshot(): boolean {
  return false;
}

function getServerStudentSnapshot(): StoredStudent | null {
  return null;
}

function getServerHydratedSnapshot(): boolean {
  return false;
}

function subscribe(onChange: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handleChange = (event: Event) => {
    if (
      event instanceof StorageEvent &&
      event.key &&
      event.key !== TOKEN_KEY &&
      event.key !== STUDENT_KEY
    ) {
      return;
    }
    onChange();
  };
  window.addEventListener('storage', handleChange);
  window.addEventListener(AUTH_CHANGE_EVENT, handleChange);
  return () => {
    window.removeEventListener('storage', handleChange);
    window.removeEventListener(AUTH_CHANGE_EVENT, handleChange);
  };
}

function notifyAuthChange(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const isAuthenticated = useSyncExternalStore(
    subscribe,
    getAuthSnapshot,
    getServerAuthSnapshot,
  );
  const student = useSyncExternalStore(
    subscribe,
    getStudentSnapshot,
    getServerStudentSnapshot,
  );
  const hydrated = useSyncExternalStore(
    subscribe,
    getHydratedSnapshot,
    getServerHydratedSnapshot,
  );

  const refreshAuth = useCallback(() => {
    notifyAuthChange();
  }, []);

  const logout = useCallback(() => {
    clearCachesFor(getStudent());
    clearAuthStorage();
    notifyAuthChange();
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      isAuthenticated,
      loading: !hydrated,
      student,
      refreshAuth,
      logout,
    }),
    [isAuthenticated, hydrated, student, refreshAuth, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
}
