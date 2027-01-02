import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { COOKIE, readSession, canViewReports, type Session } from './session';

export async function getSession() {
  return readSession((await cookies()).get(COOKIE)?.value);
}

export async function requireSession(): Promise<Session> {
  const s = await getSession();
  if (!s) redirect('/login');
  return s;
}

/** Admin only: settings, staff list, Telegram. */
export async function requireAdmin(): Promise<Session> {
  const s = await requireSession();
  if (!s.admin) redirect(canViewReports(s) ? '/admin' : '/hadir');
  return s;
}

/** Admin or moderator: attendance reports. */
export async function requireReports(): Promise<Session> {
  const s = await requireSession();
  if (!canViewReports(s)) redirect('/hadir');
  return s;
}

/** For API routes. level 'admin' = admin only, 'reports' = admin or moderator. */
export async function apiSession(level: boolean | 'admin' | 'reports' = false) {
  const s = await getSession();
  if (!s) return null;
  if (level === true || level === 'admin') return s.admin ? s : null;
  if (level === 'reports') return canViewReports(s) ? s : null;
  return s;
}
