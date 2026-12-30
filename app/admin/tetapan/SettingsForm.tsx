'use client';
import { useState } from 'react';
import { MapPin, Clock, House, Save, Crosshair, Loader2, CircleCheck, CircleAlert } from 'lucide-react';
import type { School } from '@/lib/db';

const DAYS = [['1', 'Isnin'], ['2', 'Selasa'], ['3', 'Rabu'], ['4', 'Khamis'], ['5', 'Jumaat']] as const;

export default function SettingsForm({ school }: { school: School }) {
  const [v, setV] = useState(school);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: string; text: string } | null>(null);
  const set = (k: keyof School) => (e: React.ChangeEvent<HTMLInputElement>) => setV({ ...v, [k]: e.target.type === 'number' ? Number(e.target.value) : e.target.value });

  function useHere() {
    navigator.geolocation.getCurrentPosition(
      (p) => setV({ ...v, lat: Number(p.coords.latitude.toFixed(6)), lng: Number(p.coords.longitude.toFixed(6)) }),
      () => setMsg({ kind: 'err', text: 'Lokasi tidak diperoleh.' }), { enableHighAccuracy: true });
  }
  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setMsg(null);
    const res = await fetch('/api/admin/settings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(v) });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    setMsg(res.ok ? { kind: 'ok', text: 'Tetapan disimpan.' } : { kind: 'err', text: data.error ?? 'Nilai tidak sah.' });
  }
  return (
    <form onSubmit={save} className="grid grid-2">
      <section className="card">
        <div className="card-head"><span className="icon-box"><MapPin size={20} /></span><div><h2>Lokasi sekolah</h2><p className="muted small">Staf mesti berada dalam jarak ini untuk daftar masuk.</p></div></div>
        <div className="field"><label className="label">Nama sekolah</label><input className="input" value={v.name} onChange={set('name')} /></div>
        <div className="form-grid two" style={{ marginTop: 14 }}>
          <div className="field"><label className="label">Latitud</label><input className="input" type="number" step="any" value={v.lat} onChange={set('lat')} /></div>
          <div className="field"><label className="label">Longitud</label><input className="input" type="number" step="any" value={v.lng} onChange={set('lng')} /></div>
        </div>
        <button type="button" className="btn btn-outline btn-sm" style={{ marginTop: 12 }} onClick={useHere}><Crosshair size={16} /> Guna lokasi saya sekarang</button>
        <div className="field" style={{ marginTop: 14 }}><label className="label">Jarak maksimum (meter)</label><input className="input" type="number" min={50} max={10000} value={v.radiusM} onChange={set('radiusM')} /></div>
      </section>
      <section className="card">
        <div className="card-head"><span className="icon-box late"><Clock size={20} /></span><div><h2>Masa</h2><p className="muted small">Masa lewat dan waktu pulang mengikut hari.</p></div></div>
        <div className="field"><label className="label">Lewat mulai</label><input className="input" type="time" value={v.lateFrom} onChange={set('lateFrom')} /><span className="hint">Daftar masuk pada atau selepas masa ini dikira lewat.</span></div>
        <div className="label" style={{ marginTop: 16, display: 'flex', alignItems: 'center', gap: 6 }}><House size={15} /> Waktu pulang</div>
        <span className="hint">Daftar keluar sebelum masa ini memerlukan sebab dan ditanda "Leave early".</span>
        <div className="form-grid five" style={{ marginTop: 10 }}>
          {DAYS.map(([d, name]) => (
            <div className="field" key={d} style={{ marginTop: 0 }}>
              <label className="label small">{name}</label>
              <input className="input" type="time" value={v.goHome[d] ?? ''} onChange={(e) => setV({ ...v, goHome: { ...v.goHome, [d]: e.target.value } })} />
            </div>
          ))}
        </div>
      </section>
      <div style={{ gridColumn: '1 / -1' }} className="stack">
        {msg && <div className={`alert alert-${msg.kind}`}>{msg.kind === 'ok' ? <CircleCheck size={18} /> : <CircleAlert size={18} />} {msg.text}</div>}
        <div><button className="btn btn-primary" disabled={busy}>{busy ? <Loader2 size={18} className="spin" /> : <Save size={18} />} Simpan tetapan</button></div>
      </div>
    </form>
  );
}
