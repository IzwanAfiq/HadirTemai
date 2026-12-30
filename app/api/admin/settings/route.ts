import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { apiSession } from '@/lib/auth';
import { parseIds } from '@/lib/rules.mjs';

const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;

export async function POST(req: Request) {
  if (!(await apiSession(true))) return NextResponse.json({ error: 'Akses admin sahaja.' }, { status: 403 });
  const b = await req.json().catch(() => ({}));
  const lat = Number(b.lat), lng = Number(b.lng), radiusM = Number(b.radiusM);
  const lateFrom = String(b.lateFrom ?? '');
  const name = String(b.name ?? 'SK Temai').slice(0, 80);
  const goHome: Record<string, string> = {};
  for (const d of ['1', '2', '3', '4', '5']) {
    const t = String(b.goHome?.[d] ?? '');
    if (!HHMM.test(t)) return NextResponse.json({ error: 'Masa pulang tidak sah.' }, { status: 400 });
    goHome[d] = t;
  }
  if (!(Math.abs(lat) <= 90 && Math.abs(lng) <= 180 && radiusM >= 50 && radiusM <= 10000 && HHMM.test(lateFrom))) {
    return NextResponse.json({ error: 'Nilai tidak sah.' }, { status: 400 });
  }
  // Special time groups by staff ID
  const groups = [];
  for (const g of Array.isArray(b.groups) ? b.groups.slice(0, 10) : []) {
    const gName = String(g?.name ?? '').trim().slice(0, 40) || 'Kumpulan';
    const ids = String(g?.ids ?? '').trim().slice(0, 120);
    if (!parseIds(ids).size) return NextResponse.json({ error: `Senarai ID untuk "${gName}" tidak sah (cth: 01, 18-21).` }, { status: 400 });
    if (g?.noTimes) { groups.push({ name: gName, ids, noTimes: true }); continue; }
    const gLate = String(g?.lateFrom ?? '');
    const gHome: Record<string, string> = {};
    for (const d of ['1', '2', '3', '4', '5']) gHome[d] = String(g?.goHome?.[d] ?? '');
    if (!HHMM.test(gLate) || !Object.values(gHome).every((t) => HHMM.test(t))) {
      return NextResponse.json({ error: `Masa untuk "${gName}" tidak sah.` }, { status: 400 });
    }
    groups.push({ name: gName, ids, lateFrom: gLate, goHome: gHome });
  }
  const value = { name, lat, lng, radiusM, lateFrom, goHome, groups };
  await sql`INSERT INTO settings (key, value) VALUES ('school', ${sql.json(value)})
            ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`;
  return NextResponse.json({ ok: true });
}
