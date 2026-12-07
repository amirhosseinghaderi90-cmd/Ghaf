import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { RequireAuth, RequireRole, homeFor } from './components/RouteGuards';
import { useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Home from './pages/Home';
import ComingSoon from './pages/ComingSoon';
import NotFound from './pages/NotFound';

function Index() {
  const { user } = useAuth();
  return <Navigate to={user ? homeFor(user.role) : '/login'} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<Index />} />

      <Route element={<RequireAuth />}>
        <Route element={<AppShell />}>
          <Route path="/home" element={<Home />} />
          {/* صفحات زیر هنوز طراحی نشده‌اند؛ فقط مسیر منو را نگه می‌دارند */}
          <Route path="/tickets/new" element={<ComingSoon title="ثبت تیکت" />} />
          <Route element={<RequireRole role="employee" />}>
            <Route path="/my-tickets" element={<ComingSoon title="تیکت‌های من" />} />
          </Route>
          <Route element={<RequireRole role="manager" />}>
            <Route path="/tickets" element={<ComingSoon title="همه تیکت‌ها" />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
