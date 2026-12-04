import { NextResponse } from 'next/server';
import { apiSession } from '@/lib/auth';
import { importStaff } from '@/lib/import-staff';

export const runtime = 'nodejs';

// Upload the staff spreadsheet. The file itself is not kept.
export async function POST(req: Request) {
  if (!(await apiSession(true))) return NextResponse.json({ error: 'Akses admin sahaja.' }, { status: 403 });
  const file = (await req.formData()).get('file');
  if (!(file instanceof File) || file.size > 2_000_000) return NextResponse.json({ error: 'Sila pilih fail Excel (.xlsx).' }, { status: 400 });
  try {
    return NextResponse.json({ ok: true, count: await importStaff(Buffer.from(await file.arrayBuffer())) });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message || 'Fail Excel tidak dapat dibaca.' }, { status: 400 });
  }
}
