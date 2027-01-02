import { sql, getSchool } from '@/lib/db';
import { apiSession } from '@/lib/auth';
import { malaysiaDateTime } from '@/lib/rules.mjs';
import { statusOf, leftEarly, LEAVE_EARLY } from '@/lib/report';

const csv = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

// CSV of attendance (weekdays) between ?from=YYYY-MM-DD&to=YYYY-MM-DD, or a whole ?month=YYYY-MM
export async function GET(req: Request) {
  if (!(await apiSession('reports'))) return new Response('Akses admin atau moderator sahaja.', { status: 403 });
  const url = new URL(req.url);
  const today = malaysiaDateTime().day;
  let from = DATE.test(url.searchParams.get('from') ?? '') ? url.searchParams.get('from')! : today;
  let to = DATE.test(url.searchParams.get('to') ?? '') ? url.searchParams.get('to')! : from;
  const month = url.searchParams.get('month') ?? '';
  if (/^\d{4}-\d{2}$/.test(month)) {
    const [y, m] = month.split('-').map(Number);
    from = `${month}-01`;
    to = `${month}-${String(new Date(Date.UTC(y, m, 0)).getUTCDate()).padStart(2, '0')}`;
  }
  const staf = /^\d{1,3}$/.test(url.searchParams.get('staf') ?? '') ? url.searchParams.get('staf')! : null;
  const school = await getSchool();
  const rows = await sql<{ day: string; id: string; name: string; category: string; in_at: Date | null; out_at: Date | null; in_distance_m: number | null; out_distance_m: number | null; absent_reason: string | null; absent_place: string | null; absent_time: string | null; out_early_reason: string | null; in_late: boolean | null }[]>`
    SELECT to_char(d.day, 'YYYY-MM-DD') AS day, s.id, s.name, s.category, a.in_at, a.out_at, a.in_distance_m, a.out_distance_m, a.absent_reason, a.absent_place, a.absent_time, a.out_early_reason, a.in_late
    FROM generate_series(${from}::date, ${to}::date, '1 day') AS d(day)
    CROSS JOIN staff s
    LEFT JOIN attendance a ON a.staff_id = s.id AND a.day = d.day
    WHERE s.active AND (${staf}::text IS NULL OR s.id = ${staf}) AND EXTRACT(ISODOW FROM d.day) < 6
    ORDER BY d.day, s.id`;
  const lines = [['Tarikh', 'ID', 'Nama', 'Kategori', 'Masuk', 'Keluar', 'Status', LEAVE_EARLY, 'Sebab', 'Tempat', 'Masa', 'Jarak masuk (m)', 'Jarak keluar (m)'].map(csv).join(',')];
  for (const r of rows) {
    const early = leftEarly(r, school);
    lines.push([
      r.day, r.id, r.name, r.category,
      r.in_at ? malaysiaDateTime(r.in_at).time : '', r.out_at ? malaysiaDateTime(r.out_at).time : '',
      statusOf(r, school.lateFrom), early ? 'YA' : '', r.absent_reason ?? r.out_early_reason ?? '', r.absent_place ?? '', r.absent_time ?? '',
      r.in_distance_m == null ? '' : Math.round(r.in_distance_m), r.out_distance_m == null ? '' : Math.round(r.out_distance_m),
    ].map(csv).join(','));
  }
  const base = /^\d{4}-\d{2}$/.test(month) ? `kehadiran_${month}` : `kehadiran_${from}_${to}`;
  const name = `${base}${staf ? `_ID${staf}` : ''}.csv`;
  return new Response('\uFEFF' + lines.join('\r\n'), {
    headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="${name}"` },
  });
}
