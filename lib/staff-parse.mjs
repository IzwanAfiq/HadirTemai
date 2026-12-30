// Reads the "Senarai Guru" spreadsheet and returns staff records.
// Only a NAMA column is needed. Group titles (e.g. "PEGAWAI PERKHIDMATAN
// PENDIDIKAN", "ANGGOTA KUMPULAN PELAKSANA") are used as the staff category.
// Any other columns, such as IC or phone numbers, are ignored and never stored.
import ExcelJS from 'exceljs';

const cellText = (v) => {
  if (v == null) return '';
  if (typeof v === 'object') {
    if ('richText' in v) return v.richText.map((t) => t.text).join('');
    if ('text' in v) return String(v.text);
    if ('result' in v) return String(v.result ?? '');
  }
  return String(v);
};

/** @param {Buffer|ArrayBuffer} data @returns {Promise<{id:string,name:string,category:string}[]>} */
export async function parseStaffWorkbook(data) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(data);
  const ws = wb.worksheets[0];
  if (!ws) throw new Error('Fail Excel tiada helaian (sheet).');

  const staff = [];
  let category = '';
  let nameCol = null; // column of the NAMA header
  const knownGroup = (t) =>
    /PEGAWAI PERKHIDMATAN PENDIDIKAN|^PPP$|^GURU$/.test(t) ? 'PPP'
    : /KUMPULAN PELAKSANA|^AKP$/.test(t) ? 'AKP'
    : /SWASTA|KAFA/.test(t) ? 'SWASTA & KAFA'
    : null;

  ws.eachRow({ includeEmpty: false }, (row) => {
    const texts = [];
    row.eachCell({ includeEmpty: false }, (cell, col) => {
      const t = cellText(cell.value).trim().replace(/\s+/g, ' ');
      if (t) texts.push({ col, t });
    });
    if (!texts.length) return;

    // Header row: a cell "NAMA", "NAMA GURU", "Nama Penuh", ...
    const header = texts.find((x) => /^NAMA(\s|$)/i.test(x.t));
    if (header) { nameCol = header.col; return; }

    // Group title: a single text on its own row.
    if (texts.length === 1) {
      const { col, t } = texts[0];
      const group = knownGroup(t.toUpperCase());
      if (group) { category = group; return; }
      if (col !== nameCol) {
        if (nameCol && !/^\d+\.?$/.test(t)) category = t; // another group title under the list
        return;
      }
    }

    if (!nameCol) return; // rows above the first NAMA header (school name, address, ...)
    const name = cellText(row.getCell(nameCol).value).trim().replace(/\s+/g, ' ');
    if (name.length < 3 || !/[A-Za-z]/.test(name)) return;
    staff.push({ name, category: category || 'LAIN-LAIN' });
  });

  // IDs run straight through the whole list: 01, 02, ... in sheet order.
  return staff.map((s, i) => ({ id: String(i + 1).padStart(2, '0'), ...s }));
}
