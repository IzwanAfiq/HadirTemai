/* eslint-disable @next/next/no-img-element */
import { Download, UserRound } from 'lucide-react';
import { requireReports } from '@/lib/auth';
import { sql } from '@/lib/db';
import { individualReport, fmtTime } from '@/lib/report';
import { malaysiaDateTime, scheduleFor } from '@/lib/rules.mjs';
import AppShell from '@/components/AppShell';
import AdminTabs from '@/components/AdminTabs';
import StatusBadge, { EarlyBadge } from '@/components/StatusBadge';
import PrintButton from './PrintButton';

export const dynamic = 'force-dynamic';

const WD = ['', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu', 'Ahad'];
const m = (v: number | null) => (v == null ? '' : `${Math.round(v)} m`);

export default async function IndividualPage({ searchParams }: { searchParams: Promise<{ staf?: string; bulan?: string }> }) {
  const s = await requireReports();
  const q = await searchParams;
  const thisMonth = malaysiaDateTime().day.slice(0, 7);
  const month = /^\d{4}-(0[1-9]|1[0-2])$/.test(q.bulan ?? '') ? q.bulan! : thisMonth;
  const staffList = await sql<{ id: string; name: string }[]>`SELECT id, name FROM staff WHERE active ORDER BY id`;
  const staffId = staffList.some((x) => x.id === q.staf) ? q.staf! : staffList[0]?.id;
  const rep = staffId ? await individualReport(staffId, month) : null;
  const monthLabel = new Intl.DateTimeFormat('ms-MY', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${month}-01T00:00:00Z`));
  const sched = rep ? scheduleFor(rep.school, rep.staff.id) : null;
  const printedOn = new Intl.DateTimeFormat('ms-MY', { timeZone: 'Asia/Kuala_Lumpur', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());

  return (
    <AppShell session={s} active="admin">
      <div className="page-head no-print">
        <div><h1>Laporan Individu</h1><p className="muted">Laporan kehadiran bulanan seorang staf</p></div>
      </div>
      <div className="no-print"><AdminTabs session={s} active="individu" /></div>

      <form className="card no-print" style={{ marginBottom: 16 }}>
        <div className="row wrap" style={{ alignItems: 'flex-end', gap: 12 }}>
          <div className="field" style={{ flex: '1 1 260px' }}>
            <label className="label" htmlFor="staf">Staf</label>
            <select id="staf" name="staf" className="select" defaultValue={staffId}>
              {staffList.map((x) => <option key={x.id} value={x.id}>{x.id} · {x.name}</option>)}
            </select>
          </div>
          <div className="field">
            <label className="label" htmlFor="bulan">Bulan</label>
            <input id="bulan" name="bulan" type="month" className="input" defaultValue={month} max={thisMonth} style={{ width: 180 }} />
          </div>
          <button className="btn btn-primary btn-sm" type="submit">Lihat laporan</button>
          {rep && <>
            <PrintButton />
            <a className="btn btn-outline btn-sm" href={`/api/admin/export?month=${month}&staf=${rep.staff.id}`}><Download size={16} /> CSV</a>
          </>}
        </div>
      </form>

      {!rep ? <div className="card empty"><UserRound size={28} /><p>Tiada staf.</p></div> : (
        <div className="report">
          <div className="print-only report-head">
            <img src="/logo-sktemai.png" alt="" style={{ height: 64 }} />
            <div>
              <b style={{ fontSize: 16 }}>SEKOLAH KEBANGSAAN TEMAI</b>
              <div>Laporan Kehadiran Bulanan Staf · {monthLabel}</div>
            </div>
          </div>

          <section className="card" style={{ marginBottom: 16 }}>
            <div className="row wrap" style={{ justifyContent: 'space-between', gap: 12 }}>
              <div>
                <h2 style={{ lineHeight: 1.3 }}>{rep.staff.name}</h2>
                <div className="muted small">ID {rep.staff.id} · {rep.staff.category} · {monthLabel}</div>
                <div className="muted small">
                  {sched?.lateFrom ? `Lewat mulai ${sched.lateFrom}` : 'Tiada waktu ditetapkan'}
                  {sched?.group ? ` · ${sched.group}` : ''}
                </div>
              </div>
              {rep.percent != null && (
                <div style={{ textAlign: 'right' }}>
                  <div className="muted small">Peratus hadir</div>
                  <div style={{ fontSize: 32, fontWeight: 800, lineHeight: 1, color: rep.percent >= 90 ? 'var(--present)' : rep.percent >= 75 ? 'var(--late)' : 'var(--absent)' }}>{rep.percent}%</div>
                </div>
              )}
            </div>
            <div className="kpis compact" style={{ marginTop: 16, marginBottom: 0, gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))' }}>
              {[['Hari bekerja', rep.totals.hari, 'var(--text)'], ['Hadir', rep.totals.hadir, 'var(--present)'], ['Lewat', rep.totals.lewat, 'var(--late)'], ['Tidak hadir', rep.totals.tidakHadir, 'var(--absent)'], ['Tiada rekod', rep.totals.tiadaRekod, 'var(--none)'], ['Leave early', rep.totals.leaveEarly, '#EA580C']].map(([l, v, c]) => (
                <div className="kpi" key={l as string}><span className="label">{l}</span><div className="value num" style={{ color: c as string }}>{v}</div></div>
              ))}
            </div>
          </section>

          <section className="card flush">
            {rep.rows.length === 0 ? <div className="empty">Tiada hari bekerja lagi untuk bulan ini.</div> : (
              <div className="table-wrap">
                <table className="report-table">
                  <thead><tr><th>Tarikh</th><th>Hari</th><th>Masuk</th><th>Keluar</th><th>Status</th><th>Sebab / Catatan</th><th>Jarak</th></tr></thead>
                  <tbody>
                    {rep.rows.map((r) => (
                      <tr key={r.day}>
                        <td className="num">{r.day.slice(8)}/{r.day.slice(5, 7)}</td>
                        <td>{WD[r.weekday]}</td>
                        <td className="num">{fmtTime(r.inAt) || '-'}</td>
                        <td className="num">{fmtTime(r.outAt) || '-'}</td>
                        <td><div className="row" style={{ gap: 6 }}>{r.status ? <StatusBadge status={r.status} /> : <span className="muted small">Hari ini</span>}{r.leftEarly && <EarlyBadge />}</div></td>
                        <td className="small">{r.note ?? ''}</td>
                        <td className="muted small num">{m(r.inDistanceM)}{r.outDistanceM != null && ` / ${m(r.outDistanceM)}`}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <div className="print-only signatures">
            <div><div className="sig-line" />Tandatangan staf</div>
            <div><div className="sig-line" />Disahkan oleh (Guru Besar)</div>
          </div>
          <p className="muted tiny" style={{ marginTop: 12 }}>Dijana oleh HadirTemai pada {printedOn}. Hari Sabtu, Ahad dan hari yang belum tiba tidak dikira.</p>
        </div>
      )}
    </AppShell>
  );
}
