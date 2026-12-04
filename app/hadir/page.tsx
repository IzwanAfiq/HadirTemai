import { redirect } from 'next/navigation';
import { requireSession } from '@/lib/auth';
import { sql, getSchool } from '@/lib/db';
import { malaysiaDateTime, isLate } from '@/lib/rules.mjs';
import TopBar from '@/components/TopBar';
import CheckIn from './CheckIn';

export const dynamic = 'force-dynamic';

export default async function Page() {
  const s = await requireSession();
  const [staff] = await sql<{ registered: boolean }[]>`SELECT face_descriptors IS NOT NULL AS registered FROM staff WHERE id = ${s.id}`;
  if (!staff) redirect('/login');
  if (!staff.registered) redirect('/daftar-wajah');
  const school = await getSchool();
  const { day } = malaysiaDateTime();
  const [att] = await sql<{ in_at: Date | null; out_at: Date | null }[]>`SELECT in_at, out_at FROM attendance WHERE staff_id = ${s.id} AND day = ${day}`;
  const inTime = att?.in_at ? malaysiaDateTime(att.in_at).time : null;
  const outTime = att?.out_at ? malaysiaDateTime(att.out_at).time : null;
  const dateLabel = new Intl.DateTimeFormat('ms-MY', { timeZone: 'Asia/Kuala_Lumpur', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());

  return (
    <>
      <TopBar session={s} />
      <div className="wrap">
        <div className="card">
          <div className="muted">{dateLabel}</div>
          <h1>{s.name}</h1>
          <div className="muted">ID {s.id}</div>
          <div className="row" style={{ marginTop: 12 }}>
            <div className="stat"><span className="muted">Masuk</span><b>{inTime ?? '--:--'}</b>
              {inTime && <span className={`tag ${isLate(inTime, school.lateAfter) ? 'LEWAT' : 'HADIR'}`}>{isLate(inTime, school.lateAfter) ? 'LEWAT' : 'TEPAT'}</span>}</div>
            <div className="stat"><span className="muted">Keluar</span><b>{outTime ?? '--:--'}</b></div>
          </div>
        </div>
        {!inTime ? <CheckIn type="in" radiusM={school.radiusM} /> : !outTime ? <CheckIn type="out" radiusM={school.radiusM} /> : (
          <div className="card"><div className="msg ok" style={{ marginTop: 0 }}>Kehadiran hari ini lengkap. Terima kasih!</div></div>
        )}
      </div>
    </>
  );
}
