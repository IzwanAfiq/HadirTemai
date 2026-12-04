'use client';
import { useState } from 'react';

export default function SetupPage() {
  const [msg, setMsg] = useState<{ kind: string; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setMsg(null);
    const res = await fetch('/api/setup', { method: 'POST', body: new FormData(e.currentTarget) });
    const data = await res.json().catch(() => ({}));
    setMsg(res.ok ? { kind: 'ok', text: `${data.count} staf disimpan. Anda boleh log masuk sekarang.` } : { kind: 'err', text: data.error ?? 'Ralat.' });
    setBusy(false);
  }
  return (
    <>
      <div className="top"><b>HadirTemai</b></div>
      <div className="wrap">
        <div className="card">
          <h1>Persediaan kali pertama</h1>
          <p className="muted">Muat naik senarai guru &amp; kakitangan (.xlsx). Hanya nama dan 4 digit terakhir No. K/P (disulitkan) disimpan. Halaman ini berfungsi sekali sahaja.</p>
          <form onSubmit={submit}>
            <label>Kod persediaan</label><input name="token" type="password" required />
            <label>Fail Excel</label><input name="file" type="file" accept=".xlsx" required style={{ fontSize: 14 }} />
            <button className="btn" disabled={busy}>{busy ? 'Memuat naik…' : 'Muat naik'}</button>
            {msg && <div className={`msg ${msg.kind}`}>{msg.text}</div>}
            {msg?.kind === 'ok' && <a className="btn secondary" href="/login">Ke halaman log masuk</a>}
          </form>
        </div>
      </div>
    </>
  );
}
