import { Download, CircleCheck, Clock, CalendarOff, CircleMinus, LogOut } from 'lucide-react';
import { requireReports } from '@/lib/auth';
import { dayReport, fmtTime } from '@/lib/report';
import { malaysiaDateTime } from '@/lib/rules.mjs';
import { initials } from '@/lib/names';
import AppShell from '@/components/AppShell';
import AdminTabs from '@/components/AdminTabs';
import DateNav from '@/components/DateNav';
import StatusBadge, { EarlyBadge } from '@/components/StatusBadge';

export const dynamic = 'force-dynamic';

const shift = (day: string, n: number) => { const d = new Date(`${day}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ tarikh?: string }> }) {
  const s = await requireReports();
  const { tarikh } = await searchParams;
  const today = malaysiaDateTime().day;
  const day = /^\d{4}-\d{2}-\d{2}$/.test(tarikh ?? '') ? tarikh! : today;
  const { rows, school } = await dayReport(day);
  const count = (st: string) => rows.filter((r) => r.status === st).length;
  const total = rows.length || 1;
  const early = rows.filter((r) => r.leftEarly).length;
  const m = (v: number | null) => (v == null ? '' : `${Math.round(v)} m`);
  const label = new Intl.DateTimeFormat('ms-MY', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${day}T00:00:00Z`));
  const kpis = [
    { label: 'Hadir', value: count('HADIR'), Icon: CircleCheck, cls: 'present', color: 'var(--present)' },
    { label: 'Lewat', value: count('LEWAT'), Icon: Clock, cls: 'late', color: 'var(--late)' },
    { label: 'Tidak hadir', value: count('TIDAK HADIR'), Icon: CalendarOff, cls: 'absent', color: 'var(--absent)' },
    { label: 'Tiada rekod', value: count('TIADA REKOD'), Icon: CircleMinus, cls: 'none', color: 'var(--none)' },
    { label: 'Leave early', value: early, Icon: LogOut, cls: 'late', color: '#EA580C' },
  ];
  const note = (r: (typeof rows)[number]) => r.absentReason ?? r.earlyReason ?? null;

  return (
    <AppShell session={s} active="admin">
      <div className="page-head">
        <div><h1>{s.admin ? 'Dashboard Admin' : 'Laporan Kehadiran'}</h1><p className="muted">{label} · Lewat mulai {school.lateFrom}{school.groups.length ? ' (waktu khas untuk sesetengah ID)' : ''}</p></div>
        <div className="row wrap" style={{ gap: 8 }}>
          <DateNav type="date" param="tarikh" value={day} prev={shift(day, -1)} next={shift(day, 1)} today={today} />
          <a className="btn btn-primary btn-sm" href={`/api/admin/export?from=${day}&to=${day}`}><Download size={16} /> CSV</a>
        </div>
      </div>
      <AdminTabs session={s} active="harian" />

      <div className="kpis">
        {kpis.map(({ label, value, Icon, cls, color }, i) => (
          <div className="kpi" key={label} style={{ animationDelay: `${i * 40}ms` }}>
            <div className="top"><span className="label">{label}</span><span className={`icon-box ${cls}`} style={{ width: 34, height: 34, borderRadius: 10 }}><Icon size={17} /></span></div>
            <div className="value num">{value}</div>
            <div className="bar"><span style={{ width: `${(value / total) * 100}%`, background: color }} /></div>
          </div>
        ))}
      </div>

      <section className="card flush">
        {rows.length === 0 ? <div className="empty">Tiada staf. Muat naik senarai di tab Staf.</div> : (
          <>
            <div className="table-wrap only-desktop">
              <table>
                <thead><tr><th>Staf</th><th>Kategori</th><th>Masuk</th><th>Keluar</th><th>Status</th><th>Sebab / Jarak</th></tr></thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id}>
                      <td><div className="person"><span className="avatar">{initials(r.name)}</span><div><b>{r.name}</b><span className="muted tiny">ID {r.id}</span></div></div></td>
                      <td className="muted small">{r.category}</td>
                      <td className="num">{fmtTime(r.inAt) || <span className="muted">-</span>}</td>
                      <td className="num">{fmtTime(r.outAt) || <span className="muted">-</span>}</td>
                      <td><div className="row" style={{ gap: 6 }}><StatusBadge status={r.status} />{r.leftEarly && <EarlyBadge />}</div></td>
                      <td className="muted small" style={{ maxWidth: 280 }}>{note(r) ?? <>{m(r.inDistanceM)}{r.outDistanceM != null && ` / ${m(r.outDistanceM)}`}</>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="list-cards only-mobile">
              {rows.map((r) => (
                <div className="list-card" key={r.id}>
                  <span className="avatar" style={{ width: 36, height: 36, fontSize: 12 }}>{initials(r.name)}</span>
                  <div className="meta">
                    <b>{r.name}</b>
                    <div className="times">
                      <span>ID {r.id}</span>
                      {r.inAt && <span>Masuk {fmtTime(r.inAt)}</span>}
                      {r.outAt && <span>Keluar {fmtTime(r.outAt)}</span>}
                    </div>
                    {note(r) && <div className="muted small" style={{ marginTop: 4 }}>{note(r)}</div>}
                  </div>
                  <div className="row" style={{ gap: 6, flexDirection: 'column', alignItems: 'flex-end' }}>
                    <StatusBadge status={r.status} />{r.leftEarly && <EarlyBadge />}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </section>
    </AppShell>
  );
}
