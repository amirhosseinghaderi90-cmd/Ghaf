import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { homeFor } from '../components/RouteGuards';
import { ArrowLeftIcon, LockIcon, ProfileIcon } from '../components/Icons';
import { ApiError } from '../types';
import { toEnglishDigits } from '../lib/format';
import { USE_MOCK } from '../api';
import { MOCK_ACCOUNTS } from '../api/mockData';
import logoWhite from '../assets/img/logo-white.png';
import '../styles/login.css';

const SHOW_DEMO = USE_MOCK && import.meta.env.VITE_SHOW_DEMO_ACCOUNTS !== 'false';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ code?: string; password?: string; form?: string }>({});
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to={homeFor(user.role)} replace />;

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!code.trim()) next.code = 'نام کاربری را وارد کنید.';
    if (!password) next.password = 'رمز عبور را وارد کنید.';
    setErrors(next);
    if (next.code || next.password) return;

    setLoading(true);
    try {
      const u = await login({ personnelCode: toEnglishDigits(code.trim()), password });
      navigate(homeFor(u.role), { replace: true });
    } catch (err) {
      setErrors({ form: err instanceof ApiError && err.code === 'INVALID_CREDENTIALS' ? 'نام کاربری یا رمز عبور اشتباه است.' : 'ارتباط با سرور برقرار نشد. دوباره تلاش کنید.' });
      setLoading(false);
    }
  };

  const fill = (c: string, p: string) => {
    setCode(c);
    setPassword(p);
    setErrors({});
  };

  return (
    <div className="login">
      <section className="login-form-side">
        <div className="login-mobile-brand">
          <img src={logoWhite} alt="بازتاب؛ سکوی بیان مسائل محیط کار" />
        </div>

        <form className="login-form" onSubmit={onSubmit} noValidate>
          <h1>ورود به سامانه بازتاب</h1>
          <p className="login-sub">برای ورود اطلاعات زیر را وارد کنید.</p>

          <div className="fields">
            <label className="field">
              <span className="sr-only">نام کاربری</span>
              <ProfileIcon className="field-icon" />
              <input
                type="text" inputMode="numeric" autoComplete="username" placeholder="نام کاربری"
                value={code} onChange={(e) => { setCode(e.target.value); setErrors((x) => ({ ...x, code: undefined, form: undefined })); }}
                aria-invalid={!!errors.code} aria-describedby={errors.code ? 'err-code' : undefined}
              />
            </label>
            {errors.code && <p className="field-error" id="err-code">{errors.code}</p>}

            <label className="field">
              <span className="sr-only">رمز عبور</span>
              <LockIcon className="field-icon" />
              <input
                type="password" dir="ltr" autoComplete="current-password" placeholder="رمز عبور"
                value={password} onChange={(e) => { setPassword(e.target.value); setErrors((x) => ({ ...x, password: undefined, form: undefined })); }}
                aria-invalid={!!errors.password || !!errors.form} aria-describedby={errors.password || errors.form ? 'err-pass' : undefined}
              />
            </label>
            {(errors.password || errors.form) && <p className="field-error" id="err-pass" role="alert">{errors.password ?? errors.form}</p>}
          </div>

          <button type="submit" className="btn btn-primary btn-block login-submit" disabled={loading}>
            {loading ? <span className="spinner" aria-label="در حال ورود" /> : (<><span>ورود</span><ArrowLeftIcon /></>)}
          </button>

          {SHOW_DEMO && (
            <details className="demo">
              <summary>حساب‌های آزمایشی</summary>
              <ul>
                {[MOCK_ACCOUNTS[0], MOCK_ACCOUNTS[MOCK_ACCOUNTS.length - 1]].map((a) => (
                  <li key={a.id}>
                    <button type="button" onClick={() => fill(a.personnelCode, a.password)}>
                      <b>{a.role === 'manager' ? 'مدیر کل' : 'کارمند'}</b>
                      <span className="num" dir="ltr">{a.personnelCode} / {a.password}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </form>
      </section>

      <section className="login-hero" aria-hidden="true" />
    </div>
  );
}
