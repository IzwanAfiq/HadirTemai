import { sql, ensureSchema } from './db';
import { parseStaffWorkbook } from './staff-parse.mjs';

/** Parses the spreadsheet and saves staff names and groups. Emails and attendance are kept. */
export async function importStaff(data: Buffer) {
  await ensureSchema();
  const staff = await parseStaffWorkbook(data);
  if (!staff.length) throw new Error('Tiada nama dijumpai. Pastikan ada lajur NAMA dan NO. KAD PENGENALAN.');
  for (const s of staff) {
    await sql`INSERT INTO staff (id, name, category) VALUES (${s.id}, ${s.name}, ${s.category})
              ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, category = EXCLUDED.category, active = TRUE`;
  }
  await sql`UPDATE staff SET active = FALSE WHERE id <> ALL(${staff.map((s) => s.id)})`;
  return staff.length;
}
