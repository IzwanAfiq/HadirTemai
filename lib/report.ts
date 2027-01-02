import { sql, getSchool, type School } from './db';
import { malaysiaDateTime, isLate, weekdayOf } from './rules.mjs';
import { absenceNote } from './absence';

export type Status = 'HADIR' | 'LEWAT' | 'TIDAK HADIR' | 'TIADA REKOD';
export const LEAVE_EARLY = 'Leave early';

type Att = { in_at: Date | null; out_at: Date | null; absent_reason: string | null; absent_place: string | null; absent_time: string | null; out_early_reason: string | null; in_late: boolean | null };
const EMPTY: Att = { in_at: null, out_at: null, absent_reason: null, absent_place: null, absent_time: null, out_early_reason: null, in_late: null };

/** Late/leave-early are saved when the teacher checks in/out, so later changes to the times don't rewrite history. */
export function statusOf(r: Pick<Att, 'in_at' | 'absent_reason'> & { in_late?: boolean | null }, lateFrom: string): Status {
  if (r.in_at) return (r.in_late ?? isLate(malaysiaDateTime(r.in_at).time, lateFrom)) ? 'LEWAT' : 'HADIR';
  return r.absent_reason ? 'TIDAK HADIR' : 'TIADA REKOD';
}

/** True when the teacher checked out before the going-home time (a reason is required then). */
export function leftEarly(r: Pick<Att, 'out_at' | 'out_early_reason'>, _school?: School) {
  return !!r.out_at && !!r.out_early_reason;
}

export type DayRow = {
  id: string; name: string; category: string;
  inAt: Date | null; outAt: Date | null;
  inDistanceM: number | null; outDistanceM: number | null;
  absentReason: string | null; earlyReason: string | null; leftEarly: boolean; status: Status;
};

export async function dayReport(day: string): Promise<{ rows: DayRow[]; school: School }> {
  const school = await getSchool();
  const rows = await sql<({ id: string; name: string; category: string; in_distance_m: number | null; out_distance_m: number | null } & Att)[]>`
    SELECT s.id, s.name, s.category, a.in_at, a.out_at, a.in_distance_m, a.out_distance_m, a.absent_reason, a.absent_place, a.absent_time, a.out_early_reason, a.in_late
    FROM staff s LEFT JOIN attendance a ON a.staff_id = s.id AND a.day = ${day}
    WHERE s.active ORDER BY s.id`;
  return {
    school,
    rows: rows.map((r) => ({
      id: r.id, name: r.name, category: r.category,
      inAt: r.in_at, outAt: r.out_at, inDistanceM: r.in_distance_m, outDistanceM: r.out_distance_m,
      absentReason: absenceNote(r), earlyReason: r.out_early_reason, leftEarly: leftEarly(r, school),
      status: statusOf(r, school.lateFrom),
    })),
  };
}

export type MonthCell = { status: Status; leftEarly: boolean; inAt: Date | null; outAt: Date | null; note: string | null } | null;
export type MonthRow = {
  id: string; name: string; category: string; cells: MonthCell[];
  totals: { hadir: number; lewat: number; tidakHadir: number; tiadaRekod: number; leaveEarly: number };
};

/** Attendance for a month (YYYY-MM). Cells are null on weekends and future days. */
export async function monthReport(month: string): Promise<{ days: { day: string; weekday: number }[]; rows: MonthRow[]; school: School }> {
  const school = await getSchool();
  const [y, m] = month.split('-').map(Number);
  const count = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const today = malaysiaDateTime().day;
  const days = Array.from({ length: count }, (_, i) => {
    const day = `${month}-${String(i + 1).padStart(2, '0')}`;
    return { day, weekday: weekdayOf(day) };
  });
  const staff = await sql<{ id: string; name: string; category: string }[]>`SELECT id, name, category FROM staff WHERE active ORDER BY id`;
  const att = await sql<({ staff_id: string; day: string } & Att)[]>`
    SELECT staff_id, to_char(day, 'YYYY-MM-DD') AS day, in_at, out_at, absent_reason, absent_place, absent_time, out_early_reason, in_late
    FROM attendance WHERE day >= ${days[0].day}::date AND day <= ${days[count - 1].day}::date`;
  const byKey = new Map(att.map((a) => [`${a.staff_id}|${a.day}`, a]));
  const rows = staff.map((s) => {
    const totals = { hadir: 0, lewat: 0, tidakHadir: 0, tiadaRekod: 0, leaveEarly: 0 };
    const cells = days.map(({ day, weekday }) => {
      const a = byKey.get(`${s.id}|${day}`);
      if (!a && (weekday > 5 || day > today)) return null; // weekend or not yet
      const r = a ?? EMPTY;
      const status = statusOf(r, school.lateFrom);
      const early = leftEarly(r, school);
      if (status === 'HADIR') totals.hadir++;
      else if (status === 'LEWAT') totals.lewat++;
      else if (status === 'TIDAK HADIR') totals.tidakHadir++;
      else totals.tiadaRekod++;
      if (early) totals.leaveEarly++;
      return { status, leftEarly: early, inAt: r.in_at, outAt: r.out_at, note: absenceNote(r) ?? r.out_early_reason };
    });
    return { ...s, cells, totals };
  });
  return { days, rows, school };
}

