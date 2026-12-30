import { MapPin, Clock, ShieldCheck } from 'lucide-react';
import { BrandMark } from '@/components/Logo';
import GoogleLogin from './GoogleLogin';
import { getSchool } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function LoginPage() {
  let radiusM = 500;
  try { radiusM = (await getSchool()).radiusM; } catch { /* database not ready: show default */ }
  const dist = radiusM >= 1000 ? `${(radiusM / 1000).toLocaleString('ms-MY')} km` : `${radiusM} m`;
  return (
    <main className="auth">
      <div className="auth-card">
        <BrandMark size={84} />
        <h1>HadirTemai</h1>
        <p className="muted" style={{ margin: '6px 0 0' }}>Sistem Kehadiran Pintar · SK Temai</p>
        <div className="auth-feats">
          <div className="auth-feat"><span className="icon-box"><MapPin size={16} /></span>Daftar masuk dalam {dist} dari sekolah</div>
          <div className="auth-feat"><span className="icon-box"><Clock size={16} /></span>Rekod masa masuk dan keluar automatik</div>
          <div className="auth-feat"><span className="icon-box"><ShieldCheck size={16} /></span>Log masuk selamat dengan akaun Google</div>
        </div>
        <div className="divider" />
        <GoogleLogin clientId={process.env.GOOGLE_CLIENT_ID ?? ''} />
        <p className="muted tiny" style={{ marginTop: 16, marginBottom: 0 }}>Guna akaun Google yang didaftarkan oleh admin sekolah.</p>
      </div>
    </main>
  );
}
