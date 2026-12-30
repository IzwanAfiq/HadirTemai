'use client';
import { useState } from 'react';
import { getLocation } from '@/components/location';

export default function CheckIn({ type, radiusM }: { type: 'in' | 'out'; radiusM: number }) {
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState('');
  const [msg, setMsg] = useState<{ kind: 'err' | 'ok'; text: string } | null>(null);
  const label = type === 'in' ? 'Daftar masuk' : 'Daftar keluar';

  async function submit() {
    setBusy(true); setMsg(null);
    try {
      setStep('Mendapatkan lokasi…');
      const fix = await getLocation();
      setStep('Menghantar…');
      const res = await fetch('/api/attendance', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type, ...fix }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? 'Ralat. Cuba lagi.');
      setMsg({ kind: 'ok', text: `${label} berjaya (${data.distanceM} m dari sekolah).` });
      setTimeout(() => window.location.reload(), 1200);
    } catch (e) {
      setMsg({ kind: 'err', text: (e as Error).message });
      setBusy(false);
    } finally {
      setStep('');
    }
  }

  return (
    <div className="card">
      <h2>{label}</h2>
      <p className="muted">Anda mesti berada dalam {(radiusM / 1000).toFixed(1)} km dari sekolah. Benarkan akses lokasi apabila diminta.</p>
      <button className="btn" onClick={submit} disabled={busy}>{busy ? step || 'Memproses…' : label}</button>
      {msg && <div className={`msg ${msg.kind}`}>{msg.text}</div>}
    </div>
  );
}
