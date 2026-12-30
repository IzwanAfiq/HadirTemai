'use client';
import { useState } from 'react';
import { LogIn, LogOut, MapPin, Loader2, CircleCheck, CircleAlert, Navigation } from 'lucide-react';
import { getLocation, type Fix } from '@/components/location';

type Msg = { kind: 'ok' | 'err' | 'warn'; text: string } | null;

export default function CheckIn({ type, radiusM, goHome }: { type: 'in' | 'out'; radiusM: number; goHome: string | null }) {
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState<'' | 'gps' | 'send'>('');
  const [msg, setMsg] = useState<Msg>(null);
  const [needReason, setNeedReason] = useState(false);
  const [reason, setReason] = useState('');
  const [fix, setFix] = useState<Fix | null>(null);
  const isIn = type === 'in';
  const label = isIn ? 'Daftar masuk' : 'Daftar keluar';
  const Icon = isIn ? LogIn : LogOut;

  async function send(useFix?: Fix) {
    setBusy(true); setMsg(null);
    try {
      let f = useFix;
      if (!f) { setStep('gps'); f = await getLocation(); setFix(f); }
      setStep('send');
      const res = await fetch('/api/attendance', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, ...f, earlyReason: needReason ? reason : undefined }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 422 && data.code === 'EARLY_REASON') {
        setNeedReason(true);
        setMsg({ kind: 'warn', text: data.error });
        setBusy(false);
        return;
      }
      if (!res.ok) throw new Error(data.error ?? 'Ralat. Cuba lagi.');
      setMsg({ kind: 'ok', text: `${label} berjaya · ${data.distanceM} m dari sekolah` });
      setTimeout(() => window.location.reload(), 1200);
    } catch (e) {
      setMsg({ kind: 'err', text: (e as Error).message });
      setBusy(false);
    } finally {
      setStep('');
    }
  }

  return (
    <section className="card">
      <div className="card-head">
        <span className="icon-box"><Icon size={20} /></span>
        <div>
          <h2>{label}</h2>
          <p className="muted small">{isIn ? `Pastikan anda berada dalam ${(radiusM / 1000).toFixed(1)} km dari sekolah.` : goHome ? `Waktu pulang hari ini: ${goHome}` : 'Tekan apabila anda pulang.'}</p>
        </div>
      </div>

      {needReason ? (
        <div className="stack" style={{ gap: 12 }}>
          <div className="field">
            <label className="label" htmlFor="early">Sebab keluar awal</label>
            <textarea id="early" className="textarea" rows={3} maxLength={300} value={reason} onChange={(e) => setReason(e.target.value)}
              placeholder="cth: kursus, mesyuarat di PPD, temujanji klinik" autoFocus />
          </div>
          <button className="btn btn-primary block btn-xl" onClick={() => send(fix ?? undefined)} disabled={busy || reason.trim().length < 3}>
            {busy ? <Loader2 size={20} className="spin" /> : <LogOut size={20} />} Hantar &amp; daftar keluar
          </button>
          <button className="btn btn-ghost block" onClick={() => { setNeedReason(false); setReason(''); setMsg(null); }} disabled={busy}>Batal</button>
        </div>
      ) : (
        <button className={`btn btn-primary checkin-btn${busy ? '' : ' pulse'}`} onClick={() => send()} disabled={busy}>
          {busy ? <Loader2 size={22} className="spin" /> : <Icon size={22} />}
          {busy ? (step === 'gps' ? 'Mendapatkan lokasi…' : 'Menghantar…') : label}
        </button>
      )}

      {busy && (
        <div className="steps">
          <div className={`step${step === 'gps' ? ' on' : ''}`}><Navigation size={14} /> Mendapatkan lokasi GPS</div>
          <div className={`step${step === 'send' ? ' on' : ''}`}><MapPin size={14} /> Menyemak jarak dari sekolah</div>
        </div>
      )}
      {msg && (
        <div className={`alert alert-${msg.kind}`} style={{ marginTop: 12 }}>
          {msg.kind === 'ok' ? <CircleCheck size={18} /> : <CircleAlert size={18} />} <span>{msg.text}</span>
        </div>
      )}
    </section>
  );
}
