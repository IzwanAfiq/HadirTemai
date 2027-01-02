import { Download } from 'lucide-react';
import { requireReports } from '@/lib/auth';
import { monthReport, cellCode, fmtTime } from '@/lib/report';
import { malaysiaDateTime } from '@/lib/rules.mjs';
import AppShell from '@/components/AppShell';
import AdminTabs from '@/components/AdminTabs';
import DateNav from '@/components/DateNav';
import CellDetail from './CellDetail';

export const dynamic = 'force-dynamic';

const WD = ['', 'I', 'S', 'R', 'K', 'J', 'S', 'A'];
const LABEL = { H: 'Hadir', L: 'Lewat', TH: 'Tidak hadir', X: 'Tiada rekod', W: '' } as const;
const shiftMonth = (month: string, n: number) => {
  const [y, m] = month.split('-').map(Number);
  const d = new Date(Date.UTC(y, m - 1 + n, 1));
  return d.toISOString().slice(0, 7);
};

export default async function MonthPage({ searchParams }: { searchParams: Promise<{ bulan?: string }> }) {
  const s = await requireReports();
  const { bulan } = await searchParams;
  const thisMonth = malaysiaDateTime().day.slice(0, 7);
  const month = /^\d{4}-(0[1-9]|1[0-2])$/.test(bulan ?? '') ? bulan! : thisMonth;
  const { days, rows } = await monthReport(month);
  const monthLabel = new Intl.DateTimeFormat('ms-MY', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${month}-01T00:00:00Z`));
  const sum = rows.reduce((a, r) => ({ hadir: a.hadir + r.totals.hadir, lewat: a.lewat + r.totals.lewat, tidak: a.tidak + r.totals.tidakHadir, tiada: a.tiada + r.totals.tiadaRekod, early: a.early + r.totals.leaveEarly }), { hadir: 0, lewat: 0, tidak: 0, tiada: 0, early: 0 });

  return (
    <AppShell session={s} active="admin">
      <div className="page-head">
        <div><h1>Kehadiran Bulanan</h1><p className="muted">{monthLabel} · {rows.length} staf</p></div>
        <div className="row wrap" style={{ gap: 8 }}>
          <DateNav type="month" param="bulan" value={month} prev={shiftMonth(month, -1)} next={shiftMonth(month, 1)} today={thisMonth} />
          <a className="btn btn-primary btn-sm" href={`/api/admin/export?month=${month}`}><Download size={16} /> CSV bulan ini</a>
        </div>
      </div>
      <AdminTabs session={s} active="bulanan" />

      <div className="kpis compact">
        {[['Hadir', sum.hadir, 'var(--present)'], ['Lewat', sum.lewat, 'var(--late)'], ['Tidak hadir', sum.tidak, 'var(--absent)'], ['Tiada rekod', sum.tiada, 'var(--none)'], ['Leave early', sum.early, '#EA580C']].map(([l, v, c]) => (
          <div className="kpi" key={l as string}><span className="label">{l}</span><div className="value num" style={{ color: c as string }}>{v}</div></div>
        ))}
      </div>

      <section className="card flush">
        <div className="row wrap" style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)' }}>
          <div className="legend">
            <span><i className="cell H">H</i> Hadir</span>
            <span><i className="cell L">L</i> Lewat</span>
            <span><i className="cell TH">TH</i> Tidak hadir</span>
            <span><i className="cell X">–</i> Tiada rekod</span>
            <span><i className="cell H" style={{ position: 'relative' }}>H<span className="dot" /></i> Leave early</span>
          </div>
        </div>
        {rows.length === 0 ? <div className="empty">Tiada staf.</div> : (
          <div className="table-wrap">
            <table className="month-table">
              <thead>
                <tr>
                  <th className="sticky">Staf</th>
                  <th className="totc" title="Hadir">H</th><th className="totc" title="Lewat">L</th><th className="totc" title="Tidak hadir">TH</th><th className="totc" title="Tiada rekod">–</th><th className="totc last" title="Leave early">LE</th>
                  {days.map(({ day, weekday }) => (
                    <th key={day} className={weekday > 5 ? 'wk' : ''}><span className="dname">{WD[weekday]}</span>{Number(day.slice(8))}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td className="sticky"><a href={`/admin/individu?staf=${r.id}&bulan=${month}`} style={{ color: 'inherit' }}><b style={{ fontWeight: 600, fontSize: 13, display: 'block', lineHeight: 1.3 }}>{r.name}</b></a><span className="muted tiny">ID {r.id}</span></td>
                    <td className="tot totc" style={{ color: 'var(--present)' }}>{r.totals.hadir}</td>
                    <td className="tot totc" style={{ color: 'var(--late)' }}>{r.totals.lewat}</td>
                    <td className="tot totc" style={{ color: 'var(--absent)' }}>{r.totals.tidakHadir}</td>
                    <td className="tot totc muted">{r.totals.tiadaRekod}</td>
                    <td className="tot totc last" style={{ color: '#EA580C' }}>{r.totals.leaveEarly}</td>
                    {r.cells.map((c, i) => {
                      const code = cellCode(c);
                      if (!c) return <td key={days[i].day}><span className="cell W" /></td>;
                      const lines = [
                        c.inAt && `Masuk|${fmtTime(c.inAt)}`,
                        c.outAt && `Keluar|${fmtTime(c.outAt)}`,
                        c.leftEarly && 'Leave early|Ya',
                        c.note && `Sebab|${c.note}`,
                      ].filter(Boolean) as string[];
                      const detail = JSON.stringify({ who: r.name, id: r.id, day: days[i].day, status: LABEL[code] + (c.leftEarly ? ' · Leave early' : ''), code, lines });
                      return (
                        <td key={days[i].day}>
                          <button type="button" className={`cell ${code}`} data-detail={detail} aria-label={`${r.name}, ${days[i].day}: ${LABEL[code]}`}>
                            {code === 'X' ? '–' : code}{c.leftEarly && <span className="dot" />}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <CellDetail />
      <p className="muted small" style={{ marginTop: 12 }}>Lajur H/L/TH/–/LE ialah jumlah bulan ini. Hari Sabtu, Ahad dan hari yang belum tiba tidak dikira. Sentuh petak untuk melihat masa dan sebab.</p>
    </AppShell>
  );
}
