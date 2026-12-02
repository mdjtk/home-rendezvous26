import {
  demoActivities,
  demoCampusPoints,
  demoEvents,
  demoNotifications,
  demoProgramResults,
  demoSession,
} from './demo-data';
import type { AppNotification, FestivalEvent, PointActivity, Transaction } from './types';

/**
 * Server-side dummy data for the API route handlers.
 *
 * Everything here is in-memory and intentionally disposable: restarting the
 * dev server restores the original fixture state. The shapes mirror the
 * Android app's backend contract so the web screens can be wired to real
 * HTTP calls without a live backend.
 */

export type MockStudent = {
  id: number;
  jamiaNo: string;
  name: string;
  campus: string;
  category: string;
  point: number;
  team: string;
  programme: string;
};

export type ApiEnvelope<T = unknown> = {
  status?: boolean;
  success?: boolean;
  data?: T;
  message?: string;
};

export const DEFAULT_JAMIA_NO = '2025JM122';

export const mockStudents: MockStudent[] = [
  {
    id: 1,
    jamiaNo: '2025JM122',
    name: 'Midlaj Thonikkadavan',
    campus: 'Main Campus',
    category: 'Student',
    point: 120,
    team: 'Manzil House',
    programme: 'B.Tech CSE',
  },
  {
    id: 2,
    jamiaNo: '2025JM118',
    name: 'Ahammed Rifas',
    campus: 'Main Campus',
    category: 'Student',
    point: 85,
    team: 'Noor House',
    programme: 'B.Sc Mathematics',
  },
  {
    id: 3,
    jamiaNo: '2025JM131',
    name: 'Fathima Noora',
    campus: 'Main Campus',
    category: 'Student',
    point: 95,
    team: 'Hikma House',
    programme: 'B.A English',
  },
];

export function findStudent(jamiaNo: string): MockStudent | undefined {
  const normalised = jamiaNo.trim().toUpperCase();
  return mockStudents.find((student) => student.jamiaNo === normalised);
}

export function studentFromToken(token: string | null): MockStudent | undefined {
  if (!token) return undefined;
  const prefix = 'demo-token-';
  if (!token.startsWith(prefix)) return undefined;
  return findStudent(token.slice(prefix.length));
}

export function tokenForStudent(jamiaNo: string): string {
  return `demo-token-${jamiaNo.trim().toUpperCase()}`;
}

const registrations = new Map<string, string[]>([[DEFAULT_JAMIA_NO, ['e-2']]]);
const claimedActivities = new Map<string, string[]>([[DEFAULT_JAMIA_NO, []]]);
const walletTransactions = new Map<string, Transaction[]>([[DEFAULT_JAMIA_NO, []]]);
const redeemedPoints = new Map<string, number>([[DEFAULT_JAMIA_NO, 0]]);
const readNotifications = new Set<string>();

export function getEvents(): FestivalEvent[] {
  return demoEvents.map((event) => ({ ...event }));
}

export function getEvent(id: string): FestivalEvent | undefined {
  return demoEvents.find((event) => event.id === id);
}

export function getRegistrations(jamiaNo: string): string[] {
  return [...(registrations.get(jamiaNo) ?? [])];
}

export function registerForEvent(jamiaNo: string, eventId: string): boolean {
  if (!getEvent(eventId)) return false;
  const current = registrations.get(jamiaNo) ?? [];
  if (current.includes(eventId)) return true;
  registrations.set(jamiaNo, [...current, eventId]);
  return true;
}

export function unregisterFromEvent(jamiaNo: string, eventId: string): boolean {
  registrations.set(
    jamiaNo,
    (registrations.get(jamiaNo) ?? []).filter((id) => id !== eventId),
  );
  return true;
}

export function getActivities(jamiaNo: string): PointActivity[] {
  const claimed = claimedActivities.get(jamiaNo) ?? [];
  return demoActivities.map((activity) => ({
    ...activity,
    claimed: claimed.includes(activity.id),
  }));
}

export function claimPointActivity(jamiaNo: string, activityId: string): {
  ok: boolean;
  message: string;
  points: number;
} {
  const activity = demoActivities.find((item) => item.id === activityId);
  if (!activity) {
    return { ok: false, message: 'That activity code was not recognised.', points: 0 };
  }

  const claimed = claimedActivities.get(jamiaNo) ?? [];
  if (claimed.includes(activityId)) {
    return { ok: false, message: 'This reward was already claimed.', points: 0 };
  }

  claimedActivities.set(jamiaNo, [...claimed, activityId]);
  const transactions = walletTransactions.get(jamiaNo) ?? [];
  walletTransactions.set(jamiaNo, [
    {
      id: `claim-${activityId}`,
      title: activity.title,
      points: activity.reward,
      date: 'Just now',
      kind: 'earned',
    },
    ...transactions,
  ]);

  return {
    ok: true,
    message: `+${activity.reward} Glocal Coins added to your wallet.`,
    points: activity.reward,
  };
}

