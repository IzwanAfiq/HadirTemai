'use client';
import { useState } from 'react';
import { CalendarOff, Loader2, CircleAlert, RotateCcw } from 'lucide-react';
import { ABSENCE_TYPES, OTHER } from '@/lib/absence';

export function AbsenceForm() {
  const [open, setOpen] = useState(false);
  const [type, setType] = useState('');
  const [reason, setReason] = useState('');
  const [place, setPlace] = useState('');
  const [time, setTime] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const other = type === OTHER;
  const ready = !!type && (!other || reason.trim().length >= 3);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError('');
    const res = await fetch('/api/absence', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type, reason, place, time }) });
    const data = await res.json().catch(() => ({}));
    if (res.ok) window.location.reload();
    else { setError(data.error ?? 'Ralat. Cuba lagi.'); setBusy(false); }
  }

  if (!open) {
    return (
      <button className="btn btn-danger-soft block" onClick={() => setOpen(true)}>
        <CalendarOff size={18} /> Tidak hadir hari ini
      </button>
    );
  }
  return (
    <section className="card">
      <div className="card-head">
        <span className="icon-box absent"><CalendarOff size={20} /></span>
        <div><h2>Tidak hadir hari ini</h2><p className="muted small">Tidak perlu berada di sekolah.</p></div>
      </div>
      <form onSubmit={submit} className="stack" style={{ gap: 14 }}>
        <div className="field">
          <label className="label" htmlFor="atype">Sebab</label>
          <select id="atype" className="select" value={type} onChange={(e) => setType(e.target.value)} required autoFocus>
            <option value="" disabled>Pilih sebab…</option>
            {ABSENCE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            <option value={OTHER}>Sebab-sebab lain</option>
          </select>
        </div>
        {other && (
          <div className="field">
            <label className="label" htmlFor="reason">Nyatakan sebab</label>
            <textarea id="reason" className="textarea" value={reason} onChange={(e) => setReason(e.target.value)} maxLength={300} rows={3} required
              placeholder="cth: kursus, mesyuarat, urusan keluarga" />
          </div>
        )}
        {type && (
          <div className="form-grid two">
            <div className="field">
              <label className="label" htmlFor="aplace">Tempat <span className="muted" style={{ fontWeight: 500 }}>(pilihan)</span></label>
              <input id="aplace" className="input" value={place} onChange={(e) => setPlace(e.target.value)} maxLength={120} placeholder="cth: Klinik Kesihatan Pekan" />
            </div>
            <div className="field">
              <label className="label" htmlFor="atime">Masa <span className="muted" style={{ fontWeight: 500 }}>(pilihan)</span></label>
              <input id="atime" className="input" value={time} onChange={(e) => setTime(e.target.value)} maxLength={60} placeholder="cth: 8.00 pagi – 12.00 tgh" />
            </div>
          </div>
        )}
        <button className="btn btn-danger block" disabled={busy || !ready}>
          {busy && <Loader2 size={18} className="spin" />} Hantar laporan
        </button>
        <button type="button" className="btn btn-ghost block" onClick={() => setOpen(false)} disabled={busy}>Batal</button>
        {error && <div className="alert alert-err"><CircleAlert size={18} /> {error}</div>}
      </form>
    </section>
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
  return <button className="btn btn-outline block" onClick={cancel} disabled={busy}><RotateCcw size={17} /> Batalkan laporan (saya hadir)</button>;
}
