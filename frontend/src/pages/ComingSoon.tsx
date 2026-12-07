/** جایگزین ساده برای صفحاتی که طراحی‌شان هنوز تحویل داده نشده است */
export default function ComingSoon({ title }: { title: string }) {
  return (
    <>
      <h1 className="greet" style={{ fontSize: 'var(--fs-3xl)' }}>{title}</h1>
      <p style={{ color: 'var(--text-500)' }}>طراحی این صفحه هنوز تحویل داده نشده است.</p>
    </>
  );
}
