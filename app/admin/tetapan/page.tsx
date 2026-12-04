import { requireAdmin } from '@/lib/auth';
import { getSchool } from '@/lib/db';
import TopBar from '@/components/TopBar';
import AdminNav from '@/components/AdminNav';
import SettingsForm from './SettingsForm';

export const dynamic = 'force-dynamic';

export default async function SettingsPage() {
  const s = await requireAdmin();
  const school = await getSchool();
  return (
    <>
      <TopBar session={s} />
      <div className="wrap">
        <AdminNav />
        <div className="card">
          <h2>Tetapan</h2>
          <SettingsForm school={school} />
          <p className="muted" style={{ marginTop: 14 }}>
            <a href={`https://www.google.com/maps?q=${school.lat},${school.lng}`} target="_blank">Lihat lokasi sekolah di Google Maps</a>
          </p>
        </div>
      </div>
    </>
  );
}
