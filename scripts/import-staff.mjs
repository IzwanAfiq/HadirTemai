// Usage: DATABASE_URL=... node scripts/import-staff.mjs path/to/Senarai_Guru.xlsx
// Adds or updates staff. Existing face registrations and attendance are kept.
import { readFileSync } from 'node:fs';
import postgres from 'postgres';
import bcrypt from 'bcryptjs';
import { parseStaffWorkbook } from '../lib/staff-parse.mjs';

const file = process.argv[2];
if (!file) { console.error('Usage: node scripts/import-staff.mjs <file.xlsx>'); process.exit(1); }
if (!process.env.DATABASE_URL) { console.error('DATABASE_URL is not set'); process.exit(1); }
const staff = await parseStaffWorkbook(readFileSync(file));
const sql = postgres(process.env.DATABASE_URL, { max: 1 });
for (const s of staff) {
  const hash = await bcrypt.hash(s.last4, 10);
  await sql`INSERT INTO staff (id, name, category, pw_hash) VALUES (${s.id}, ${s.name}, ${s.category}, ${hash})
            ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, category = EXCLUDED.category, pw_hash = EXCLUDED.pw_hash, active = TRUE`;
}
console.log(`Imported ${staff.length} staff:`);
for (const s of staff) console.log(`  ${s.id}  ${s.category.padEnd(14)} ${s.name}`);
await sql.end();
