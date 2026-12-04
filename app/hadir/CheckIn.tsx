'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Camera, { type CameraHandle } from '@/components/Camera';
import { captureFace, loadFaceApi } from '@/components/face';
import { getLocation } from '@/components/location';

export default function CheckIn({ type, radiusM }: { type: 'in' | 'out'; radiusM: number }) {
  const cam = useRef<CameraHandle>(null);
  const [modelsReady, setModelsReady] = useState(false);
  const [camReady, setCamReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState('');
  const [msg, setMsg] = useState<{ kind: 'err' | 'ok' | 'info'; text: string } | null>(null);
  const label = type === 'in' ? 'Daftar masuk' : 'Daftar keluar';

  useEffect(() => {
    loadFaceApi().then(() => setModelsReady(true)).catch(() => setMsg({ kind: 'err', text: 'Gagal memuatkan sistem wajah. Muat semula halaman.' }));
  }, []);
  const onReady = useCallback(() => setCamReady(true), []);

  async function submit() {
    const video = cam.current?.video;
    if (!video) return;
    setBusy(true); setMsg(null);
    try {
      setStep('Mendapatkan lokasi…');
      const fix = await getLocation();
      setStep('Mengesan wajah…');
      const face = await captureFace(video);
      if ('error' in face) throw new Error(face.error);
      setStep('Menghantar…');
      const res = await fetch('/api/attendance', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, ...fix, descriptor: face.descriptor, photo: face.photo }),
      });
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
      <p className="muted">Anda mesti berada dalam {(radiusM / 1000).toFixed(1)} km dari sekolah. Pandang kamera dan tekan butang.</p>
      <Camera ref={cam} onReady={onReady} />
      <button className="btn" onClick={submit} disabled={!modelsReady || !camReady || busy}>
        {!modelsReady ? 'Memuatkan…' : busy ? step || 'Memproses…' : label}
      </button>
      {msg && <div className={`msg ${msg.kind}`}>{msg.text}</div>}
    </div>
  );
}
