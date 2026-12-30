import { redirect } from 'next/navigation';
import { requireSession } from '@/lib/auth';
import { sql, getSchool } from '@/lib/db';
import { malaysiaDateTime, isLate } from '@/lib/rules.mjs';
import TopBar from '@/components/TopBar';
import CheckIn from './CheckIn';
import { AbsenceForm, CancelAbsence } from './Absence';

export const dynamic = 'force-dynamic';

export default async function Page() {
  const s = await requireSession();
  const school = await getSchool();
  const [staff] = await sql`SELECT 1 FROM staff WHERE id = ${s.id} AND active`;
  if (!staff) redirect('/login');
  const { day } = malaysiaDateTime();
  const [att] = await sql<{ in_at: Date | null; out_at: Date | null; absent_reason: string | null }[]>`
    SELECT in_at, out_at, absent_reason FROM attendance WHERE staff_id = ${s.id} AND day = ${day}`;
  const inTime = att?.in_at ? malaysiaDateTime(att.in_at).time : null;
  const outTime = att?.out_at ? malaysiaDateTime(att.out_at).time : null;
  const absent = att?.absent_reason ?? null;
  const dateLabel = new Intl.DateTimeFormat('ms-MY', { timeZone: 'Asia/Kuala_Lumpur', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());

  let main: React.ReactNode;
  if (absent) {
    main = (
      <div className="card">
        <div className="msg err" style={{ marginTop: 0 }}><b>Tidak hadir hari ini.</b><br />Sebab: {absent}</div>
        <CancelAbsence />
      </div>
    );
  } else if (outTime) {
    main = <div className="card"><div className="msg ok" style={{ marginTop: 0 }}>Kehadiran hari ini lengkap. Terima kasih!</div></div>;
  } else if (inTime) {
    main = <CheckIn type="out" radiusM={school.radiusM} />;
  } else {
    main = (
      <>
        <CheckIn type="in" radiusM={school.radiusM} />
        <AbsenceForm />
      </>
    );
  }

  return (
    <>
      <TopBar session={s} />
      <div className="wrap">
        <div className="card">
          <div className="muted">{dateLabel}</div>
          <h1>{s.name}</h1>
          <div className="muted">ID {s.id}</div>
          {!absent && (
            <div className="row" style={{ marginTop: 12 }}>
              <div className="stat"><span className="muted">Masuk</span><b>{inTime ?? '--:--'}</b>
                {inTime && <span className={`tag ${isLate(inTime, school.lateAfter) ? 'LEWAT' : 'HADIR'}`}>{isLate(inTime, school.lateAfter) ? 'LEWAT' : 'TEPAT'}</span>}</div>
              <div className="stat"><span className="muted">Keluar</span><b>{outTime ?? '--:--'}</b></div>
            </div>
          )}
        </div>
        {main}
      </div>
    </>
  );
}
