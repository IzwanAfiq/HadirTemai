'use client';
import { useState } from 'react';

export default function LoginPage() {
  const [id, setId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError('');
    const res = await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, password }) });
    const data = await res.json().catch(() => ({}));
    if (res.ok) window.location.href = '/';
    else { setError(data.error ?? 'Ralat. Cuba lagi.'); setBusy(false); }
  }

  return (
    <>
      <div className="top"><b>HadirTemai</b><span className="muted" style={{ color: '#d1fae5' }}>SK Temai</span></div>
      <div className="wrap">
        <div className="card">
          <h1>Log masuk</h1>
          <p className="muted">Kehadiran guru &amp; kakitangan SK Temai</p>
          <form onSubmit={submit}>
            <label htmlFor="id">ID (cth: 01)</label>
            <input id="id" inputMode="numeric" autoComplete="username" maxLength={2} value={id} onChange={(e) => setId(e.target.value.replace(/\D/g, ''))} required />
            <label htmlFor="pw">Kata laluan (4 digit terakhir No. K/P)</label>
            <input id="pw" type="password" inputMode="numeric" autoComplete="current-password" maxLength={4} value={password} onChange={(e) => setPassword(e.target.value.replace(/\D/g, ''))} required />
            <button className="btn" disabled={busy || !id || password.length !== 4}>{busy ? 'Sila tunggu…' : 'Log masuk'}</button>
            {error && <div className="msg err">{error}</div>}
          </form>
        </div>
      </div>
    </>
  );
}
