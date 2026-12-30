import { NextResponse } from 'next/server';
import { sql, ensureSchema } from '@/lib/db';
import { tokenOk } from '@/lib/setup-token';
import { COOKIE } from '@/lib/session';

export const runtime = 'nodejs';

// Deletes all staff and attendance so /setup can be done again.
// School settings (location, times) are kept. Needs the SETUP_TOKEN.
export async function POST(req: Request) {
  const { token, confirm } = await req.json().catch(() => ({}));
  if (!tokenOk(String(token ?? ''))) return NextResponse.json({ error: 'Kod persediaan salah.' }, { status: 403 });
  if (confirm !== 'PADAM') return NextResponse.json({ error: 'Taip PADAM untuk mengesahkan.' }, { status: 400 });
  await ensureSchema();
  await sql`TRUNCATE attendance, staff RESTART IDENTITY`;
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(COOKIE);
  return res;
}
