import { NextResponse } from 'next/server';
import { sql, getSchool } from '@/lib/db';
import { apiSession } from '@/lib/auth';
import { verifyPresence, malaysiaDateTime } from '@/lib/rules.mjs';

const MAX_PHOTO = 120_000; // bytes of data URL

export async function POST(req: Request) {
  const s = await apiSession();
  if (!s) return NextResponse.json({ error: 'Sila log masuk.' }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const type = body.type === 'out' ? 'out' : 'in';
  const photo = typeof body.photo === 'string' && body.photo.startsWith('data:image/jpeg;base64,') && body.photo.length <= MAX_PHOTO ? body.photo : null;

  const [staff] = await sql<{ face_descriptors: number[][] | null }[]>`SELECT face_descriptors FROM staff WHERE id = ${s.id} AND active`;
  if (!staff) return NextResponse.json({ error: 'Akaun tidak aktif.' }, { status: 403 });
  const school = await getSchool();
  const check = verifyPresence({
    school, registered: staff.face_descriptors,
    lat: Number(body.lat), lng: Number(body.lng), accuracy: Number(body.accuracy), descriptor: body.descriptor,
  });
  if (!check.ok) return NextResponse.json({ error: check.error, distanceM: check.distanceM }, { status: 400 });

  const now = new Date();
  const { day } = malaysiaDateTime(now);
  const [lat, lng, acc] = [Number(body.lat), Number(body.lng), Number(body.accuracy)];
  const distanceM = check.distanceM ?? 0, faceDist = check.faceDist ?? 0;

  if (type === 'in') {
    const rows = await sql`INSERT INTO attendance (staff_id, day, in_at, in_lat, in_lng, in_accuracy_m, in_distance_m, in_face_dist, in_photo)
      VALUES (${s.id}, ${day}, ${now}, ${lat}, ${lng}, ${acc}, ${distanceM}, ${faceDist}, ${photo})
      ON CONFLICT (staff_id, day) DO NOTHING RETURNING id`;
    if (!rows.length) return NextResponse.json({ error: 'Anda sudah daftar masuk hari ini.' }, { status: 409 });
  } else {
    const rows = await sql`UPDATE attendance SET out_at = ${now}, out_lat = ${lat}, out_lng = ${lng}, out_accuracy_m = ${acc},
      out_distance_m = ${distanceM}, out_face_dist = ${faceDist}, out_photo = ${photo}
      WHERE staff_id = ${s.id} AND day = ${day} AND out_at IS NULL RETURNING id`;
    if (!rows.length) return NextResponse.json({ error: 'Tiada rekod masuk hari ini, atau anda sudah daftar keluar.' }, { status: 409 });
  }
  return NextResponse.json({ ok: true, type, at: now.toISOString(), distanceM: Math.round(distanceM) });
}
