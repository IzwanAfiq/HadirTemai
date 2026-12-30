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
};

export const DEFAULT_SCHOOL: School = {
  name: 'SK Temai', lat: 3.542205, lng: 103.224966, radiusM: 1000,
  lateFrom: '07:26', goHome: { '1': '13:35', '2': '13:35', '3': '13:05', '4': '13:35', '5': '11:35' },
};

export async function getSchool(): Promise<School> {
  await ensureSchema();
  const rows = await sql<{ value: Partial<School> & { lateAfter?: string } }[]>`SELECT value FROM settings WHERE key = 'school'`;
  const { lateAfter: _old, ...v } = rows[0]?.value ?? {};
  return { ...DEFAULT_SCHOOL, ...v, goHome: { ...DEFAULT_SCHOOL.goHome, ...(v.goHome ?? {}) } };
}

/** Creates the tables on first use (safe to run many times). */
export function ensureSchema() {
  if (!globalForSql.schemaReady) {
    globalForSql.schemaReady = sql.unsafe(SCHEMA_SQL).catch((e) => { globalForSql.schemaReady = undefined; throw e; });
  }
  return globalForSql.schemaReady;
}
