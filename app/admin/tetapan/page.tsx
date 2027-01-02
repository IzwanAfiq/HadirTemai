import { MapPin, Clock } from 'lucide-react';
import { requireAdmin } from '@/lib/auth';
import { getSchool } from '@/lib/db';
import AppShell from '@/components/AppShell';
import AdminTabs from '@/components/AdminTabs';
import SettingsForm from './SettingsForm';
import TelegramCard from './TelegramCard';

export const dynamic = 'force-dynamic';

export default async function SettingsPage() {
  const s = await requireAdmin();
  const school = await getSchool();
  return (
    <AppShell session={s} active="admin">
      <div className="page-head"><div><h1>Tetapan</h1><p className="muted">Lokasi sekolah, masa lewat, waktu pulang dan Telegram</p></div></div>
      <AdminTabs session={s} active="tetapan" />
      <SettingsForm school={school} />
      <TelegramCard />
      <p className="muted small" style={{ marginTop: 12 }}>
        <MapPin size={14} style={{ verticalAlign: -2 }} /> <a href={`https://www.google.com/maps?q=${school.lat},${school.lng}`} target="_blank" rel="noreferrer">Lihat lokasi sekolah di Google Maps</a>
        {' · '}<Clock size={14} style={{ verticalAlign: -2 }} /> Masa mengikut waktu Malaysia
      </p>
    </AppShell>
  );
}
