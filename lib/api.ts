/**
 * Browser API client. Talks to the local Next.js route handlers, which are
 * backed by disposable dummy data in `lib/mock-data.ts`.
 */

export const TOKEN_KEY = 'accessToken';
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? '/api';

export class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(message: string, status = 0, data: unknown = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  params?: Record<string, string | number | undefined>;
};

function buildUrl(path: string, params?: RequestOptions['params']) {
  if (!params) return path;
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      search.append(key, String(value));
    }
  });
  const query = search.toString();
  return query ? `${path}?${query}` : path;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, params } = options;
  const headers: Record<string, string> = {
    ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
  };

  if (typeof window !== 'undefined') {
    const token = window.localStorage.getItem(TOKEN_KEY);
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${buildUrl(path, params)}`, {
      method,
      headers,
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
  } catch {
    throw new ApiError('Unable to connect to the server. Check your connection.', 0);
  }

  const text = await response.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    const payload = data as { message?: string } | null;
    throw new ApiError(
      payload?.message ?? `Request failed with status ${response.status}`,
      response.status,
      data,
    );
  }

  return data as T;
}

export const api = {
  get: <T>(path: string, params?: RequestOptions['params']) =>
    request<T>(path, { method: 'GET', params }),
  post: <T>(path: string, body?: unknown) => request<T>(path, { method: 'POST', body }),
  patch: <T>(path: string, body?: unknown) => request<T>(path, { method: 'PATCH', body }),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
};

export const ENDPOINTS = {
  usersVerify: '/users/verify',
  events: '/events',
  myRegistrations: '/events/my/registrations',
  eventRegister: (id: string) => `/events/${id}/register`,
  glocalWallet: '/glocal/wallet',
  glocalActivities: '/glocal/activities',
  glocalClaim: '/glocal/claim',
  glocalWelcomeReward: '/glocal/welcome-reward',
  glocalRedeemQr: '/glocal/redeem-qr',
  glocalTransactions: '/glocal/transactions',
  leaderboard: '/leaderboard',
  results: '/results',
  notifications: '/notifications',
  notificationRead: (id: string) => `/notifications/${id}/read`,
  notificationsReadAll: '/notifications/read-all',
  schedule: '/schedule',
  liveStages: '/live/stages',
  myPrograms: (jamiaNo: string) => `/programs/programlist/${encodeURIComponent(jamiaNo)}`,
  legacyPrograms: '/programs/action.php',
  programResults: '/results/action.php',
  campusPoints: '/campus_points/actions.php',
  notificationsRegister: '/notifications/register',
} as const;

export function messageFromError(error: unknown, fallback: string): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}
