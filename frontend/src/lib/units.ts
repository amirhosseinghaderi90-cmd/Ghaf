import type { Unit, UnitId } from '../types';

/** ۵ واحد ثابت سازمانی — متن توضیحات از SRS بخش ۲.۳ */
export const UNITS: Unit[] = [
  { id: 'hr', name: 'منابع انسانی', short: 'منابع انسانی', description: 'قراردادها، مرخصی، بیمه و تعارضات بین‌فردی' },
  { id: 'finance', name: 'مالی و حسابداری', short: 'مالی', description: 'حقوق و دستمزد، تنخواه‌ها و فاکتورها' },
  { id: 'it', name: 'فنی و زیرساخت', short: 'فنی (IT)', description: 'شبکه، سخت‌افزار، اینترنت و ابزارهای نرم‌افزاری' },
  { id: 'support', name: 'پشتیبانی و خدمات عمومی', short: 'پشتیبانی', description: 'تجهیزات دفتری، تهویه، نظافت و رفاهیات فیزیکی' },
  { id: 'admin', name: 'اداری و دبیرخانه', short: 'اداری', description: 'مکاتبات، نامه‌نگاری‌های سازمانی و ملزومات دفتری' },
];

export const unitById = (id: UnitId): Unit => UNITS.find((u) => u.id === id)!;