export function getWallet(jamiaNo: string) {
  const student = findStudent(jamiaNo);
  const earned = (claimedActivities.get(jamiaNo) ?? []).reduce((sum, id) => {
    const activity = demoActivities.find((item) => item.id === id);
    return sum + (activity?.reward ?? 0);
  }, 0);
  const spent = redeemedPoints.get(jamiaNo) ?? 0;

  return {
    jamiaNo,
    name: student?.name ?? demoSession.name,
    balance: Math.max(0, (student?.point ?? demoSession.points) + earned - spent),
    earned,
    redeemed: spent,
  };
}

export function getTransactions(jamiaNo: string): Transaction[] {
  return [...(walletTransactions.get(jamiaNo) ?? [])];
}

export function spendPoints(jamiaNo: string, amount: number): boolean {
  const wallet = getWallet(jamiaNo);
  if (amount <= 0 || wallet.balance < amount) return false;
  redeemedPoints.set(jamiaNo, (redeemedPoints.get(jamiaNo) ?? 0) + amount);
  walletTransactions.set(jamiaNo, [
    {
      id: `redeem-${Date.now()}`,
      title: `Store redemption · ${amount} GP`,
      points: -amount,
      date: 'Just now',
      kind: 'redeemed',
    },
    ...(walletTransactions.get(jamiaNo) ?? []),
  ]);
  return true;
}

export function createRedeemToken(jamiaNo: string) {
  const token = `redeem-${jamiaNo}-${Date.now().toString(36)}`;
  const expiresAt = new Date(Date.now() + 60_000).toISOString();
  return { qrToken: token, expiresAt, jamiaNo };
}

export function getNotifications(): AppNotification[] {
  return demoNotifications.map((item) => ({ ...item, read: readNotifications.has(item.id) }));
}

export function markNotificationRead(id: string): boolean {
  if (!demoNotifications.some((item) => item.id === id)) return false;
  readNotifications.add(id);
  return true;
}

export function markAllNotificationsRead(): void {
  demoNotifications.forEach((item) => readNotifications.add(item.id));
}

export function getLeaderboard() {
  return demoCampusPoints.map((item) => ({ ...item }));
}

export function getProgramResults() {
  return demoProgramResults.map((item) => ({ ...item }));
}

export function getSchedule() {
  const now = Date.now();
  const minute = 60_000;
  const hour = 60 * minute;
  const iso = (offsetMs: number) => new Date(now + offsetMs).toISOString();
  const pad = (n: number) => String(n).padStart(2, '0');
  const dateKey = (offsetMs: number) => {
    const d = new Date(now + offsetMs);
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  };
  const minutesOfDay = (offsetMs: number) => {
    const d = new Date(now + offsetMs);
    return d.getHours() * 60 + d.getMinutes();
  };

  return [
    {
      id: 1,
      name: 'Main Stage',
      location: 'Open Auditorium',
      events: [
        {
          id: 'evt-101',
          title: 'Inauguration Ceremony',
          time: '10:00 AM',
          date: dateKey(-90 * minute),
          startMinutes: minutesOfDay(-90 * minute),
          endMinutes: minutesOfDay(-30 * minute),
          startsAt: iso(-90 * minute),
          endsAt: iso(-30 * minute),
          category: 'Ceremony',
          venue: 'Open Auditorium',
          status: 'live',
        },
        {
          id: 'evt-102',
          title: 'Bidaya — Literary Face-off',
          time: '12:30 PM',
          date: dateKey(2 * hour),
          startMinutes: minutesOfDay(2 * hour),
          endMinutes: minutesOfDay(3.5 * hour),
          startsAt: iso(2 * hour),
          endsAt: iso(3.5 * hour),
          category: 'Literary',
          venue: 'Main Stage',
          status: 'upcoming',
        },
        {
          id: 'evt-103',
          title: 'Rendezvous Got Talent',
          time: '05:00 PM',
          date: dateKey(6 * hour),
          startMinutes: minutesOfDay(6 * hour),
          endMinutes: minutesOfDay(8 * hour),
          startsAt: iso(6 * hour),
          endsAt: iso(8 * hour),
          category: 'Cultural',
          venue: 'Main Stage',
          status: 'upcoming',
        },
      ],
    },
    {
      id: 2,
      name: 'Hall B',
      location: 'Academic Block 2',
      events: [
        {
          id: 'evt-201',
          title: 'Quiz Prelims',
          time: '09:30 AM',
          date: dateKey(-4 * hour),
          startMinutes: minutesOfDay(-4 * hour),
          endMinutes: minutesOfDay(-3 * hour),
          startsAt: iso(-4 * hour),
          endsAt: iso(-3 * hour),
          category: 'Quiz',
          venue: 'Hall B',
          status: 'completed',
        },
        {
          id: 'evt-202',
          title: 'Debate Finals',
          time: '11:45 AM',
          date: dateKey(75 * minute),
          startMinutes: minutesOfDay(75 * minute),
          endMinutes: minutesOfDay(135 * minute),
          startsAt: iso(75 * minute),
          endsAt: iso(135 * minute),
          category: 'Debate',
          venue: 'Hall B',
          status: 'upcoming',
        },
      ],
    },
    {
      id: 3,
      name: 'Seminar Hall',
      location: 'Administrative Block',
      events: [
        {
          id: 'evt-301',
          title: 'Campus Points Briefing',
          time: '03:00 PM',
          date: dateKey(4 * hour),
          startMinutes: minutesOfDay(4 * hour),
          endMinutes: minutesOfDay(5 * hour),
          startsAt: iso(4 * hour),
          endsAt: iso(5 * hour),
          category: 'Briefing',
          venue: 'Seminar Hall',
          status: 'upcoming',
        },
      ],
    },
  ];
}

