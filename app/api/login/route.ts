import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { sql, ensureSchema } from '@/lib/db';
import { COOKIE, isAdminId, signSession } from '@/lib/session';

const MAX_FAILS = 5;
const LOCK_MINUTES = 15;

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const rawId = String(body.id ?? '').trim();
  const password = String(body.password ?? '').trim();
  const id = /^\d{1,2}$/.test(rawId) ? rawId.padStart(2, '0') : rawId;
  const fail = (msg = 'ID atau kata laluan salah.', status = 401) => NextResponse.json({ error: msg }, { status });

  if (!/^\d{2}$/.test(id) || !/^\d{4}$/.test(password)) return fail();
  await ensureSchema();
  const [staff] = await sql<{ id: string; name: string; pw_hash: string; active: boolean; failed_logins: number; locked_until: Date | null }[]>`
    SELECT id, name, pw_hash, active, failed_logins, locked_until FROM staff WHERE id = ${id}`;
  if (!staff || !staff.active) return fail();
  if (staff.locked_until && staff.locked_until > new Date()) {
    return fail(`Terlalu banyak cubaan salah. Cuba lagi selepas ${LOCK_MINUTES} minit.`, 429);
  }
  if (!(await bcrypt.compare(password, staff.pw_hash))) {
    const fails = staff.failed_logins + 1;
    await sql`UPDATE staff SET failed_logins = ${fails >= MAX_FAILS ? 0 : fails},
              locked_until = ${fails >= MAX_FAILS ? new Date(Date.now() + LOCK_MINUTES * 60000) : null} WHERE id = ${id}`;
    return fail();
  }
  await sql`UPDATE staff SET failed_logins = 0, locked_until = NULL WHERE id = ${id}`;
  const token = await signSession({ id, name: staff.name, admin: isAdminId(id) });
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 30 * 24 * 3600 });
  return res;
}
