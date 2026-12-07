import type { CreateIssueInput, Issue, IssueListQuery, IssueStats, LoginInput, LoginResult, Paginated, User } from '../types';

/**
 * قرارداد بین فرانت‌اند و بک‌اند.
 * هر دو پیاده‌سازی (mockApi و realApi) باید دقیقاً همین رابط را پیاده کنند؛
 * پس برای اتصال به سرور واقعی فقط realApi.ts تکمیل می‌شود و صفحات تغییری نمی‌کنند.
 */
export interface Api {
  auth: {
    /** FR-EPIC-01 — ورود با کد پرسنلی و رمز عبور. خطا: ApiError(401, 'INVALID_CREDENTIALS') */
    login(input: LoginInput): Promise<LoginResult>;
    /** خروج امن و ابطال نشست/توکن */
    logout(): Promise<void>;
    /** بازیابی کاربر از روی توکن ذخیره‌شده؛ خطا: ApiError(401, 'UNAUTHORIZED') */
    me(): Promise<User>;
  };
  issues: {
    /** FR-EPIC-02 — ثبت مسئلهٔ جدید توسط کارمند */
    create(input: CreateIssueInput): Promise<Issue>;
    /** FR-EPIC-03 — فهرست مسائل خودِ کاربر (جدیدترین اول) */
    listMine(query?: IssueListQuery): Promise<Paginated<Issue>>;
    /** FR-EPIC-04 — فهرست همهٔ مسائل سازمان (فقط مدیر کل؛ دیگران 403) */
    listAll(query?: IssueListQuery): Promise<Paginated<Issue>>;
    /** آمار تجمیعی همهٔ تیکت‌ها برای صفحهٔ Home مدیر کل (فقط مدیر کل) */
    stats(): Promise<IssueStats>;
    /** آمار تیکت‌های خودِ کاربر برای صفحهٔ Home کارمند */
    statsMine(): Promise<IssueStats>;
    /** FR-PRIV-01 — جزئیات؛ فقط ثبت‌کننده یا مدیر کل، در غیر این صورت ApiError(403) */
    get(id: string): Promise<Issue>;
  };
}
