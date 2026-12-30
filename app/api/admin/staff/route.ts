import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { apiSession } from '@/lib/auth';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  if (!(await apiSession(true))) return NextResponse.json({ error: 'Akses admin sahaja.' }, { status: 403 });
  const { id, action, email } = await req.json().catch(() => ({}));
  if (typeof id !== 'string') return NextResponse.json({ error: 'ID tidak sah.' }, { status: 400 });
  if (action === 'set-email') {
    const value = String(email ?? '').trim().toLowerCase();
    if (value && (!EMAIL.test(value) || value.length > 200)) return NextResponse.json({ error: 'E-mel tidak sah.' }, { status: 400 });
    if (value) {
      const [other] = await sql<{ id: string }[]>`SELECT id FROM staff WHERE email = ${value} AND id <> ${id}`;
      if (other) return NextResponse.json({ error: `E-mel ini sudah digunakan oleh ID ${other.id}.` }, { status: 409 });
    }
    await sql`UPDATE staff SET email = ${value || null} WHERE id = ${id}`;
  } else {
    return NextResponse.json({ error: 'Tindakan tidak sah.' }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}
