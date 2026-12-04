import { sql, getSchool } from './db';
import { malaysiaDateTime, isLate } from './rules.mjs';

export type DayRow = {
  id: string; name: string; category: string; registered: boolean;
  attId: number | null; inAt: Date | null; outAt: Date | null;
  inDistanceM: number | null; outDistanceM: number | null;
  status: 'HADIR' | 'LEWAT' | 'TIDAK HADIR';
};

export async function dayReport(day: string): Promise<DayRow[]> {
  const school = await getSchool();
  const rows = await sql<{ id: string; name: string; category: string; registered: boolean; att_id: number | null; in_at: Date | null; out_at: Date | null; in_distance_m: number | null; out_distance_m: number | null }[]>`
    SELECT s.id, s.name, s.category, s.face_descriptors IS NOT NULL AS registered,
           a.id AS att_id, a.in_at, a.out_at, a.in_distance_m, a.out_distance_m
    FROM staff s LEFT JOIN attendance a ON a.staff_id = s.id AND a.day = ${day}
    WHERE s.active ORDER BY s.id`;
  return rows.map((r) => ({
    id: r.id, name: r.name, category: r.category, registered: r.registered,
    attId: r.att_id, inAt: r.in_at, outAt: r.out_at, inDistanceM: r.in_distance_m, outDistanceM: r.out_distance_m,
    status: !r.in_at ? 'TIDAK HADIR' : isLate(malaysiaDateTime(r.in_at).time, school.lateAfter) ? 'LEWAT' : 'HADIR',
  }));
}

export const fmtTime = (d: Date | null) => (d ? malaysiaDateTime(d).time : '');
