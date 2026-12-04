import { requireAdmin } from '@/lib/auth';
import { sql } from '@/lib/db';
import TopBar from '@/components/TopBar';
import AdminNav from '@/components/AdminNav';
import { ImportForm, StaffActions } from './client';

export const dynamic = 'force-dynamic';

export default async function StaffPage() {
  const s = await requireAdmin();
  const staff = await sql<{ id: string; name: string; category: string; registered: boolean; locked: boolean }[]>`
    SELECT id, name, category, face_descriptors IS NOT NULL AS registered, COALESCE(locked_until > now(), false) AS locked
    FROM staff WHERE active ORDER BY id`;
  return (
    <>
      <TopBar session={s} />
      <div className="wrap wide">
        <AdminNav />
        <div className="card">
          <h2>Muat naik senarai staf</h2>
          <p className="muted">Fail Excel dengan lajur BIL, NAMA dan NO. KAD PENGENALAN. ID diberi mengikut susunan (01, 02, …). Hanya 4 digit terakhir No. K/P disimpan (disulitkan) sebagai kata laluan. No. K/P penuh dan no. telefon tidak disimpan.</p>
          <ImportForm />
        </div>
        <div className="card table-scroll">
          <h2>Staf ({staff.length})</h2>
          <table>
            <thead><tr><th>ID</th><th>Nama</th><th>Kategori</th><th>Wajah</th><th></th></tr></thead>
            <tbody>
              {staff.map((r) => (
                <tr key={r.id}>
                  <td>{r.id}</td><td>{r.name}</td><td className="muted">{r.category}</td>
                  <td>{r.registered ? <span className="tag HADIR">Berdaftar</span> : <span className="tag TIDAK">Belum</span>}</td>
                  <td><StaffActions id={r.id} registered={r.registered} locked={r.locked} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
