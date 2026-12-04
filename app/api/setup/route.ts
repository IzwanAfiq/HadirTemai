import { NextResponse } from 'next/server';
import { timingSafeEqual } from 'node:crypto';
import { sql, ensureSchema } from '@/lib/db';
import { importStaff } from '@/lib/import-staff';

export const runtime = 'nodejs';

const tokenOk = (given: string) => {
  const expected = process.env.SETUP_TOKEN ?? '';
  if (expected.length < 12) return false;
  const a = Buffer.from(given), b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
};

// One-time first setup: upload the staff list before anyone can log in.
// Only works while there are no staff and with the SETUP_TOKEN env value.
export async function POST(req: Request) {
  await ensureSchema();
  const [{ n }] = await sql<{ n: number }[]>`SELECT count(*)::int AS n FROM staff`;
  if (n > 0) return NextResponse.json({ error: 'Persediaan sudah selesai. Guna halaman Admin → Staf.' }, { status: 409 });
  const form = await req.formData();
  if (!tokenOk(String(form.get('token') ?? ''))) return NextResponse.json({ error: 'Kod persediaan salah.' }, { status: 403 });
  const file = form.get('file');
  if (!(file instanceof File) || file.size > 2_000_000) return NextResponse.json({ error: 'Sila pilih fail Excel (.xlsx).' }, { status: 400 });
  try {
    return NextResponse.json({ ok: true, count: await importStaff(Buffer.from(await file.arrayBuffer())) });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message || 'Fail Excel tidak dapat dibaca.' }, { status: 400 });
  }
}
