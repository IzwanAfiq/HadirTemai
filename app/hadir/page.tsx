import { redirect } from 'next/navigation';
import { Sunrise, Sun, Moon, Clock, House, LogIn, LogOut, CircleCheck, CalendarOff, CalendarDays } from 'lucide-react';
import { requireSession } from '@/lib/auth';
import { sql, getSchool } from '@/lib/db';
import { malaysiaDateTime, isLate, goHomeTime, scheduleFor } from '@/lib/rules.mjs';
import { staffDays, weekRange, cellCode } from '@/lib/report';
import { shortName } from '@/lib/names';
import AppShell from '@/components/AppShell';
import LiveClock from '@/components/LiveClock';
import { EarlyBadge } from '@/components/StatusBadge';
import CheckIn from './CheckIn';
import { AbsenceForm, CancelAbsence } from './Absence';

export const dynamic = 'force-dynamic';
const WD = ['', 'Isn', 'Sel', 'Rab', 'Kha', 'Jum', 'Sab', 'Aha'];

export default async function Page() {
  const s = await requireSession();
  const school = await getSchool();
  const sched = scheduleFor(school, s.id);
  const [staff] = await sql`SELECT 1 FROM staff WHERE id = ${s.id} AND active`;
  if (!staff) redirect('/login');
  const now = malaysiaDateTime();
  const [att] = await sql<{ in_at: Date | null; out_at: Date | null; absent_reason: string | null; absent_place: string | null; absent_time: string | null; out_early_reason: string | null; in_late: boolean | null }[]>`
    SELECT in_at, out_at, absent_reason, absent_place, absent_time, out_early_reason, in_late FROM attendance WHERE staff_id = ${s.id} AND day = ${now.day}`;
  const inTime = att?.in_at ? malaysiaDateTime(att.in_at).time : null;
  const outTime = att?.out_at ? malaysiaDateTime(att.out_at).time : null;
  const late = !!inTime && (att?.in_late ?? (!!sched.lateFrom && isLate(inTime, sched.lateFrom)));
  const early = !!outTime && !!att?.out_early_reason;
  const absent = att?.absent_reason ?? null;
  const goHome = sched.goHome ? goHomeTime(now.weekday, sched.goHome) : null;
  const hour = Number(now.time.slice(0, 2));
  const [greet, GreetIcon] = hour < 12 ? ['Selamat pagi', Sunrise] : hour < 15 ? ['Selamat tengah hari', Sun] : hour < 19 ? ['Selamat petang', Sun] : ['Selamat malam', Moon];
  const dateLabel = new Intl.DateTimeFormat('ms-MY', { timeZone: 'Asia/Kuala_Lumpur', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
  const { mon, fri } = weekRange(now.day);
  const week = await staffDays(s.id, mon, fri, school);

  let action: React.ReactNode;
  if (absent) {
    action = (
      <section className="card">
        <div className="done-state">
          <div className="big-icon absent"><CalendarOff size={30} /></div>
          <h2>Tidak hadir hari ini</h2>
          <p style={{ margin: '8px 0 4px', fontWeight: 700 }}>{absent}</p>
          {(att?.absent_place || att?.absent_time) && (
            <p className="muted small" style={{ margin: 0 }}>{[att.absent_place && `Tempat: ${att.absent_place}`, att.absent_time && `Masa: ${att.absent_time}`].filter(Boolean).join(' · ')}</p>
          )}
          <div style={{ height: 16 }} />
          <CancelAbsence />
        </div>
      </section>
    );
  } else if (outTime) {
    action = (
      <section className="card">
        <div className="done-state">
          <div className="big-icon"><CircleCheck size={32} /></div>
          <h2>Kehadiran hari ini lengkap</h2>
          <p className="muted" style={{ margin: '6px 0 0' }}>Terima kasih{early && att?.out_early_reason ? ` · Keluar awal: ${att.out_early_reason}` : ''}. Jumpa esok!</p>
        </div>
      </section>
    );
  } else if (inTime) {
    action = <CheckIn type="out" radiusM={school.radiusM} goHome={goHome} />;
  } else {
    action = (
      <>
        <CheckIn type="in" radiusM={school.radiusM} goHome={goHome} />
        <AbsenceForm />
      </>
    );
  }

  return (
    <AppShell session={s} active="hadir" narrow>
      <div className="stack">
        <section className="hero">
          <div className="greet"><GreetIcon size={16} /> {greet},</div>
          <h1>{shortName(s.name)}</h1>
          <LiveClock initial={now.time + ':00'} />
          <div className="date">{dateLabel}</div>
          <div className="chips">
            {sched.lateFrom && <span className="chip"><Clock size={14} /> Lewat mulai {sched.lateFrom}</span>}
            {goHome && <span className="chip"><House size={14} /> Pulang {goHome}</span>}
          </div>
        </section>

        {!absent && (
          <section className="card">
            <div className="time-grid">
              <div className="time-tile">
                <div className="t-label"><LogIn size={14} /> Masuk</div>
                <div className={`t-value${inTime ? '' : ' empty'}`}>{inTime ?? '--:--'}</div>
                {inTime && <span className={`badge ${late ? 'LEWAT' : 'HADIR'}`}>{late ? 'Lewat' : sched.lateFrom ? 'Tepat masa' : 'Hadir'}</span>}
              </div>
              <div className="time-tile">
                <div className="t-label"><LogOut size={14} /> Keluar</div>
                <div className={`t-value${outTime ? '' : ' empty'}`}>{outTime ?? '--:--'}</div>
                {early && <EarlyBadge />}
              </div>
            </div>
          </section>
        )}

        {action}

        <section className="card">
          <div className="card-head">
            <span className="icon-box"><CalendarDays size={20} /></span>
            <div><h3>Minggu ini</h3><p className="muted small">Ringkasan kehadiran anda</p></div>
          </div>
          <div className="week">
            {week.slice(0, 5).map(({ day, weekday, cell }) => (
              <div key={day} className={`week-day${day === now.day ? ' today' : ''}`}>
                <div className="wd">{WD[weekday]}</div>
                <div className="dd">{Number(day.slice(8))}</div>
                <span className={`cell ${cellCode(cell)}`} title={cell?.note ?? ''}>
                  {cell ? cellCode(cell).replace('X', '–') : ''}
                  {cell?.leftEarly && <span className="dot" />}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
