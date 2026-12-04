import { SignJWT, jwtVerify } from 'jose';

export const COOKIE = 'hadir_session';
export type Session = { id: string; name: string; admin: boolean };

const key = () => {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 16) throw new Error('SESSION_SECRET is missing or too short');
  return new TextEncoder().encode(s);
};

export async function signSession(s: Session) {
  return new SignJWT({ name: s.name, admin: s.admin })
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
    return { id: String(payload.sub), name: String(payload.name), admin: payload.admin === true };
  } catch {
    return null;
  }
}

export function isAdminId(id: string) {
  return (process.env.ADMIN_IDS ?? '').split(',').map((x) => x.trim()).filter(Boolean).includes(id);
}
