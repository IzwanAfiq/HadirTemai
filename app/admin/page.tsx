import { requireAdmin } from '@/lib/auth';
import { dayReport, fmtTime } from '@/lib/report';
import { malaysiaDateTime } from '@/lib/rules.mjs';
import TopBar from '@/components/TopBar';
import AdminNav from '@/components/AdminNav';

export const dynamic = 'force-dynamic';

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ tarikh?: string }> }) {
  const s = await requireAdmin();
  const { tarikh } = await searchParams;
  const day = /^\d{4}-\d{2}-\d{2}$/.test(tarikh ?? '') ? tarikh! : malaysiaDateTime().day;
  const rows = await dayReport(day);
  const count = (st: string) => rows.filter((r) => r.status === st).length;
  const m = (v: number | null) => (v == null ? '' : `${Math.round(v)} m`);

  return (
    <>
      <TopBar session={s} />
      <div className="wrap wide">
        <AdminNav />
        <div className="card">
          <form style={{ display: 'flex', gap: 10, alignItems: 'end', flexWrap: 'wrap' }}>
            <div><label htmlFor="t" style={{ marginTop: 0 }}>Tarikh</label><input id="t" type="date" name="tarikh" defaultValue={day} style={{ width: 'auto' }} /></div>
            <button className="btn small" type="submit">Lihat</button>
            <a className="btn small secondary" href={`/api/admin/export?from=${day}&to=${day}`}>Muat turun CSV</a>
          </form>
          <form action="/api/admin/export" style={{ display: 'flex', gap: 10, alignItems: 'end', flexWrap: 'wrap', marginTop: 10 }}>
            <div><label style={{ marginTop: 0 }}>Laporan dari</label><input type="date" name="from" defaultValue={day.slice(0, 8) + '01'} style={{ width: 'auto' }} /></div>
            <div><label style={{ marginTop: 0 }}>hingga</label><input type="date" name="to" defaultValue={day} style={{ width: 'auto' }} /></div>
            <button className="btn small secondary" type="submit">CSV julat tarikh</button>
          </form>
        </div>
        <div className="row" style={{ marginBottom: 14 }}>
          <div className="stat card"><span className="muted">Hadir</span><b style={{ color: '#166534' }}>{count('HADIR')}</b></div>
          <div className="stat card"><span className="muted">Lewat</span><b style={{ color: '#b45309' }}>{count('LEWAT')}</b></div>
          <div className="stat card"><span className="muted">Tidak hadir</span><b style={{ color: '#b91c1c' }}>{count('TIDAK HADIR')}</b></div>
        </div>
        <div className="card table-scroll">
          <table>
            <thead><tr><th>ID</th><th>Nama</th><th>Kategori</th><th>Masuk</th><th>Keluar</th><th>Status</th><th>Jarak</th><th>Gambar</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>{r.id}</td>
                  <td>{r.name}{!r.registered && <div className="muted" style={{ fontSize: 12 }}>Wajah belum didaftar</div>}</td>
                  <td className="muted">{r.category}</td>
                  <td>{fmtTime(r.inAt)}</td>
                  <td>{fmtTime(r.outAt)}</td>
                  <td><span className={`tag ${r.status.split(' ')[0]}`}>{r.status}</span></td>
                  <td className="muted">{m(r.inDistanceM)}{r.outDistanceM != null && ` / ${m(r.outDistanceM)}`}</td>
                  <td>
                    {r.attId && r.inAt && <a href={`/api/admin/photo?id=${r.attId}&type=in`} target="_blank">masuk</a>}
                    {r.attId && r.outAt && <> · <a href={`/api/admin/photo?id=${r.attId}&type=out`} target="_blank">keluar</a></>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!rows.length && <p className="muted">Tiada staf. Muat naik senarai di halaman Staf.</p>}
        </div>
      </div>
    </>
  );
}
