import { mockApi } from './mockApi';
import { realApi } from './realApi';
import type { Api } from './types';

export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';

/** تنها نقطهٔ دسترسی صفحات به داده؛ با VITE_USE_MOCK=false به سرور واقعی وصل می‌شود */
export const api: Api = USE_MOCK ? mockApi : realApi;
export type { Api } from './types';
