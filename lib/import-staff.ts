import bcrypt from 'bcryptjs';
import { sql, ensureSchema } from './db';
import { parseStaffWorkbook } from './staff-parse.mjs';

/** Parses the spreadsheet and saves staff. Keeps only name, group and a hash of the last 4 IC digits. */
export async function importStaff(data: Buffer) {
  await ensureSchema();
  const staff = await parseStaffWorkbook(data);
  if (!staff.length) throw new Error('Tiada nama dijumpai. Pastikan ada lajur NAMA dan NO. KAD PENGENALAN.');
  for (const s of staff) {
    const hash = await bcrypt.hash(s.last4, 10);
    await sql`INSERT INTO staff (id, name, category, pw_hash) VALUES (${s.id}, ${s.name}, ${s.category}, ${hash})
              ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, category = EXCLUDED.category, pw_hash = EXCLUDED.pw_hash, active = TRUE`;
  }
  await sql`UPDATE staff SET active = FALSE WHERE id <> ALL(${staff.map((s) => s.id)})`;
  return staff.length;
}
