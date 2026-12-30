import GoogleLogin from './GoogleLogin';

export const dynamic = 'force-dynamic';

export default function LoginPage() {
  return (
    <>
      <div className="top"><b>HadirTemai</b><span style={{ color: '#d1fae5', fontSize: 14 }}>SK Temai</span></div>
      <div className="wrap">
        <div className="card">
          <h1>Log masuk</h1>
          <p className="muted">Kehadiran guru &amp; kakitangan SK Temai. Log masuk dengan akaun Google yang didaftarkan oleh admin.</p>
          <GoogleLogin clientId={process.env.GOOGLE_CLIENT_ID ?? ''} />
        </div>
      </div>
    </>
  );
}
