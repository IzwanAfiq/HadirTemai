import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { sql, getSchool } from '@/lib/db';
import { apiSession } from '@/lib/auth';
import { verifyLocation, malaysiaDateTime, isEarlyLeave, goHomeTime, isLate, scheduleFor } from '@/lib/rules.mjs';
import { DEVICE_COOKIE, deviceId, setDeviceCookie } from '@/lib/device';

export async function POST(req: Request) {
  const s = await apiSession();
  if (!s) return NextResponse.json({ error: 'Sila log masuk.' }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const type = body.type === 'out' ? 'out' : 'in';
  const dev = deviceId((await cookies()).get(DEVICE_COOKIE)?.value);
  const reply = (data: object, status = 200) => {
    const res = NextResponse.json(data, { status });
    if (dev.isNew) setDeviceCookie(res, dev.id);
    return res;
  };

  const [staff] = await sql`SELECT 1 FROM staff WHERE id = ${s.id} AND active`;
  if (!staff) return reply({ error: 'Akaun tidak aktif.' }, 403);
  const now = new Date();
  const { day, time, weekday } = malaysiaDateTime(now);
  const [today] = await sql<{ in_at: Date | null; out_at: Date | null; absent_reason: string | null }[]>`
    SELECT in_at, out_at, absent_reason FROM attendance WHERE staff_id = ${s.id} AND day = ${day}`;
  if (today?.absent_reason) return reply({ error: 'Anda telah melaporkan tidak hadir hari ini. Batalkan laporan itu dahulu.' }, 409);
  if (type === 'in' && today?.in_at) return reply({ error: 'Anda sudah daftar masuk hari ini.' }, 409);
  if (type === 'out' && (!today?.in_at || today.out_at)) return reply({ error: 'Tiada rekod masuk hari ini, atau anda sudah daftar keluar.' }, 409);

  // One check-in per phone per day: this phone must not have checked in someone else today.
  if (type === 'in') {
    const [used] = await sql`SELECT 1 FROM attendance WHERE day = ${day} AND in_device = ${dev.id} AND staff_id <> ${s.id}`;
    if (used) return reply({ error: 'Telefon ini sudah digunakan untuk daftar masuk guru lain hari ini. Setiap guru mesti guna telefon sendiri.' }, 409);
  }

  const school = await getSchool();
  const sched = scheduleFor(school, s.id);   // this staff member's late / going-home times (null = no rule)
  // Leaving before the day's going-home time needs a reason.
  let earlyReason: string | null = null;
  if (type === 'out' && sched.goHome && isEarlyLeave(time, weekday, sched.goHome)) {
    earlyReason = String(body.earlyReason ?? '').trim().replace(/\s+/g, ' ');
    if (earlyReason.length < 3 || earlyReason.length > 300) {
      return reply({ error: `Waktu pulang hari ini ${goHomeTime(weekday, sched.goHome)}. Tulis sebab untuk keluar awal.`, code: 'EARLY_REASON', goHome: goHomeTime(weekday, sched.goHome) }, 422);
    }
  }
  const check = verifyLocation({ school, lat: Number(body.lat), lng: Number(body.lng), accuracy: Number(body.accuracy) });
  if (!check.ok) return reply({ error: check.error, distanceM: check.distanceM }, 400);
  const [lat, lng, acc] = [Number(body.lat), Number(body.lng), Number(body.accuracy)];
  const distanceM = check.distanceM ?? 0;

  if (type === 'in') {
    try {
      const rows = await sql`INSERT INTO attendance (staff_id, day, in_at, in_lat, in_lng, in_accuracy_m, in_distance_m, in_device, in_late)
        VALUES (${s.id}, ${day}, ${now}, ${lat}, ${lng}, ${acc}, ${distanceM}, ${dev.id}, ${!!sched.lateFrom && isLate(time, sched.lateFrom)})
        ON CONFLICT (staff_id, day) DO NOTHING RETURNING id`;
      if (!rows.length) return reply({ error: 'Anda sudah daftar masuk hari ini.' }, 409);
    } catch (e) {
      if ((e as { code?: string }).code === '23505') return reply({ error: 'Telefon ini sudah digunakan untuk daftar masuk guru lain hari ini. Setiap guru mesti guna telefon sendiri.' }, 409);
      throw e;
    }
  } else {
    await sql`UPDATE attendance SET out_at = ${now}, out_lat = ${lat}, out_lng = ${lng}, out_accuracy_m = ${acc},
      out_distance_m = ${distanceM}, out_early_reason = ${earlyReason}
      WHERE staff_id = ${s.id} AND day = ${day} AND out_at IS NULL`;
  }
  return reply({ ok: true, type, at: now.toISOString(), distanceM: Math.round(distanceM), early: !!earlyReason });
}