export const fmtTime = (d: Date | null) => (d ? malaysiaDateTime(d).time : '');

/** Shared cell code for calendars: H hadir, L lewat, TH tidak hadir, X tiada rekod, W weekend/future. */
export function cellCode(c: MonthCell): 'H' | 'L' | 'TH' | 'X' | 'W' {
  if (!c) return 'W';
  return c.status === 'HADIR' ? 'H' : c.status === 'LEWAT' ? 'L' : c.status === 'TIDAK HADIR' ? 'TH' : 'X';
}

/** One staff member's days between two dates (inclusive), same rules as the month report. */
export async function staffDays(staffId: string, from: string, to: string, school: School) {
  const today = malaysiaDateTime().day;
  const att = await sql<({ day: string } & Att)[]>`
    SELECT to_char(day, 'YYYY-MM-DD') AS day, in_at, out_at, absent_reason, absent_place, absent_time, out_early_reason, in_late
    FROM attendance WHERE staff_id = ${staffId} AND day >= ${from}::date AND day <= ${to}::date`;
  const byDay = new Map(att.map((a) => [a.day, a]));
  const out: { day: string; weekday: number; cell: MonthCell }[] = [];
  for (let d = new Date(`${from}T00:00:00Z`); d <= new Date(`${to}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + 1)) {
    const day = d.toISOString().slice(0, 10);
    const weekday = weekdayOf(day);
    const a = byDay.get(day);
    let cell: MonthCell = null;
    if (a || (weekday <= 5 && day <= today)) {
      const r = a ?? EMPTY;
      // Today without a record yet is not "tiada rekod" for the teacher's own view.
      cell = !a && day === today ? null : { status: statusOf(r, school.lateFrom), leftEarly: leftEarly(r, school), inAt: r.in_at, outAt: r.out_at, note: absenceNote(r) ?? r.out_early_reason };
    }
    out.push({ day, weekday, cell });
  }
  return out;
}

/** Monday and Friday (YYYY-MM-DD) of the week containing a date. */
export function weekRange(day: string) {
  const d = new Date(`${day}T00:00:00Z`);
  const wd = weekdayOf(day);
  d.setUTCDate(d.getUTCDate() - (wd - 1));
  const mon = d.toISOString().slice(0, 10);
  d.setUTCDate(d.getUTCDate() + 4);
  return { mon, fri: d.toISOString().slice(0, 10) };
}

export type IndividualRow = {
  day: string; weekday: number; status: Status | null; leftEarly: boolean;
  inAt: Date | null; outAt: Date | null; inDistanceM: number | null; outDistanceM: number | null; note: string | null;
};

/** One staff member's month (YYYY-MM): every weekday up to today, plus any weekend day with a record. */
export async function individualReport(staffId: string, month: string) {
  const school = await getSchool();
  const [staff] = await sql<{ id: string; name: string; category: string }[]>`SELECT id, name, category FROM staff WHERE id = ${staffId}`;
  if (!staff) return null;
  const [y, m] = month.split('-').map(Number);
  const count = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const from = `${month}-01`, to = `${month}-${String(count).padStart(2, '0')}`;
  const today = malaysiaDateTime().day;
  const att = await sql<({ day: string; in_distance_m: number | null; out_distance_m: number | null } & Att)[]>`
    SELECT to_char(day, 'YYYY-MM-DD') AS day, in_at, out_at, in_distance_m, out_distance_m,
           absent_reason, absent_place, absent_time, out_early_reason, in_late
    FROM attendance WHERE staff_id = ${staffId} AND day >= ${from}::date AND day <= ${to}::date`;
  const byDay = new Map(att.map((a) => [a.day, a]));
  const rows: IndividualRow[] = [];
  const totals = { hari: 0, hadir: 0, lewat: 0, tidakHadir: 0, tiadaRekod: 0, leaveEarly: 0 };
  for (let i = 1; i <= count; i++) {
    const day = `${month}-${String(i).padStart(2, '0')}`;
    const weekday = weekdayOf(day);
    const a = byDay.get(day);
    if (!a && (weekday > 5 || day > today)) continue;
    const r = a ?? { ...EMPTY, in_distance_m: null, out_distance_m: null };
    const status = !a && day === today ? null : statusOf(r, school.lateFrom); // today, nothing yet
    const early = leftEarly(r);
    if (status) {
      totals.hari++;
      if (status === 'HADIR') totals.hadir++; else if (status === 'LEWAT') totals.lewat++;
      else if (status === 'TIDAK HADIR') totals.tidakHadir++; else totals.tiadaRekod++;
    }
    if (early) totals.leaveEarly++;
    rows.push({ day, weekday, status, leftEarly: early, inAt: r.in_at, outAt: r.out_at, inDistanceM: r.in_distance_m, outDistanceM: r.out_distance_m, note: absenceNote(r) ?? r.out_early_reason });
  }
  const present = totals.hadir + totals.lewat;
  return { staff, school, rows, totals, percent: totals.hari ? Math.round((present / totals.hari) * 100) : null };
}
