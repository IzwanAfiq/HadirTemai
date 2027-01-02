import { SignJWT, jwtVerify } from 'jose';

export const COOKIE = 'hadir_session';
/** admin: full access. mod (moderator): can view and download reports, cannot change anything. */
export type Session = { id: string; name: string; admin: boolean; mod: boolean };

const key = () => {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 16) throw new Error('SESSION_SECRET is missing or too short');
  return new TextEncoder().encode(s);
};

const idList = (v?: string) => (v ?? '').split(',').map((x) => x.trim()).filter(Boolean);
export const isAdminId = (id: string) => idList(process.env.ADMIN_IDS).includes(id);
export const isModeratorId = (id: string) => idList(process.env.MODERATOR_IDS).includes(id);
/** Can open the attendance reports (Harian, Bulanan, Individu) and download them. */
export const canViewReports = (s: Session | null) => !!s && (s.admin || s.mod);

export async function signSession(s: { id: string; name: string }) {
  return new SignJWT({ name: s.name })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(s.id)
    .setIssuedAt()
    .setExpirationTime('30d')
    .sign(key());
}

export async function readSession(token?: string): Promise<Session | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key());
    const id = String(payload.sub);
    // Roles come from ADMIN_IDS / MODERATOR_IDS on every request, so a change applies immediately.
    const admin = isAdminId(id);
    return { id, name: String(payload.name), admin, mod: !admin && isModeratorId(id) };
  } catch {
    return null;
  }
}
