import { redirect } from 'next/navigation';
import { CircleCheck, Clock, CalendarOff, CircleMinus, LogOut, Mail, IdCard, Users, ShieldCheck } from 'lucide-react';
import { requireSession } from '@/lib/auth';
import { sql, getSchool } from '@/lib/db';
import { malaysiaDateTime } from '@/lib/rules.mjs';
import { staffDays, fmtTime } from '@/lib/report';
import { initials } from '@/lib/names';
import AppShell from '@/components/AppShell';
import StatusBadge, { EarlyBadge } from '@/components/StatusBadge';

export const dynamic = 'force-dynamic';

export default async function ProfilPage() {
  const s = await requireSession();
  const [me] = await sql<{ name: string; category: string; email: string | null }[]>`SELECT name, category, email FROM staff WHERE id = ${s.id} AND active`;
  if (!me) redirect('/login');
  const school = await getSchool();
  const { day } = malaysiaDateTime();
  const month = day.slice(0, 7);
  const days = (await staffDays(s.id, `${month}-01`, day, school)).filter((d) => d.cell);
  const c = { hadir: 0, lewat: 0, tidak: 0, tiada: 0, early: 0 };
  for (const { cell } of days) {
    if (cell!.status === 'HADIR') c.hadir++; else if (cell!.status === 'LEWAT') c.lewat++;
    else if (cell!.status === 'TIDAK HADIR') c.tidak++; else c.tiada++;
    if (cell!.leftEarly) c.early++;
  }
  const monthLabel = new Intl.DateTimeFormat('ms-MY', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${month}-01T00:00:00Z`));
  const fmtDay = (d: string) => new Intl.DateTimeFormat('ms-MY', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${d}T00:00:00Z`));
  const kpis = [
    { label: 'Hadir', value: c.hadir, Icon: CircleCheck, cls: 'present' },
    { label: 'Lewat', value: c.lewat, Icon: Clock, cls: 'late' },
    { label: 'Tidak hadir', value: c.tidak, Icon: CalendarOff, cls: 'absent' },
    { label: 'Tiada rekod', value: c.tiada, Icon: CircleMinus, cls: 'none' },
    { label: 'Leave early', value: c.early, Icon: LogOut, cls: 'late' },
  ];

  return (
    <AppShell session={s} active="profil">
      <div className="page-head"><div><h1>Profil</h1><p className="muted">Maklumat akaun dan ringkasan kehadiran anda</p></div></div>
      <div className="grid grid-main">
        <div className="stack">
          <section className="card">
            <div className="row" style={{ gap: 16, marginBottom: 18 }}>
              <span className="avatar lg">{initials(me.name)}</span>
              <div style={{ minWidth: 0 }}>
                <h2 style={{ lineHeight: 1.3 }}>{me.name}</h2>
                <div className="row wrap" style={{ gap: 6, marginTop: 6 }}>
                  <span className="badge plain" style={{ background: 'var(--teal-light)', color: 'var(--teal-dark)' }}>ID {s.id}</span>
                  {(s.admin || s.mod) && <span className="badge plain" style={{ background: '#E0E7FF', color: '#3730A3' }}>{s.admin ? 'Admin' : 'Moderator'}</span>}
                </div>
              </div>
            </div>
            <dl className="kv">
              <dt className="row" style={{ gap: 6 }}><IdCard size={15} /> ID staf</dt><dd>{s.id}</dd>
              <dt className="row" style={{ gap: 6 }}><Users size={15} /> Kategori</dt><dd>{me.category}</dd>
              <dt className="row" style={{ gap: 6 }}><Mail size={15} /> Akaun Google</dt><dd>{me.email ?? '-'}</dd>
              <dt className="row" style={{ gap: 6 }}><ShieldCheck size={15} /> Peranan</dt><dd>{s.admin ? 'Admin' : s.mod ? 'Moderator (lihat & muat turun laporan)' : 'Staf'}</dd>
            </dl>
          </section>
          <form action="/api/logout" method="post"><button className="btn btn-danger-soft block"><LogOut size={18} /> Log keluar</button></form>
        </div>

        <div className="stack">
          <h2>{monthLabel}</h2>
          <div className="kpis" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', marginBottom: 0 }}>
            {kpis.map(({ label, value, Icon, cls }) => (
              <div className="kpi" key={label}>
                <div className="top"><span className="label">{label}</span><span className={`icon-box ${cls}`} style={{ width: 32, height: 32, borderRadius: 10 }}><Icon size={16} /></span></div>
                <div className="value num">{value}</div>
              </div>
            ))}
          </div>
          <section className="card flush">
            {days.length === 0 ? <div className="empty">Tiada rekod bulan ini.</div> : (
              <div className="list-cards">
                {days.slice().reverse().map(({ day: d, cell }) => (
                  <div className="list-card" key={d}>
                    <div className="meta">
                      <b>{fmtDay(d)}</b>
                      <div className="times">
                        {cell!.inAt && <span>Masuk {fmtTime(cell!.inAt)}</span>}
                        {cell!.outAt && <span>Keluar {fmtTime(cell!.outAt)}</span>}
                        {cell!.note && <span>{cell!.note}</span>}
                      </div>
                    </div>
                    <div className="row" style={{ gap: 6, flexDirection: 'column', alignItems: 'flex-end' }}>
                      <StatusBadge status={cell!.status} />
                      {cell!.leftEarly && <EarlyBadge />}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </AppShell>
  );
}
