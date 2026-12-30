import { sql, getSchool } from './db';
import { malaysiaDateTime, isLate } from './rules.mjs';

export type Status = 'HADIR' | 'LEWAT' | 'TIDAK HADIR' | 'TIADA REKOD';

export function statusOf(r: { in_at: Date | null; absent_reason: string | null }, lateAfter: string): Status {
  if (r.in_at) return isLate(malaysiaDateTime(r.in_at).time, lateAfter) ? 'LEWAT' : 'HADIR';
  return r.absent_reason ? 'TIDAK HADIR' : 'TIADA REKOD';
}

export type DayRow = {
  id: string; name: string; category: string;
  attId: number | null; inAt: Date | null; outAt: Date | null;
  inDistanceM: number | null; outDistanceM: number | null;
  absentReason: string | null; status: Status;
};

export async function dayReport(day: string): Promise<DayRow[]> {
  const school = await getSchool();
  const rows = await sql<{ id: string; name: string; category: string; att_id: number | null; in_at: Date | null; out_at: Date | null; in_distance_m: number | null; out_distance_m: number | null; absent_reason: string | null }[]>`
    SELECT s.id, s.name, s.category, a.id AS att_id, a.in_at, a.out_at, a.in_distance_m, a.out_distance_m, a.absent_reason
    FROM staff s LEFT JOIN attendance a ON a.staff_id = s.id AND a.day = ${day}
    WHERE s.active ORDER BY s.id`;
  return rows.map((r) => ({
    id: r.id, name: r.name, category: r.category,
    attId: r.att_id, inAt: r.in_at, outAt: r.out_at, inDistanceM: r.in_distance_m, outDistanceM: r.out_distance_m,
    absentReason: r.absent_reason, status: statusOf(r, school.lateAfter),
  }));
}

export const fmtTime = (d: Date | null) => (d ? malaysiaDateTime(d).time : '');
