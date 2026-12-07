import type { Api } from './types';
import { MOCK_ACCOUNTS, SEED_ISSUES, ticketNo } from './mockData';
import { ApiError } from '../types';
import type { CreateIssueInput, Issue, IssueListQuery, IssueStats, Paginated, UnitId, User } from '../types';
import { clearSession, readSession, writeSession } from '../lib/session';
import { UNITS } from '../lib/units';

/** تأخیر مصنوعی برای نمایش حالت‌های بارگذاری */
const delay = (ms = 450) => new Promise<void>((r) => setTimeout(r, ms + Math.random() * 250));

const STORE_KEY = 'baztab.mock.issues.v2';

const loadIssues = (): Issue[] => {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return JSON.parse(raw) as Issue[];
  } catch {
    /* ignore */
  }
  return [...SEED_ISSUES];
};

let issues: Issue[] = loadIssues();

const persist = () => {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(issues));
  } catch {
    /* ignore */
  }
};

const publicUser = ({ password: _p, ...u }: (typeof MOCK_ACCOUNTS)[number]): User => u;

const requireUser = (): User => {
  const s = readSession();
  if (!s) throw new ApiError(401, 'UNAUTHORIZED', 'نشست شما منقضی شده است.');
  return s.user;
};

const requireManager = (): User => {
  const u = requireUser();
  if (u.role !== 'manager') throw new ApiError(403, 'FORBIDDEN', 'شما به این بخش دسترسی ندارید.');
  return u;
};

const sortNewest = (list: Issue[]) => [...list].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));

const paginate = (list: Issue[], q: IssueListQuery = {}): Paginated<Issue> => {
  const unit = q.unitId && q.unitId !== 'all' ? q.unitId : undefined;
  const filtered = sortNewest(unit ? list.filter((i) => i.unitId === unit) : list);
  const pageSize = q.pageSize ?? 10;
  const page = Math.max(1, q.page ?? 1);
  return { items: filtered.slice((page - 1) * pageSize, page * pageSize), total: filtered.length, page, pageSize };
};

const buildStats = (list: Issue[]): IssueStats => {
  const byUnit = Object.fromEntries(UNITS.map((u) => [u.id, 0])) as Record<UnitId, number>;
  list.forEach((i) => (byUnit[i.unitId] += 1));
  return { total: list.length, byUnit, highImportance: list.filter((i) => i.importance >= 4).length };
};

export const mockApi: Api = {
  auth: {
    async login({ personnelCode, password }) {
      await delay(700);
      const acc = MOCK_ACCOUNTS.find((a) => a.personnelCode === personnelCode && a.password === password);
      if (!acc) throw new ApiError(401, 'INVALID_CREDENTIALS', 'نام کاربری یا رمز عبور اشتباه است.');
      const user = publicUser(acc);
      const token = `mock-token-${user.id}-${Date.now()}`;
      writeSession({ token, user });
      return { token, user };
    },
    async logout() {
      await delay(200);
      clearSession();
    },
    async me() {
      await delay(250);
      return requireUser();
    },
  },
  issues: {
    async create(input: CreateIssueInput) {
      const user = requireUser();
      await delay(700);
      const issue: Issue = {
        id: ticketNo(Math.max(0, ...issues.map((i) => Number(i.id.slice(1)) - 1000)) + 1),
        title: input.title.trim(),
        description: input.description.trim(),
        unitId: input.unitId,
        importance: input.importance,
        createdAt: new Date().toISOString(),
        authorId: user.id,
        authorName: user.fullName,
      };
      issues = [issue, ...issues];
      persist();
      return issue;
    },
    async listMine(query) {
      const user = requireUser();
      await delay();
      return paginate(issues.filter((i) => i.authorId === user.id), query);
    },
    async listAll(query) {
      requireManager();
      await delay();
      return paginate(issues, query);
    },
    async stats() {
      requireManager();
      await delay(350);
      return buildStats(issues);
    },
    async statsMine() {
      const user = requireUser();
      await delay(350);
      return buildStats(issues.filter((i) => i.authorId === user.id));
    },
    async get(id) {
      const user = requireUser();
      await delay(350);
      const issue = issues.find((i) => i.id === id);
      if (!issue) throw new ApiError(404, 'NOT_FOUND', 'تیکت مورد نظر پیدا نشد.');
      // FR-PRIV-01: فقط ثبت‌کننده یا مدیر کل
      if (user.role !== 'manager' && issue.authorId !== user.id) {
        throw new ApiError(403, 'FORBIDDEN', 'شما به این تیکت دسترسی ندارید.');
      }
      return issue;
    },
  },
};
