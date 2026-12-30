import postgres from 'postgres';
import { SCHEMA_SQL } from './schema';

const globalForSql = globalThis as unknown as { sql?: postgres.Sql; schemaReady?: Promise<unknown> };

export const sql =
  globalForSql.sql ??
  postgres(process.env.DATABASE_URL ?? '', {
    max: 5,
    idle_timeout: 20,
    prepare: false, // works with pooled (pgbouncer) connections
  });

if (process.env.NODE_ENV !== 'production') globalForSql.sql = sql;

export type School = {
  name: string; lat: number; lng: number; radiusM: number;
  lateFrom: string;               // HH:MM, check-in at or after this is late
  goHome: Record<string, string>; // weekday "1".."5" -> HH:MM
  groups: StaffGroup[];           // special time rules for some staff IDs
};

export type StaffGroup = { name: string; ids: string; noTimes?: boolean; lateFrom?: string; goHome?: Record<string, string> };

const allDays = (t: string) => ({ '1': t, '2': t, '3': t, '4': t, '5': t });

export const DEFAULT_SCHOOL: School = {
  name: 'SK Temai', lat: 3.542205, lng: 103.224966, radiusM: 500,
  lateFrom: '07:26', goHome: { '1': '13:35', '2': '13:35', '3': '13:05', '4': '13:35', '5': '11:35' },
  groups: [
    { name: 'Waktu pejabat', ids: '01, 18-21, 24-28', lateFrom: '07:50', goHome: allDays('17:00') },
    { name: 'Tiada waktu', ids: '22-23', noTimes: true },
  ],
};

export async function getSchool(): Promise<School> {
  await ensureSchema();
  const rows = await sql<{ value: Partial<School> & { lateAfter?: string } }[]>`SELECT value FROM settings WHERE key = 'school'`;
  const { lateAfter: _old, ...v } = rows[0]?.value ?? {};
  return { ...DEFAULT_SCHOOL, ...v, goHome: { ...DEFAULT_SCHOOL.goHome, ...(v.goHome ?? {}) }, groups: Array.isArray(v.groups) ? v.groups : DEFAULT_SCHOOL.groups };
}

/** Creates the tables on first use (safe to run many times). */
export function ensureSchema() {
  if (!globalForSql.schemaReady) {
    globalForSql.schemaReady = sql.unsafe(SCHEMA_SQL).catch((e) => { globalForSql.schemaReady = undefined; throw e; });
  }
  return globalForSql.schemaReady;
}