export function getLiveStages() {
  return [
    {
      id: 1,
      name: 'Main Stage',
      location: 'Open Auditorium',
      videoId: 'aqz-KE-bpKQ',
      status: 'LIVE' as const,
      startTime: null,
      sortOrder: 1,
      isEnabled: true,
    },
    {
      id: 2,
      name: 'Hall B',
      location: 'Academic Block 2',
      videoId: null,
      status: 'UPCOMING' as const,
      startTime: null,
      sortOrder: 2,
      isEnabled: true,
    },
    {
      id: 3,
      name: 'Seminar Hall',
      location: 'Administrative Block',
      videoId: null,
      status: 'OFFLINE' as const,
      startTime: null,
      sortOrder: 3,
      isEnabled: true,
    },
  ];
}

/* ------------------------------------------------------------------ */
/* programs / results / campus points (Android-app contract)          */
/* ------------------------------------------------------------------ */

export type MockProgram = {
  id: string;
  program: string;
  campus: string;
  venue: string;
  status: string;
  start_time: string;
  end_time: string;
  category: string;
  stage_id: number | null;
  event_date: string;
};

const stageByVenue: Record<string, number> = {
  'Main Ground': 1,
  'Main Hall': 2,
  'Seminar Hall': 3,
  'Expo Block': 4,
  Courtyard: 5,
};

function to24Hour(time: string): string {
  const match = time.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (!match) return time;
  let hours = Number(match[1]) % 12;
  if (/PM/i.test(match[3])) hours += 12;
  return `${String(hours).padStart(2, '0')}:${match[2]}`;
}

export function getMyPrograms(jamiaNo: string): MockProgram[] {
  const student = findStudent(jamiaNo);
  return getRegistrations(jamiaNo)
    .map((id) => getEvent(id))
    .filter((event): event is FestivalEvent => Boolean(event))
    .map((event) => ({
      id: event.id,
      program: event.title,
      campus: student?.campus ?? 'Main Campus',
      venue: event.venue,
      status: 'registered',
      start_time: to24Hour(event.startTime),
      end_time: to24Hour(event.endTime),
      category: event.category,
      stage_id: stageByVenue[event.venue] ?? null,
      event_date: event.date,
    }));
}

export function getLegacyPrograms() {
  const names = new Set(demoProgramResults.map((result) => result.name));
  return demoEvents
    .filter((event) => names.has(event.title))
    .map((event) => ({ id: event.id, name: event.title, category: event.category }));
}

export function getProgramWinners(programId: string) {
  const event = getEvent(programId);
  const result =
    demoProgramResults.find((item) => event && item.name === event.title) ??
    demoProgramResults.find((item) => item.id === programId);

  if (!result) return [];

  return result.winners.map((winner, index) => ({
    id: `${programId}-${winner.rank}`,
    rank: winner.rank,
    student: winner.name,
    campus: demoCampusPoints[index]?.name ?? 'Main Campus',
  }));
}

export function getCampusPoints() {
  return {
    after: 0,
    campuses: demoCampusPoints.map((campus) => ({
      campus: campus.name,
      campusNo: campus.id,
      shortName: campus.shortName,
      points: campus.points,
    })),
  };
}

export function registerDeviceToken(): boolean {
  return true;
}

