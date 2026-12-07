import type { SVGProps } from 'react';
import { Building2, Landmark, MonitorCog, Users, Mail, type LucideProps } from 'lucide-react';
import type { UnitId } from '../types';

/** آیکن‌های فایل Icon_Login (Hicon Linear) — رنگ از currentColor گرفته می‌شود */
export const ProfileIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg width="28" height="28" viewBox="0 0 36 36" fill="none" strokeWidth="2.25" stroke="currentColor" aria-hidden="true" {...p}>
    <path d="M24 9C24 12.3137 21.3137 15 18 15C14.6863 15 12 12.3137 12 9C12 5.68629 14.6863 3 18 3C21.3137 3 24 5.68629 24 9ZM13.5 31.5H22.5C25.8137 31.5 28.5 28.8137 28.5 25.5C28.5 22.1863 25.8137 19.5 22.5 19.5H13.5C10.1863 19.5 7.5 22.1863 7.5 25.5C7.5 28.8137 10.1863 31.5 13.5 31.5Z" />
  </svg>
);

export const LockIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg width="28" height="28" viewBox="0 0 36 36" fill="none" strokeWidth="2.25" strokeLinecap="round" stroke="currentColor" aria-hidden="true" {...p}>
    <path d="M18 22.5V28.5M18 22.5C16.3431 22.5 15 21.1569 15 19.5C15 17.8431 16.3431 16.5 18 16.5C19.6569 16.5 21 17.8431 21 19.5C21 21.1569 19.6569 22.5 18 22.5ZM10.5 12.1706C11.5125 12 12.8375 12 15 12H21C23.1625 12 24.4875 12 25.5 12.1706M10.5 12.1706C10.2053 12.2202 9.93707 12.2843 9.68237 12.3671C7.39909 13.109 5.60896 14.8991 4.86708 17.1824C4.5 18.3121 4.5 19.7081 4.5 22.5C4.5 25.2919 4.5 26.6879 4.86708 27.8176C5.60896 30.1009 7.39909 31.891 9.68237 32.6329C10.8121 33 12.2081 33 15 33H21C23.7919 33 25.1879 33 26.3176 32.6329C28.6009 31.891 30.391 30.1009 31.1329 27.8176C31.5 26.6879 31.5 25.2919 31.5 22.5C31.5 19.7081 31.5 18.3121 31.1329 17.1824C30.391 14.8991 28.6009 13.109 26.3176 12.3671C26.0629 12.2843 25.7947 12.2202 25.5 12.1706M10.5 12.1706V12V10.5C10.5 6.35786 13.8579 3 18 3C22.1421 3 25.5 6.35786 25.5 10.5V12V12.1706" />
  </svg>
);

export const ArrowLeftIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg width="26" height="26" viewBox="0 0 32 32" fill="none" strokeWidth="2" strokeLinecap="round" stroke="currentColor" aria-hidden="true" {...p}>
    <path d="M26.6663 16.0002H5.33301M10.6663 22.6668L8.31572 20.3371C6.44114 18.4792 5.50385 17.5502 5.35953 16.4179C5.32417 16.1405 5.32417 15.8598 5.35953 15.5824C5.50385 14.4501 6.44114 13.5212 8.31572 11.6632L10.6663 9.3335" />
  </svg>
);

const unitIcons: Record<UnitId, (p: LucideProps) => JSX.Element> = {
  hr: (p) => <Users {...p} />,
  finance: (p) => <Landmark {...p} />,
  it: (p) => <MonitorCog {...p} />,
  support: (p) => <Building2 {...p} />,
  admin: (p) => <Mail {...p} />,
};

export const UnitIcon = ({ id, size = 18, ...rest }: { id: UnitId } & LucideProps) =>
  unitIcons[id]({ size, strokeWidth: 2, 'aria-hidden': true, ...rest });
