import { MapPin, Clock, ShieldCheck } from 'lucide-react';
import { BrandMark } from '@/components/Logo';
import GoogleLogin from './GoogleLogin';

export const dynamic = 'force-dynamic';

export default function LoginPage() {
  return (
    <main className="auth">
      <div className="auth-card">
        <BrandMark size={28} />
        <h1>HadirTemai</h1>
        <p className="muted" style={{ margin: '6px 0 0' }}>Sistem Kehadiran Pintar · SK Temai</p>
        <div className="auth-feats">
          <div className="auth-feat"><span className="icon-box"><MapPin size={16} /></span>Daftar masuk dalam 1 km dari sekolah</div>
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
