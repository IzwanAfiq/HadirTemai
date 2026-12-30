import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { apiSession } from '@/lib/auth';
import { malaysiaDateTime } from '@/lib/rules.mjs';

// Report absence for today with a reason. No location check.
export async function POST(req: Request) {
  const s = await apiSession();
  if (!s) return NextResponse.json({ error: 'Sila log masuk.' }, { status: 401 });
  const reason = String((await req.json().catch(() => ({}))).reason ?? '').trim().replace(/\s+/g, ' ');
  if (reason.length < 3) return NextResponse.json({ error: 'Sila tulis sebab tidak hadir.' }, { status: 400 });
  if (reason.length > 300) return NextResponse.json({ error: 'Sebab terlalu panjang (maksimum 300 aksara).' }, { status: 400 });
  const now = new Date();
  const { day } = malaysiaDateTime(now);
  const rows = await sql`INSERT INTO attendance (staff_id, day, absent_reason, absent_at) VALUES (${s.id}, ${day}, ${reason}, ${now})
    ON CONFLICT (staff_id, day) DO UPDATE SET absent_reason = EXCLUDED.absent_reason, absent_at = EXCLUDED.absent_at
    WHERE attendance.in_at IS NULL RETURNING id`;
  if (!rows.length) return NextResponse.json({ error: 'Anda sudah daftar masuk hari ini.' }, { status: 409 });
  return NextResponse.json({ ok: true });
}

// Cancel today's absence report (e.g. the teacher came to school after all).
export async function DELETE() {
  const s = await apiSession();
  if (!s) return NextResponse.json({ error: 'Sila log masuk.' }, { status: 401 });
  const { day } = malaysiaDateTime();
  await sql`DELETE FROM attendance WHERE staff_id = ${s.id} AND day = ${day} AND in_at IS NULL AND absent_reason IS NOT NULL`;
  return NextResponse.json({ ok: true });
}
