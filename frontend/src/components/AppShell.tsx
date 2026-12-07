import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AlignJustify, CalendarDays, ChevronLeft, ChevronRight, House, LogOut, Menu, Plus, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { formatDateLong } from '../lib/format';
import logoMark from '../assets/img/logo-mark-white.png';
import demoAvatar from '../assets/img/avatar-demo.jpg';
import '../styles/shell.css';

const COLLAPSE_KEY = 'baztab.sidebar.collapsed';

export function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [collapsed, setCollapsed] = useState(() => {
    try { return localStorage.getItem(COLLAPSE_KEY) === '1'; } catch { return false; }
  });

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (!user) return null;

  const nav = [
    { to: '/home', label: 'صفحه اصلی', icon: House },
    { to: '/tickets/new', label: 'ثبت تیکت', icon: Plus },
    user.role === 'manager'
      ? { to: '/tickets', label: 'همه تیکت‌ها', icon: AlignJustify }
      : { to: '/my-tickets', label: 'تیکت‌های من', icon: AlignJustify },
  ];

  const toggle = () => {
    setCollapsed((c) => {
      try { localStorage.setItem(COLLAPSE_KEY, c ? '0' : '1'); } catch { /* ignore */ }
      return !c;
    });
  };

  const onLogout = async () => {
    setLeaving(true);
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className={`shell ${collapsed ? 'is-collapsed' : ''}`}>
      {open && <div className="scrim" onClick={() => setOpen(false)} />}

      <aside className={`sidebar ${open ? 'is-open' : ''}`} aria-label="منوی اصلی">
        <button className="collapse-tab" onClick={toggle} aria-label={collapsed ? 'باز کردن منو' : 'جمع کردن منو'}>
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
        <button className="sidebar-close" onClick={() => setOpen(false)} aria-label="بستن منو"><X size={22} /></button>

        <img src={logoMark} alt="بازتاب" className="sidebar-logo" />

        <nav className="nav">
          {nav.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} title={label}>
              <Icon size={26} strokeWidth={1.8} />
              <span className="nav-label">{label}</span>
            </NavLink>
          ))}
        </nav>

        <button className="nav-link logout" onClick={onLogout} disabled={leaving} title="خروج از سامانه">
          <LogOut size={26} strokeWidth={1.8} />
          <span className="nav-label">{leaving ? 'در حال خروج…' : 'خروج'}</span>
        </button>
      </aside>

      <div className="main-col">
        <header className="header">
          <button className="menu-btn" onClick={() => setOpen(true)} aria-label="باز کردن منو" aria-expanded={open}>
            <Menu size={26} />
          </button>
          <div className="header-date">
            <CalendarDays size={26} strokeWidth={1.7} aria-hidden="true" />
            <span className="num">{formatDateLong(new Date().toISOString())}</span>
          </div>
          <div className="header-user">
            <img src={user.avatarUrl ?? demoAvatar} alt="" className="header-avatar" />
            <div className="header-user-text">
              <div className="header-name">{user.fullName}</div>
              <div className="header-role">{user.jobTitle}</div>
            </div>
          </div>
        </header>

        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
