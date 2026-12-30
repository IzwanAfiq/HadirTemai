import { NextResponse } from 'next/server';
import { sql, ensureSchema } from '@/lib/db';

export const dynamic = 'force-dynamic';

// Public status check: is the database reachable, and what is configured. No personal data.
export async function GET() {
  const config = { googleSignIn: !!process.env.GOOGLE_CLIENT_ID, sessionSecret: (process.env.SESSION_SECRET ?? '').length >= 16, setupToken: !!process.env.SETUP_TOKEN };
  try {
    await ensureSchema();
    const [{ n }] = await sql<{ n: number }[]>`SELECT count(*)::int AS n FROM staff WHERE active`;
    return NextResponse.json({ database: 'ok', staffLoaded: n > 0, ...config });
  } catch {
    return NextResponse.json({ database: 'error', ...config }, { status: 503 });
  }
}
