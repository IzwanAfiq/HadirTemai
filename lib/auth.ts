import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { COOKIE, readSession, type Session } from './session';

export async function getSession() {
  return readSession((await cookies()).get(COOKIE)?.value);
}

export async function requireSession(): Promise<Session> {
  const s = await getSession();
  if (!s) redirect('/login');
  return s;
}

export async function requireAdmin(): Promise<Session> {
  const s = await requireSession();
  if (!s.admin) redirect('/hadir');
  return s;
}

/** For API routes: returns the session or null. */
export async function apiSession(admin = false) {
  const s = await getSession();
  if (!s || (admin && !s.admin)) return null;
  return s;
}
