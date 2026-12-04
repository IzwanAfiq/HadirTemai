// Reads the "Senarai Guru" spreadsheet and returns staff records.
// Only the name, group and last 4 IC digits are kept; full IC numbers and
// phone numbers are never returned or stored.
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

/** @param {Buffer|ArrayBuffer} data @returns {Promise<{id:string,name:string,category:string,last4:string}[]>} */
export async function parseStaffWorkbook(data) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(data);
  const ws = wb.worksheets[0];
  if (!ws) throw new Error('Fail Excel tiada helaian (sheet).');

  const staff = [];
  let category = '';
  let cols = null; // { bil, name, ic }
  ws.eachRow({ includeEmpty: false }, (row) => {
    const texts = [];
    row.eachCell({ includeEmpty: false }, (cell, col) => {
      const t = cellText(cell.value).trim();
      if (t) texts.push({ col, t });
    });
    if (!texts.length) return;
    const upper = texts.map((x) => x.t.toUpperCase());

    const icHeader = texts.find((x) => /KAD PENGENALAN|NO\.?\s*K\/?P|^IC$/i.test(x.t));
    const nameHeader = texts.find((x) => /^NAMA$/i.test(x.t));
    if (icHeader && nameHeader) {
      const bil = texts.find((x) => /^BIL\.?$/i.test(x.t));
      cols = { bil: bil?.col, name: nameHeader.col, ic: icHeader.col };
      return;
    }
    if (texts.length === 1 && !/^\d+$/.test(texts[0].t)) {
      const t = upper[0];
      if (/PEGAWAI PERKHIDMATAN PENDIDIKAN/.test(t)) category = 'PPP';
      else if (/KUMPULAN PELAKSANA/.test(t)) category = 'AKP';
      else if (/SWASTA|KAFA/.test(t)) category = 'SWASTA & KAFA';
      else if (cols) category = texts[0].t;
      cols = null;
      return;
    }
    if (!cols) return;
    const name = cellText(row.getCell(cols.name).value).trim().replace(/\s+/g, ' ');
    const icDigits = cellText(row.getCell(cols.ic).value).replace(/\D/g, '');
    if (!name || icDigits.length < 4) return;
    staff.push({ name, category: category || 'LAIN-LAIN', last4: icDigits.slice(-4) });
  });

  // IDs run straight through the whole list: 01, 02, ... in sheet order.
  return staff.map((s, i) => ({ id: String(i + 1).padStart(2, '0'), ...s }));
}
