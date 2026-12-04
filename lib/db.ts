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

export type School = { name: string; lat: number; lng: number; radiusM: number; lateAfter: string };

export async function getSchool(): Promise<School> {
  await ensureSchema();
  const rows = await sql<{ value: School }[]>`SELECT value FROM settings WHERE key = 'school'`;
  return rows[0]?.value ?? { name: 'SK Temai', lat: 3.542205, lng: 103.224966, radiusM: 1000, lateAfter: '07:30' };
}

/** Creates the tables on first use (safe to run many times). */
export function ensureSchema() {
  if (!globalForSql.schemaReady) {
    globalForSql.schemaReady = sql.unsafe(SCHEMA_SQL).catch((e) => { globalForSql.schemaReady = undefined; throw e; });
  }
  return globalForSql.schemaReady;
}
