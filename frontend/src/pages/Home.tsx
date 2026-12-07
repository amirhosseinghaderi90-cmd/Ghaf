import { Link } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { useAsync } from '../hooks/useAsync';
import { ErrorState } from '../components/Common';
import { HotCard, NewTicketCard, TotalCard, UnitTiles } from '../components/home/StatCards';
import { RecentTable } from '../components/home/RecentTable';
import '../styles/home.css';

/** صفحهٔ Home — طراحی «Home» (کارمند) و «Home Admin» (مدیر کل) */
export default function Home() {
  const { user } = useAuth();
  const isManager = user?.role === 'manager';

  const stats = useAsync(() => (isManager ? api.issues.stats() : api.issues.statsMine()), [isManager]);
  const recent = useAsync(
    () => (isManager ? api.issues.listAll({ page: 1, pageSize: 6 }) : api.issues.listMine({ page: 1, pageSize: 4 })),
    [isManager],
  );

  return (
    <>
      <h1 className="greet">
        <span>خوش آمدید، {user?.fullName}</span>
        <span aria-hidden="true" className="wave">👋</span>
      </h1>

      <section className="stat-row" data-role={isManager ? 'manager' : 'employee'} aria-label="خلاصهٔ تیکت‌ها">
        {!isManager && <NewTicketCard />}
        <TotalCard stats={stats.data} />
        <HotCard stats={stats.data} />
      </section>

      <section aria-labelledby="by-unit">
        <div className="section-head">
          <h2 id="by-unit">{isManager ? 'تیکت‌ها بر اساس واحد' : 'تیکت‌های من بر اساس واحد'}</h2>
        </div>
        <UnitTiles stats={stats.data} />
      </section>

      <section aria-labelledby="recent">
        <div className="section-head">
          <h2 id="recent">{isManager ? 'تیکت‌های اخیر' : 'تیکت‌های اخیر من'}</h2>
          <Link to={isManager ? '/tickets' : '/my-tickets'} className="see-all">
            مشاهده همه تیکت‌ها <ChevronLeft size={18} />
          </Link>
        </div>

        {recent.error && !recent.data ? (
          <ErrorState text={recent.error.message} onRetry={recent.reload} />
        ) : recent.loading && !recent.data ? (
          <div className="rt-skeleton" aria-busy="true" aria-label="در حال بارگذاری">
            {Array.from({ length: isManager ? 6 : 4 }).map((_, i) => <div className="skeleton" key={i} />)}
          </div>
        ) : recent.data && recent.data.items.length === 0 ? (
          <p className="rt-empty">هنوز تیکتی ثبت نشده است.</p>
        ) : (
          recent.data && <RecentTable issues={recent.data.items} showAuthor={isManager} />
        )}
      </section>
    </>
  );
}
