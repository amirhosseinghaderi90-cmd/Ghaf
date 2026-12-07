const faDate = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { year: 'numeric', month: '2-digit', day: '2-digit' });
const faDateLong = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { year: 'numeric', month: 'long', day: 'numeric' });
const faTime = new Intl.DateTimeFormat('fa-IR', { hour: '2-digit', minute: '2-digit' });
const faNum = new Intl.NumberFormat('fa-IR');

/** ۱۴۰۵/۰۹/۱۳ */
export const formatDate = (iso: string) => faDate.format(new Date(iso));
/** ۱۳ آذر ۱۴۰۵ */
export const formatDateLong = (iso: string) => faDateLong.format(new Date(iso));
export const formatTime = (iso: string) => faTime.format(new Date(iso));
export const n = (v: number) => faNum.format(v);

/** تبدیل ارقام فارسی و عربی به انگلیسی (برای کد پرسنلی) */
export const toEnglishDigits = (s: string) =>
  s
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
