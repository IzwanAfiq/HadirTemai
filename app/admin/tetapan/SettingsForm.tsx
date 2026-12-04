'use client';
import { useState } from 'react';
import type { School } from '@/lib/db';

export default function SettingsForm({ school }: { school: School }) {
  const [v, setV] = useState(school);
  const [msg, setMsg] = useState<{ kind: string; text: string } | null>(null);
  const set = (k: keyof School) => (e: React.ChangeEvent<HTMLInputElement>) => setV({ ...v, [k]: e.target.type === 'number' ? Number(e.target.value) : e.target.value });

  function useHere() {
    navigator.geolocation.getCurrentPosition(
      (p) => setV({ ...v, lat: Number(p.coords.latitude.toFixed(6)), lng: Number(p.coords.longitude.toFixed(6)) }),
      () => setMsg({ kind: 'err', text: 'Lokasi tidak diperoleh.' }), { enableHighAccuracy: true });
  }
  async function save(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/admin/settings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(v) });
    setMsg(res.ok ? { kind: 'ok', text: 'Disimpan.' } : { kind: 'err', text: 'Nilai tidak sah.' });
  }
  return (
    <form onSubmit={save}>
      <label>Nama sekolah</label><input value={v.name} onChange={set('name')} />
      <div className="row">
        <div><label>Latitud</label><input type="number" step="any" value={v.lat} onChange={set('lat')} /></div>
        <div><label>Longitud</label><input type="number" step="any" value={v.lng} onChange={set('lng')} /></div>
      </div>
      <button type="button" className="btn secondary" onClick={useHere}>Guna lokasi saya sekarang</button>
      <label>Jarak maksimum dari sekolah (meter)</label><input type="number" min={50} max={10000} value={v.radiusM} onChange={set('radiusM')} />
      <label>Dikira lewat selepas</label><input type="time" value={v.lateAfter} onChange={set('lateAfter')} />
      <button className="btn">Simpan</button>
      {msg && <div className={`msg ${msg.kind}`}>{msg.text}</div>}
    </form>
  );
}
