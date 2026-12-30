import { requireAdmin } from '@/lib/auth';
import { sql } from '@/lib/db';
import TopBar from '@/components/TopBar';
import AdminNav from '@/components/AdminNav';
import { EmailCell, ImportForm } from './client';

export const dynamic = 'force-dynamic';

export default async function StaffPage() {
  const s = await requireAdmin();
  const staff = await sql<{ id: string; name: string; category: string; email: string | null }[]>`
    SELECT id, name, category, email FROM staff WHERE active ORDER BY id`;
  const missing = staff.filter((r) => !r.email).length;
  return (
    <>
      <TopBar session={s} />
      <div className="wrap wide">
        <AdminNav />
        <div className="card table-scroll">
          <h2>Staf ({staff.length})</h2>
          <p className="muted">Masukkan akaun Google setiap staf (DELIMa atau Gmail). Staf log masuk dengan akaun ini; tiada kata laluan.
            {missing > 0 && <b> {missing} staf belum ada e-mel.</b>}</p>
          <table>
            <thead><tr><th>ID</th><th>Nama</th><th>Kategori</th><th style={{ minWidth: 260 }}>Akaun Google</th></tr></thead>
            <tbody>
              {staff.map((r) => (
                <tr key={r.id}>
                  <td>{r.id}</td><td>{r.name}</td><td className="muted">{r.category}</td>
                  <td><EmailCell id={r.id} email={r.email ?? ''} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="card">
          <h2>Muat naik semula senarai staf</h2>
          <p className="muted">Fail Excel dengan lajur BIL, NAMA dan NO. KAD PENGENALAN. ID diberi mengikut susunan (01, 02, …). Hanya nama dan kategori disimpan; No. K/P dan no. telefon tidak disimpan. E-mel dan rekod kehadiran dikekalkan.</p>
          <ImportForm />
        </div>
      </div>
    </>
  );
}
