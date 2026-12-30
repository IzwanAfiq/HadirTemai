import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { sql, ensureSchema } from '@/lib/db';
import { verifyGoogleIdToken } from '@/lib/google';
import { COOKIE, isAdminId, signSession } from '@/lib/session';
import { DEVICE_COOKIE, deviceId, setDeviceCookie } from '@/lib/device';

// Receives the ID token from the "Sign in with Google" button.
export async function POST(req: Request) {
  const { credential } = await req.json().catch(() => ({}));
  if (typeof credential !== 'string' || credential.length > 5000) {
    return NextResponse.json({ error: 'Log masuk Google gagal. Cuba lagi.' }, { status: 400 });
  }
  let email: string;
  try {
    email = await verifyGoogleIdToken(credential);
  } catch {
    return NextResponse.json({ error: 'Log masuk Google gagal. Cuba lagi.' }, { status: 401 });
  }
  await ensureSchema();
  const [staff] = await sql<{ id: string; name: string }[]>`SELECT id, name FROM staff WHERE email = ${email} AND active`;
  if (!staff) {
    return NextResponse.json({ error: `Akaun ${email} belum didaftarkan. Minta admin tambah e-mel ini di halaman Staf.` }, { status: 403 });
  }
  const token = await signSession({ id: staff.id, name: staff.name, admin: isAdminId(staff.id) });
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 30 * 24 * 3600 });
  const dev = deviceId((await cookies()).get(DEVICE_COOKIE)?.value);
  if (dev.isNew) setDeviceCookie(res, dev.id);
  return res;
}
