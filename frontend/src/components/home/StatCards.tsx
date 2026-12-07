import { Link } from 'react-router-dom';
import { Flame, Plus } from 'lucide-react';
import { useCountUp } from '../../hooks/useCountUp';
import { n } from '../../lib/format';
import { UNITS } from '../../lib/units';
import { UnitIcon } from '../Icons';
import type { IssueStats } from '../../types';

function Count({ value }: { value: number }) {
  const v = useCountUp(value);
  return <span className="num">{n(v)}</span>;
}

/** کارت «ثبت تیکت» (طبق طراحی فقط برای کارمند) */
export function NewTicketCard() {
  return (
    <Link to="/tickets/new" className="stat-new">
      <span className="stat-new-plus"><Plus size={30} strokeWidth={1.6} /></span>
      <span className="stat-new-text">
        <b>ثبت تیکت</b>
        <small>انتقاد، شکایت و پیشنهاد خود را ثبت کنید.</small>
      </span>
    </Link>
  );
}

export function TotalCard({ stats }: { stats: IssueStats | null }) {
  return (
    <div className="stat-card">
      <h2>تعداد کل تیکت‌ها</h2>
      <p>{stats ? <><Count value={stats.total} /> تیکت</> : '—'}</p>
    </div>
  );
}

/** کارت پررنگ «تیکت‌های با اولویت بالا» (اهمیت ۴ و ۵) */
export function HotCard({ stats }: { stats: IssueStats | null }) {
  const count = stats?.highImportance ?? 0;
  const active = count > 0;
  return (
    <div className={`stat-hot ${active ? 'is-active' : ''}`} role="status">
      <span className="hot-flame"><Flame size={30} strokeWidth={1.9} /></span>
      <div className="hot-text">
        <h2>تیکت‌های با اولویت بالا</h2>
        <p className="hot-count">
          {stats ? <><b><Count value={count} /></b> تیکت</> : '—'}
          {active && <span className="hot-tag">نیازمند توجه</span>}
        </p>
      </div>
    </div>
  );
}

/** تعداد تیکت هر واحد با همان آیکون‌های واحدها */
export function UnitTiles({ stats }: { stats: IssueStats | null }) {
  return (
    <div className="unit-tiles">
      {UNITS.map((u) => {
        const c = stats?.byUnit[u.id] ?? 0;
        const share = stats && stats.total ? (c / stats.total) * 100 : 0;
        return (
          <div className="unit-tile" key={u.id}>
            <div className="unit-tile-top">
              <span className="unit-tile-ico"><UnitIcon id={u.id} size={24} /></span>
              <span className="unit-tile-count">{stats ? <Count value={c} /> : '—'}</span>
            </div>
            <span className="unit-tile-name">{u.name}</span>
            <span className="unit-tile-bar" aria-hidden="true"><i style={{ width: `${share}%` }} /></span>
          </div>
        );
      })}
    </div>
  );
}
