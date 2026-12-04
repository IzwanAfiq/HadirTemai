import { redirect } from 'next/navigation';
import { requireSession } from '@/lib/auth';
import { sql } from '@/lib/db';
import TopBar from '@/components/TopBar';
import Enroll from './Enroll';

export default async function Page() {
  const s = await requireSession();
  const [row] = await sql<{ registered: boolean }[]>`SELECT face_descriptors IS NOT NULL AS registered FROM staff WHERE id = ${s.id}`;
  if (row?.registered) redirect('/hadir');
  return (
    <>
      <TopBar session={s} />
      <div className="wrap">
        <div className="card">
          <h1>Daftar wajah</h1>
          <p className="muted">Selamat datang, {s.name}. Sebelum mula, daftar wajah anda sekali sahaja. Kamera akan mengambil 3 gambar.</p>
        </div>
        <Enroll />
      </div>
    </>
  );
}
