import { test } from 'node:test';
import assert from 'node:assert/strict';
import ExcelJS from 'exceljs';
import { parseStaffWorkbook } from '../lib/staff-parse.mjs';

async function book(rows) {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Sheet1');
  rows.forEach((r, i) => r.forEach((v, j) => { if (v != null) ws.getCell(i + 1, j + 1).value = v; }));
  return Buffer.from(await wb.xlsx.writeBuffer());
}

test('names only, one NAMA column', async () => {
  const s = await parseStaffWorkbook(await book([['NAMA'], ['ALI BIN ABU'], ['SITI BINTI AHMAD'], [], ['  Lim  Ah Kow ']]));
  assert.deepEqual(s, [
    { id: '01', name: 'ALI BIN ABU', category: 'LAIN-LAIN' },
    { id: '02', name: 'SITI BINTI AHMAD', category: 'LAIN-LAIN' },
    { id: '03', name: 'Lim Ah Kow', category: 'LAIN-LAIN' },
  ]);
});

test('groups with BIL and NAMA, numbering restarts per group, IDs run straight', async () => {
  const s = await parseStaffWorkbook(await book([
    [null, null, 'SENARAI NAMA GURU DAN KAKITANGAN'],
    [null, null, 'SEKOLAH KEBANGSAAN TEMAI'],
    [null, null, 'PEGAWAI PERKHIDMATAN PENDIDIKAN'],
    [null, null, 'BIL', 'NAMA'],
    [null, null, 1, 'GURU SATU'],
    [null, null, 2, 'GURU DUA'],
    [null, null, 'ANGGOTA KUMPULAN PELAKSANA'],
    [null, null, 'BIL', 'NAMA'],
    [null, null, 1, 'AKP SATU'],
    [null, null, 'ANGGOTA SWASTA & GURU KAFA'],
    [null, null, 'BIL', 'NAMA'],
    [null, null, 1, 'KAFA SATU'],
  ]));
  assert.deepEqual(s.map((x) => `${x.id} ${x.category} ${x.name}`), [
    '01 PPP GURU SATU', '02 PPP GURU DUA', '03 AKP AKP SATU', '04 SWASTA & KAFA KAFA SATU',
  ]);
});

test('IC and phone columns are ignored and never returned', async () => {
  const s = await parseStaffWorkbook(await book([
    ['BIL', 'NAMA GURU', 'NO. KAD PENGENALAN', 'NO. TELEFON'],
    [1, 'ALI BIN ABU', '800101-01-1234', '012-3456789'],
    [2, 'SITI BINTI AHMAD', null, null],
  ]));
  assert.deepEqual(s, [
    { id: '01', name: 'ALI BIN ABU', category: 'LAIN-LAIN' },
    { id: '02', name: 'SITI BINTI AHMAD', category: 'LAIN-LAIN' },
  ]);
  assert.ok(!JSON.stringify(s).includes('1234'));
});

test('no NAMA header gives no staff', async () => {
  assert.deepEqual(await parseStaffWorkbook(await book([['ALI'], ['SITI']])), []);
});
