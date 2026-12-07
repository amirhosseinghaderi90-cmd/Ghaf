/** نقش‌های کاربری (FR-EPIC-01) */
export type Role = 'employee' | 'manager';

/** شناسهٔ ۵ واحد ثابت سازمانی (SRS ۲.۳) */
export type UnitId = 'hr' | 'finance' | 'it' | 'support' | 'admin';

/** سطح اهمیت: ۱ تا ۵ */
export type Importance = 1 | 2 | 3 | 4 | 5;

export interface Unit {
  id: UnitId;
  /** نام کامل واحد */
  name: string;
  /** نام کوتاه برای چیپ‌ها و جدول */
  short: string;
  /** توضیح موضوعی واحد (مطابق SRS) */
  description: string;
}

export interface User {
  id: string;
  /** کد پرسنلی (نام کاربری ورود) */
  personnelCode: string;
  fullName: string;
  role: Role;
  /** عنوان شغلی (فقط نمایشی) */
  jobTitle: string;
  /** آدرس تصویر پروفایل؛ در نبود آن تصویر پیش‌فرض نمایش داده می‌شود */
  avatarUrl?: string;
}

export interface Issue {
  id: string;
  title: string;
  description: string;
  unitId: UnitId;
  importance: Importance;
  /** ISO 8601 */
  createdAt: string;
  /** ثبت‌کننده */
  authorId: string;
  authorName: string;
}

export interface CreateIssueInput {
  title: string;
  description: string;
  unitId: UnitId;
  importance: Importance;
}

export interface LoginInput {
  personnelCode: string;
  password: string;
}

export interface LoginResult {
  token: string;
  user: User;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface IssueListQuery {
  unitId?: UnitId | 'all';
  page?: number;
  pageSize?: number;
}

/** آمار تجمیعی داشبورد مدیر کل */
export interface IssueStats {
  total: number;
  byUnit: Record<UnitId, number>;
  /** تعداد مسائل با اهمیت ۴ و ۵ */
  highImportance: number;
}

/** خطای استاندارد API؛ بک‌اند باید `status` و `code` مشابه این را برگرداند */
export class ApiError extends Error {
  status: number;
  code: 'INVALID_CREDENTIALS' | 'UNAUTHORIZED' | 'FORBIDDEN' | 'NOT_FOUND' | 'VALIDATION' | 'UNKNOWN';
  constructor(status: number, code: ApiError['code'], message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}
