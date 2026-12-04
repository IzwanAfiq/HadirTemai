import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { apiSession } from '@/lib/auth';

export async function POST(req: Request) {
  if (!(await apiSession(true))) return NextResponse.json({ error: 'Akses admin sahaja.' }, { status: 403 });
  const { id, action } = await req.json().catch(() => ({}));
  if (typeof id !== 'string') return NextResponse.json({ error: 'ID tidak sah.' }, { status: 400 });
  if (action === 'reset-face') await sql`UPDATE staff SET face_descriptors = NULL WHERE id = ${id}`;
  else if (action === 'unlock') await sql`UPDATE staff SET failed_logins = 0, locked_until = NULL WHERE id = ${id}`;
  else return NextResponse.json({ error: 'Tindakan tidak sah.' }, { status: 400 });
  return NextResponse.json({ ok: true });
}
