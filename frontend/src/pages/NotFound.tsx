import { Link } from 'react-router-dom';
import { ErrorState } from '../components/Common';

export default function NotFound() {
  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24 }}>
      <ErrorState title="صفحهٔ مورد نظر پیدا نشد" text="آدرس را بررسی کنید یا به صفحهٔ اصلی برگردید." action={<Link to="/" className="btn btn-primary btn-sm">صفحهٔ اصلی</Link>} />
    </div>
  );
}
