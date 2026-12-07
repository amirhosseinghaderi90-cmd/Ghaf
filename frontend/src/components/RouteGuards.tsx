import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { Role } from '../types';

export const homeFor = (_role: Role) => '/home';

/** صفحات نیازمند ورود؛ در صورت نبود نشست به /login می‌رود */
export function RequireAuth() {
  const { user, booting } = useAuth();
  const loc = useLocation();
  if (booting) return <div className="boot"><span className="spinner" aria-label="در حال بارگذاری" /></div>;
  if (!user) return <Navigate to="/login" replace state={{ from: loc.pathname }} />;
  return <Outlet />;
}

/** تفکیک نقش‌ها (FR-EPIC-01) */
export function RequireRole({ role }: { role: Role }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to={homeFor(user.role)} replace />;
  return <Outlet />;
}
