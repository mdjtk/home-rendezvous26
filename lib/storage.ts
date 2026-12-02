/**
 * localStorage contract mirroring the Expo app's SecureStore/AsyncStorage
 * keys. Never read during render — call these from event handlers or effects.
 */

export const TOKEN_KEY = 'accessToken';
export const STUDENT_KEY = 'student';
export const STUDENT_PROGRAMS_KEY = 'student_programs';
export const ONBOARDING_PREFIX = 'rendezvous_onboarding_';

const CACHE_PREFIXES = [
  'programs_cache_',
  'scores_cache_',
  'events_cache_',
  'notifications_cache_',
  'profile_cache_',
];

export type StoredStudent = {
  id?: number;
  jamiaNo?: string;
  name?: string;
  campus?: string;
  category?: string;
  point?: number;
  team?: string;
  programme?: string;
};

export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function getStudent(): StoredStudent | null {
  if (typeof window === 'undefined') return null;
  const raw = window.localStorage.getItem(STUDENT_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as StoredStudent;
  } catch {
    return null;
  }
}

export function getStudentPrograms<T = unknown>(): T[] | null {
  if (typeof window === 'undefined') return null;
  const raw = window.localStorage.getItem(STUDENT_PROGRAMS_KEY);
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

export function saveStudent(token: string, student: StoredStudent): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(TOKEN_KEY, token);
  window.localStorage.setItem(STUDENT_KEY, JSON.stringify(student));
}

export function clearAuthStorage(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(STUDENT_KEY);
  window.localStorage.removeItem(STUDENT_PROGRAMS_KEY);
}

export function clearCachesFor(student: StoredStudent | null): void {
  if (typeof window === 'undefined') return;
  const studentId = student?.id ?? student?.jamiaNo;
  if (studentId === undefined || studentId === null) return;

  const keys = CACHE_PREFIXES.map((prefix) =>
    prefix === 'programs_cache_'
      ? `${prefix}${student?.jamiaNo ?? studentId}`
      : `${prefix}${studentId}`,
  );
  keys.forEach((key) => window.localStorage.removeItem(key));
}

export function getOnboardingKey(student: StoredStudent | null): string | null {
  const studentId = student?.id ?? student?.jamiaNo;
  if (studentId === undefined || studentId === null) return null;
  return `${ONBOARDING_PREFIX}${String(studentId).replace(/[^a-zA-Z0-9._-]/g, '_')}`;
}

export function isOnboardingCompleted(student: StoredStudent | null): boolean {
  const key = getOnboardingKey(student);
  if (!key || typeof window === 'undefined') return false;
  return window.localStorage.getItem(key) === 'completed';
}

export function completeOnboarding(student: StoredStudent | null): void {
  const key = getOnboardingKey(student);
  if (!key || typeof window === 'undefined') return;
  window.localStorage.setItem(key, 'completed');
}

export function getActiveJamiaNo(): string {
  return getStudent()?.jamiaNo ?? '';
}
