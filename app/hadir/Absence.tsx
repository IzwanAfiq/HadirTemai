'use client';
import { useState } from 'react';

export function AbsenceForm() {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError('');
    const res = await fetch('/api/absence', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ reason }) });
    const data = await res.json().catch(() => ({}));
    if (res.ok) window.location.reload();
    else { setError(data.error ?? 'Ralat. Cuba lagi.'); setBusy(false); }
  }

  if (!open) {
    return (
      <div className="card">
        <button className="btn secondary" style={{ marginTop: 0 }} onClick={() => setOpen(true)}>Tidak hadir hari ini</button>
        <p className="muted" style={{ marginBottom: 0 }}>Tidak perlu berada di sekolah. Tulis sebab anda tidak hadir.</p>
      </div>
    );
  }
  return (
    <div className="card">
      <h2>Tidak hadir hari ini</h2>
      <form onSubmit={submit}>
        <label htmlFor="reason">Sebab (cth: cuti sakit, kursus, urusan keluarga)</label>
        <textarea id="reason" value={reason} onChange={(e) => setReason(e.target.value)} maxLength={300} rows={3} required
          style={{ width: '100%', padding: 12, fontSize: 16, border: '1px solid #cbd5e1', borderRadius: 10, fontFamily: 'inherit' }} />
        <button className="btn red" disabled={busy || reason.trim().length < 3}>{busy ? 'Menghantar…' : 'Hantar'}</button>
        <button type="button" className="btn secondary" onClick={() => setOpen(false)} disabled={busy}>Batal</button>
        {error && <div className="msg err">{error}</div>}
      </form>
    </div>
  );
}

export function CancelAbsence() {
  const [busy, setBusy] = useState(false);
  async function cancel() {
    if (!confirm('Batalkan laporan tidak hadir? Anda boleh daftar masuk selepas ini.')) return;
    setBusy(true);
    await fetch('/api/absence', { method: 'DELETE' });
    window.location.reload();
  }
  return <button className="btn secondary" onClick={cancel} disabled={busy}>Batalkan laporan (saya hadir)</button>;
}
