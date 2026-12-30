import { randomUUID } from 'node:crypto';
import type { NextResponse } from 'next/server';

export const DEVICE_COOKIE = 'hadir_device';
const FIVE_YEARS = 5 * 365 * 24 * 3600;
const valid = (v?: string | null) => !!v && /^[0-9a-f-]{36}$/.test(v);

/** Returns this phone's ID from its cookie, or a new one (and whether it is new). */
export function deviceId(cookieValue?: string): { id: string; isNew: boolean } {
  return valid(cookieValue) ? { id: cookieValue!, isNew: false } : { id: randomUUID(), isNew: true };
}

export function setDeviceCookie(res: NextResponse, id: string) {
  res.cookies.set(DEVICE_COOKIE, id, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: FIVE_YEARS });
}
