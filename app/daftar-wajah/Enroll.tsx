'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Camera, { type CameraHandle } from '@/components/Camera';
import { captureFace, loadFaceApi } from '@/components/face';

const SAMPLES = 3;

export default function Enroll() {
  const cam = useRef<CameraHandle>(null);
  const [modelsReady, setModelsReady] = useState(false);
  const [camReady, setCamReady] = useState(false);
  const [samples, setSamples] = useState<number[][]>([]);
  const [msg, setMsg] = useState<{ kind: 'err' | 'ok' | 'info'; text: string } | null>({ kind: 'info', text: 'Memuatkan sistem pengecaman wajah…' });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    loadFaceApi().then(() => { setModelsReady(true); setMsg(null); })
      .catch(() => setMsg({ kind: 'err', text: 'Gagal memuatkan sistem wajah. Muat semula halaman.' }));
  }, []);
  const onReady = useCallback(() => setCamReady(true), []);

  async function take() {
    const video = cam.current?.video;
    if (!video) return;
    setBusy(true); setMsg(null);
    const r = await captureFace(video);
    if ('error' in r) { setMsg({ kind: 'err', text: r.error }); setBusy(false); return; }
    const next = [...samples, r.descriptor];
    setSamples(next);
    if (next.length < SAMPLES) {
      setMsg({ kind: 'ok', text: `Gambar ${next.length}/${SAMPLES} berjaya. Gerakkan kepala sedikit dan ambil lagi.` });
      setBusy(false);
      return;
    }
    const res = await fetch('/api/face/enroll', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ descriptors: next }) });
    const data = await res.json().catch(() => ({}));
    if (res.ok) { setMsg({ kind: 'ok', text: 'Wajah berjaya didaftarkan!' }); window.location.href = '/hadir'; }
    else { setMsg({ kind: 'err', text: data.error ?? 'Ralat. Cuba lagi.' }); setSamples([]); setBusy(false); }
  }

  return (
    <div className="card">
      <Camera ref={cam} onReady={onReady} />
      <button className="btn" onClick={take} disabled={!modelsReady || !camReady || busy}>
        {busy ? 'Memproses…' : `Ambil gambar ${Math.min(samples.length + 1, SAMPLES)}/${SAMPLES}`}
      </button>
      {msg && <div className={`msg ${msg.kind}`}>{msg.text}</div>}
    </div>
  );
}
