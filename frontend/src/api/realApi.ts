import type { Api } from './types';
import { ApiError } from '../types';
import type { IssueListQuery } from '../types';
import { getToken } from '../lib/session';

const BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '/api';

/**
 * ─── راهنمای اتصال به بک‌اند ───────────────────────────────────────────
 * Endpointهای پیشنهادی (در صورت تفاوت، فقط همین فایل را تغییر دهید):
 *
 *  POST /auth/login          body: { personnelCode, password }  → { token, user }
 *  POST /auth/logout                                            → 204
 *  GET  /auth/me                                                → User
 *  POST /issues              body: CreateIssueInput             → Issue
 *  GET  /issues/mine?unitId=&page=&pageSize=                    → Paginated<Issue>
 *  GET  /issues?unitId=&page=&pageSize=      (فقط مدیر کل)      → Paginated<Issue>
 *  GET  /issues/stats                        (فقط مدیر کل)      → IssueStats
 *  GET  /issues/mine/stats                                      → IssueStats
 *  GET  /issues/:id          (ثبت‌کننده یا مدیر کل)             → Issue
 *
 * خطاها: وضعیت HTTP 401/403/404/422 و بدنهٔ { code, message }
 * احراز هویت: هدر Authorization: Bearer <token>
 * ────────────────────────────────────────────────────────────────────── */

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getToken();
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      // بدون این هدر لاراول خطاها را به‌جای JSON به‌صورت ریدایرکت (HTML) برمی‌گرداند
      Accept: 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  });
  if (!res.ok) {
    let body: { code?: ApiError['code']; message?: string } = {};
    try {
      body = await res.json();
    } catch {
      /* بدنه خالی */
    }
    const fallback: ApiError['code'] =
      res.status === 401 ? 'UNAUTHORIZED' : res.status === 403 ? 'FORBIDDEN' : res.status === 404 ? 'NOT_FOUND' : res.status === 422 ? 'VALIDATION' : 'UNKNOWN';
    throw new ApiError(res.status, body.code ?? fallback, body.message ?? 'خطایی رخ داد. دوباره تلاش کنید.');
  }
  return res.status === 204 ? (undefined as T) : ((await res.json()) as T);
}

const qs = (q: IssueListQuery = {}) => {
  const p = new URLSearchParams();
  if (q.unitId && q.unitId !== 'all') p.set('unitId', q.unitId);
  if (q.page) p.set('page', String(q.page));
  if (q.pageSize) p.set('pageSize', String(q.pageSize));
  const s = p.toString();
  return s ? `?${s}` : '';
};

export const realApi: Api = {
  auth: {
    login: (input) => request('/auth/login', { method: 'POST', body: JSON.stringify(input) }),
    logout: () => request('/auth/logout', { method: 'POST' }),
    me: () => request('/auth/me'),
  },
  issues: {
    create: (input) => request('/issues', { method: 'POST', body: JSON.stringify(input) }),
    listMine: (q) => request(`/issues/mine${qs(q)}`),
    listAll: (q) => request(`/issues${qs(q)}`),
    stats: () => request('/issues/stats'),
    statsMine: () => request('/issues/mine/stats'),
    get: (id) => request(`/issues/${encodeURIComponent(id)}`),
  },
};
