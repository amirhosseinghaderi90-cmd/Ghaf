import type { Issue } from '../../types';
import { unitById } from '../../lib/units';
import { n } from '../../lib/format';

/** جدول تیکت‌های اخیر؛ برای مدیر کل ستون «نام کارمند» هم دارد */
export function RecentTable({ issues, showAuthor }: { issues: Issue[]; showAuthor: boolean }) {
  return (
    <>
      <div className="rt-wrap">
        <table className="rt">
          <colgroup>
            <col style={{ width: showAuthor ? '11%' : '12%' }} />
            {showAuthor && <col style={{ width: '14%' }} />}
            <col style={{ width: showAuthor ? '14%' : '15%' }} />
            <col style={{ width: showAuthor ? '18%' : '20%' }} />
            <col style={{ width: showAuthor ? '29%' : '40%' }} />
            <col style={{ width: showAuthor ? '14%' : '13%' }} />
          </colgroup>
          <thead>
            <tr>
              <th>شماره تیکت</th>
              {showAuthor && <th>نام کارمند</th>}
              <th>واحد مربوطه</th>
              <th>موضوع</th>
              <th>شرح تیکت</th>
              <th className="c">میزان اهمیت</th>
            </tr>
          </thead>
          <tbody>
            {issues.map((i) => (
              <tr key={i.id}>
                <td className="id">{i.id}</td>
                {showAuthor && <td className="clip" title={i.authorName}>{i.authorName}</td>}
                <td className="clip">{unitById(i.unitId).name}</td>
                <td className="clip" title={i.title}>{i.title}</td>
                <td className="clip" title={i.description}>{i.description}</td>
                <td className="c num">{n(i.importance)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="rt-cards">
        {issues.map((i) => (
          <li key={i.id} className="rt-card">
            <div className="rt-card-top">
              <span className="id">{i.id}</span>
              <span className="rt-imp">اهمیت <b className="num">{n(i.importance)}</b></span>
            </div>
            <h3>{i.title}</h3>
            <p>{i.description}</p>
            <div className="rt-card-foot">
              <span>{unitById(i.unitId).name}</span>
              {showAuthor && <span>{i.authorName}</span>}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
