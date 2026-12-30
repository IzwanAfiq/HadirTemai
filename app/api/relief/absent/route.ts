import { NextResponse } from 'next/server';
import { timingSafeEqual } from 'node:crypto';
import { sql, ensureSchema } from '@/lib/db';
import { malaysiaDateTime } from '@/lib/rules.mjs';

export const dynamic = 'force-dynamic';

const keyOk = (given: string) => {
  const expected = process.env.RELIEF_API_KEY ?? '';
  if (expected.length < 32) return false;
  const a = Buffer.from(given), b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
};

// Only teachers are relevant for relief: IDs 01-17 by default (RELIEF_ID_RANGE, e.g. "01-17").
function idRange() {
  const m = /^(\d{1,2})\s*-\s*(\d{1,2})$/.exec(process.env.RELIEF_ID_RANGE ?? '');
  return m ? [Number(m[1]), Number(m[2])] : [1, 17];
}

// For the e-Relief app (server to server): names of teachers who reported "Tidak hadir" on a date.
// Only names are shared; reasons, place and time stay in HadirTemai.
export async function GET(req: Request) {
  if (!keyOk(req.headers.get('x-relief-key') ?? '')) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const date = new URL(req.url).searchParams.get('date') ?? malaysiaDateTime().day;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return NextResponse.json({ error: 'Bad date' }, { status: 400 });
  await ensureSchema();
  const [lo, hi] = idRange();
  const rows = await sql<{ id: string; name: string }[]>`
    SELECT s.id, s.name FROM attendance a JOIN staff s ON s.id = a.staff_id
    WHERE a.day = ${date} AND a.absent_reason IS NOT NULL AND a.in_at IS NULL AND s.active
      AND s.id ~ '^[0-9]+$' AND s.id::int BETWEEN ${lo} AND ${hi}
    ORDER BY s.id`;
  return NextResponse.json({ date, absent: rows.map((r) => ({ id: r.id, name: r.name })) }, { headers: { 'Cache-Control': 'no-store' } });
}
