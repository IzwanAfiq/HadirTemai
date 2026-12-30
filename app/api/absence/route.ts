import { NextResponse, after } from 'next/server';
import { sql } from '@/lib/db';
import { apiSession } from '@/lib/auth';
import { malaysiaDateTime } from '@/lib/rules.mjs';
import { ABSENCE_TYPES, OTHER } from '@/lib/absence';
import { notifyGroup, esc } from '@/lib/telegram';

const clean = (v: unknown, max: number) => String(v ?? '').trim().replace(/\s+/g, ' ').slice(0, max);

// Report absence for today: a type from the list, or "sebab-sebab lain" with a written reason.
// Place and time are optional. No location check.
export async function POST(req: Request) {
  const s = await apiSession();
  if (!s) return NextResponse.json({ error: 'Sila log masuk.' }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const type = clean(b.type, 40).toUpperCase();
  const place = clean(b.place, 120) || null;
  const time = clean(b.time, 60) || null;
  let reason: string;
  if ((ABSENCE_TYPES as readonly string[]).includes(type)) {
    reason = type;
  } else if (type === OTHER) {
    reason = clean(b.reason, 300);
    if (reason.length < 3) return NextResponse.json({ error: 'Sila tulis sebab tidak hadir.' }, { status: 400 });
  } else {
    return NextResponse.json({ error: 'Sila pilih sebab.' }, { status: 400 });
  }
  const now = new Date();
  const { day } = malaysiaDateTime(now);
  const absentType = type === OTHER ? 'LAIN-LAIN' : type;
  const rows = await sql`INSERT INTO attendance (staff_id, day, absent_reason, absent_type, absent_place, absent_time, absent_at)
    VALUES (${s.id}, ${day}, ${reason}, ${absentType}, ${place}, ${time}, ${now})
    ON CONFLICT (staff_id, day) DO UPDATE SET absent_reason = EXCLUDED.absent_reason, absent_type = EXCLUDED.absent_type,
      absent_place = EXCLUDED.absent_place, absent_time = EXCLUDED.absent_time, absent_at = EXCLUDED.absent_at
    WHERE attendance.in_at IS NULL RETURNING id`;
  if (!rows.length) return NextResponse.json({ error: 'Anda sudah daftar masuk hari ini.' }, { status: 409 });
  const date = new Intl.DateTimeFormat('ms-MY', { timeZone: 'Asia/Kuala_Lumpur', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(now);
  const lines = [
    '🔴 <b>TIDAK HADIR</b>',
    `<b>${esc(s.name)}</b> (ID ${s.id})`,
    `📅 ${esc(date)}`,
    `📝 Sebab: ${esc(reason)}`,
    place && `📍 Tempat: ${esc(place)}`,
    time && `🕘 Masa: ${esc(time)}`,
  ].filter(Boolean);
  after(() => notifyGroup(lines.join('\n')));
  return NextResponse.json({ ok: true });
}

// Cancel today's absence report (e.g. the teacher came to school after all).
export async function DELETE() {
  const s = await apiSession();
  if (!s) return NextResponse.json({ error: 'Sila log masuk.' }, { status: 401 });
  const { day } = malaysiaDateTime();
  const gone = await sql`DELETE FROM attendance WHERE staff_id = ${s.id} AND day = ${day} AND in_at IS NULL AND absent_reason IS NOT NULL RETURNING id`;
  if (gone.length) after(() => notifyGroup(`🟢 <b>${esc(s.name)}</b> (ID ${s.id}) membatalkan laporan tidak hadir hari ini.`));
  return NextResponse.json({ ok: true });
}
