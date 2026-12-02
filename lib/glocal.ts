import { api, ENDPOINTS } from './api';

export type GlocalEnvelope<T = unknown> = {
  status?: boolean;
  success?: boolean;
  data?: T;
  message?: string;
};

export type GlocalWallet = {
  jamiaNo: string;
  name: string;
  balance: number;
  earned: number;
  redeemed: number;
};

export type RedeemQrPayload = {
  qrToken: string;
  expiresAt: string;
  jamiaNo: string;
};

export const glocalAPI = {
  getWallet: () => api.get<GlocalEnvelope<GlocalWallet>>(ENDPOINTS.glocalWallet),
  getActivities: () =>
    api.get<GlocalEnvelope<unknown[]>>(ENDPOINTS.glocalActivities),
  claimCoins: (activityId: string, qrToken: string) =>
    api.post<GlocalEnvelope<{ points: number }>>(ENDPOINTS.glocalClaim, {
      activityId,
      qrToken,
    }),
  claimWelcomeReward: (qrValue: string) =>
    api.post<GlocalEnvelope<{ points: number }>>(ENDPOINTS.glocalWelcomeReward, {
      qrValue,
    }),
  getTransactions: (limit = 30, offset = 0) =>
    api.get<GlocalEnvelope<unknown[]>>(ENDPOINTS.glocalTransactions, { limit, offset }),
  generateRedeemQr: () =>
    api.post<GlocalEnvelope<RedeemQrPayload>>(ENDPOINTS.glocalRedeemQr),
};
