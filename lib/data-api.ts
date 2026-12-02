import { api, ENDPOINTS } from './api';
import type { ApiEnvelope, MockProgram, MockStudent } from './mock-data';
import type { AppNotification, FestivalEvent } from './types';

export type VerifyResponse = {
  status?: boolean;
  token?: string;
  student?: MockStudent;
  message?: string;
};

export type RegistrationResponse = {
  eventIds: string[];
};

export type LeaderboardRow = {
  id: string;
  name: string;
  shortName: string;
  points: number;
};

export type ProgramResult = {
  id: string;
  name: string;
  category: string;
  winners: { rank: number; name: string; score: number }[];
};

export type LegacyProgram = {
  id: string;
  name: string;
  category: string;
};

export type ProgramWinner = {
  id: string;
  rank: number;
  student: string;
  campus: string;
};

export type CampusPoints = {
  after: number;
  campuses: { campus: string; campusNo: string; shortName: string; points: number }[];
};

export const dataAPI = {
  verifyParticipant: (jamiaNo: string) =>
    api.post<VerifyResponse>(ENDPOINTS.usersVerify, { jamiaNo }),

  getEvents: () =>
    api.get<ApiEnvelope<FestivalEvent[]>>(ENDPOINTS.events),

  getMyRegistrations: () =>
    api.get<ApiEnvelope<RegistrationResponse>>(ENDPOINTS.myRegistrations),

  registerEvent: (id: string) =>
    api.post<ApiEnvelope<RegistrationResponse>>(ENDPOINTS.eventRegister(id)),

  unregisterEvent: (id: string) =>
    api.delete<ApiEnvelope<RegistrationResponse>>(ENDPOINTS.eventRegister(id)),

  getLeaderboard: () =>
    api.get<ApiEnvelope<LeaderboardRow[]>>(ENDPOINTS.leaderboard),

  getResults: () =>
    api.get<ApiEnvelope<ProgramResult[]>>(ENDPOINTS.results),

  getNotifications: () =>
    api.get<ApiEnvelope<AppNotification[]>>(ENDPOINTS.notifications),

  markNotificationRead: (id: string) =>
    api.patch<ApiEnvelope>(ENDPOINTS.notificationRead(id)),

  markAllNotificationsRead: () =>
    api.post<ApiEnvelope>(ENDPOINTS.notificationsReadAll),

  getSchedule: () => api.get<ApiEnvelope<unknown[]>>(ENDPOINTS.schedule),
  getLiveStages: () => api.get<ApiEnvelope<unknown[]>>(ENDPOINTS.liveStages),

  getMyPrograms: (jamiaNo: string) =>
    api.get<ApiEnvelope<MockProgram[]>>(ENDPOINTS.myPrograms(jamiaNo)),

  getLegacyPrograms: () =>
    api.get<ApiEnvelope<LegacyProgram[]>>(ENDPOINTS.legacyPrograms),

  getProgramResults: (programId: string) =>
    api.get<ApiEnvelope<ProgramWinner[]>>(ENDPOINTS.programResults, {
      action: 'resultCheck',
      program: programId,
    }),

  getCampusPoints: (category?: string) =>
    api.get<ApiEnvelope<CampusPoints>>(ENDPOINTS.campusPoints, category ? { category } : undefined),

  registerDeviceToken: (token: string) =>
    api.post<ApiEnvelope>(ENDPOINTS.notificationsRegister, { token }),
};
