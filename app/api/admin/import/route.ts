import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { sql } from '@/lib/db';
import { apiSession } from '@/lib/auth';
import { parseStaffWorkbook } from '@/lib/staff-parse.mjs';

export const runtime = 'nodejs';

// Upload the staff spreadsheet. Only name, group and the last 4 IC digits
// (as a bcrypt hash) are stored. The file itself is not kept.
export async function POST(req: Request) {
  if (!(await apiSession(true))) return NextResponse.json({ error: 'Akses admin sahaja.' }, { status: 403 });
  const form = await req.formData();
  const file = form.get('file');
  if (!(file instanceof File) || file.size > 2_000_000) return NextResponse.json({ error: 'Sila pilih fail Excel (.xlsx).' }, { status: 400 });
  let staff;
  try {
    staff = await parseStaffWorkbook(Buffer.from(await file.arrayBuffer()));
  } catch {
    return NextResponse.json({ error: 'Fail Excel tidak dapat dibaca.' }, { status: 400 });
  }
  if (!staff.length) return NextResponse.json({ error: 'Tiada nama dijumpai. Pastikan ada lajur NAMA dan NO. KAD PENGENALAN.' }, { status: 400 });
  for (const s of staff) {
    const hash = await bcrypt.hash(s.last4, 10);
    await sql`INSERT INTO staff (id, name, category, pw_hash) VALUES (${s.id}, ${s.name}, ${s.category}, ${hash})
              ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, category = EXCLUDED.category, pw_hash = EXCLUDED.pw_hash, active = TRUE`;
  }
  const ids = staff.map((s) => s.id);
  await sql`UPDATE staff SET active = FALSE WHERE id <> ALL(${ids})`;
  return NextResponse.json({ ok: true, count: staff.length });
}
