'use client';
import { useState } from 'react';
import { Upload, Loader2, CircleCheck, CircleAlert, RotateCcw, LogIn, TriangleAlert } from 'lucide-react';
import { BrandMark } from '@/components/Logo';

type Msg = { kind: 'ok' | 'err'; text: string } | null;

export default function SetupPage() {
  const [msg, setMsg] = useState<Msg>(null);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [resetMsg, setResetMsg] = useState<Msg>(null);
  const [resetBusy, setResetBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setMsg(null);
    const res = await fetch('/api/setup', { method: 'POST', body: new FormData(e.currentTarget) });
    const data = await res.json().catch(() => ({}));
    if (res.ok) { setMsg({ kind: 'ok', text: `${data.count} staf disimpan. ${data.admin} boleh log masuk dengan Google sekarang.` }); setDone(true); }
    else setMsg({ kind: 'err', text: data.error ?? 'Ralat.' });
    setBusy(false);
  }

  async function reset(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (!confirm('Padam SEMUA staf dan rekod kehadiran? Tindakan ini tidak boleh dibatalkan.')) return;
    setResetBusy(true); setResetMsg(null);
    const res = await fetch('/api/setup/reset', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: f.get('token'), confirm: f.get('confirm') }) });
    const data = await res.json().catch(() => ({}));
    setResetBusy(false);
    if (res.ok) { setResetMsg({ kind: 'ok', text: 'Semua data dipadam. Isi borang persediaan di atas untuk mula semula.' }); setDone(false); setMsg(null); }
    else setResetMsg({ kind: 'err', text: data.error ?? 'Ralat.' });
  }

  return (
    <main className="auth" style={{ alignItems: 'start' }}>
      <div className="stack" style={{ width: '100%', maxWidth: 520 }}>
        <div className="auth-card" style={{ maxWidth: 'none', textAlign: 'left' }}>
          <div className="row" style={{ marginBottom: 16 }}>
            <BrandMark size={48} />
            <div><h1 style={{ fontSize: 22 }}>Persediaan HadirTemai</h1><p className="muted small" style={{ margin: 0 }}>Kali pertama sahaja</p></div>
          </div>
          <p className="muted small">Muat naik senarai guru &amp; kakitangan (.xlsx) dengan lajur bertajuk <b>NAMA</b>. Hanya nama dan kategori disimpan; lajur lain diabaikan.</p>
          <form onSubmit={submit} className="stack" style={{ gap: 14, marginTop: 8 }}>
            <div className="field"><label className="label" htmlFor="token">Kod persediaan</label><input id="token" className="input" name="token" type="password" required /></div>
            <div className="field"><label className="label" htmlFor="file">Fail Excel</label><input id="file" className="file" name="file" type="file" accept=".xlsx" required /></div>
            <div className="form-grid two">
              <div className="field"><label className="label" htmlFor="aid">ID admin anda</label><input id="aid" className="input" name="adminId" inputMode="numeric" maxLength={2} placeholder="cth: 16" required /></div>
              <div className="field"><label className="label" htmlFor="aem">Akaun Google admin</label><input id="aem" className="input" name="adminEmail" type="email" placeholder="nama@moe-dl.edu.my" required /></div>
            </div>
            <span className="hint">E-mel staf lain dimasukkan kemudian di Dashboard Admin → Staf.</span>
            <button className="btn btn-primary block" disabled={busy}>{busy ? <Loader2 size={18} className="spin" /> : <Upload size={18} />} Muat naik</button>
            {msg && <div className={`alert alert-${msg.kind}`}>{msg.kind === 'ok' ? <CircleCheck size={18} /> : <CircleAlert size={18} />} {msg.text}</div>}
            {done && <a className="btn btn-soft block" href="/login"><LogIn size={18} /> Ke halaman log masuk</a>}
          </form>
        </div>

        <details className="card" style={{ borderColor: '#FECACA' }}>
          <summary style={{ cursor: 'pointer', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8, color: 'var(--absent)' }}>
            <RotateCcw size={18} /> Set semula semua data
          </summary>
          <form onSubmit={reset} className="stack" style={{ gap: 14, marginTop: 14 }}>
            <div className="alert alert-warn"><TriangleAlert size={18} /> Memadam semua staf, akaun Google dan rekod kehadiran supaya persediaan boleh dibuat semula. Tetapan lokasi dan masa dikekalkan.</div>
            <div className="field"><label className="label" htmlFor="rtoken">Kod persediaan</label><input id="rtoken" className="input" name="token" type="password" required /></div>
            <div className="field"><label className="label" htmlFor="rconfirm">Taip PADAM untuk mengesahkan</label><input id="rconfirm" className="input" name="confirm" autoComplete="off" required /></div>
            <button className="btn btn-danger block" disabled={resetBusy}>{resetBusy ? <Loader2 size={18} className="spin" /> : <RotateCcw size={18} />} Padam semua data</button>
            {resetMsg && <div className={`alert alert-${resetMsg.kind}`}>{resetMsg.kind === 'ok' ? <CircleCheck size={18} /> : <CircleAlert size={18} />} {resetMsg.text}</div>}
          </form>
        </details>
      </div>
    </main>
  );
}
