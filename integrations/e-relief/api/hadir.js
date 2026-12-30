// Proxy to HadirTemai: names of teachers who reported "Tidak hadir" on a date.
// The shared key stays on the server (RELIEF_API_KEY); only names are returned.
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') { res.setHeader('Allow', 'GET'); return res.status(405).json({ error: 'Kaedah tidak dibenarkan.' }); }
  const key = process.env.RELIEF_API_KEY;
  const base = (process.env.HADIRTEMAI_URL || 'https://hadirtemai.vercel.app').replace(/\/+$/, '');
  if (!key) return res.status(503).json({ error: 'Sambungan HadirTemai belum disediakan.' });
  const date = String((req.query && req.query.date) || '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return res.status(400).json({ error: 'Tarikh tidak sah.' });
  try {
    const r = await fetch(`${base}/api/relief/absent?date=${date}`, { headers: { 'x-relief-key': key }, signal: AbortSignal.timeout(8000) });
    if (!r.ok) return res.status(502).json({ error: 'HadirTemai menjawab ' + r.status });
    const d = await r.json();
    return res.status(200).json({ date: d.date, absent: (d.absent || []).map((a) => ({ name: String(a.name) })) });
  } catch (e) {
    return res.status(502).json({ error: 'HadirTemai tidak dapat dihubungi.' });
  }
}
