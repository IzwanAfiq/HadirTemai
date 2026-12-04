import { sql, getSchool } from '@/lib/db';
import { apiSession } from '@/lib/auth';
import { malaysiaDateTime, isLate } from '@/lib/rules.mjs';

const csv = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;

// CSV of attendance between ?from=YYYY-MM-DD&to=YYYY-MM-DD
export async function GET(req: Request) {
  if (!(await apiSession(true))) return new Response('Akses admin sahaja.', { status: 403 });
  const url = new URL(req.url);
  const today = malaysiaDateTime().day;
  const re = /^\d{4}-\d{2}-\d{2}$/;
  const from = re.test(url.searchParams.get('from') ?? '') ? url.searchParams.get('from')! : today;
  const to = re.test(url.searchParams.get('to') ?? '') ? url.searchParams.get('to')! : from;
  const school = await getSchool();
  const rows = await sql<{ day: string; id: string; name: string; category: string; in_at: Date | null; out_at: Date | null; in_distance_m: number | null; out_distance_m: number | null }[]>`
    SELECT to_char(d.day, 'YYYY-MM-DD') AS day, s.id, s.name, s.category, a.in_at, a.out_at, a.in_distance_m, a.out_distance_m
    FROM generate_series(${from}::date, ${to}::date, '1 day') AS d(day)
    CROSS JOIN staff s
    LEFT JOIN attendance a ON a.staff_id = s.id AND a.day = d.day
    WHERE s.active AND EXTRACT(ISODOW FROM d.day) < 6
    ORDER BY d.day, s.id`;
  const lines = [['Tarikh', 'ID', 'Nama', 'Kategori', 'Masuk', 'Keluar', 'Status', 'Jarak masuk (m)', 'Jarak keluar (m)'].map(csv).join(',')];
  for (const r of rows) {
    const inT = r.in_at ? malaysiaDateTime(r.in_at).time : '';
    const status = !r.in_at ? 'TIDAK HADIR' : isLate(inT, school.lateAfter) ? 'LEWAT' : 'HADIR';
    lines.push([r.day, r.id, r.name, r.category, inT, r.out_at ? malaysiaDateTime(r.out_at).time : '', status,
      r.in_distance_m == null ? '' : Math.round(r.in_distance_m), r.out_distance_m == null ? '' : Math.round(r.out_distance_m)].map(csv).join(','));
  }
  return new Response('﻿' + lines.join('\r\n'), {
    headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="kehadiran_${from}_${to}.csv"` },
  });
}
