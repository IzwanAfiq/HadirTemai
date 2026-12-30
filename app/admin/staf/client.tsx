'use client';
import { useState } from 'react';
import { Save, Upload, Loader2, CircleCheck, CircleAlert } from 'lucide-react';

const post = (body: object) =>
  fetch('/api/admin/staff', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

export function ImportForm() {
  const [msg, setMsg] = useState<{ kind: string; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!confirm('Muat naik senarai baharu? ID diberi semula mengikut susunan dalam fail.')) return;
    setBusy(true); setMsg(null);
    const res = await fetch('/api/admin/import', { method: 'POST', body: new FormData(e.currentTarget) });
    const data = await res.json().catch(() => ({}));
    if (res.ok) { setMsg({ kind: 'ok', text: `${data.count} staf dikemas kini.` }); setTimeout(() => location.reload(), 1000); }
    else setMsg({ kind: 'err', text: data.error ?? 'Ralat.' });
    setBusy(false);
  }
  return (
    <form onSubmit={submit} className="stack" style={{ gap: 12 }}>
      <input className="file" type="file" name="file" accept=".xlsx" required />
      <div><button className="btn btn-primary btn-sm" disabled={busy}>{busy ? <Loader2 size={16} className="spin" /> : <Upload size={16} />} Muat naik</button></div>
      {msg && <div className={`alert alert-${msg.kind}`}>{msg.kind === 'ok' ? <CircleCheck size={18} /> : <CircleAlert size={18} />} {msg.text}</div>}
    </form>
  );
}

export function EmailCell({ id, email }: { id: string; email: string }) {
  const [value, setValue] = useState(email);
  const [saved, setSaved] = useState(email);
  const [busy, setBusy] = useState(false);
  const [state, setState] = useState<{ kind: string; text: string } | null>(null);
  async function save() {
    setState(null); setBusy(true);
    const res = await post({ id, action: 'set-email', email: value });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (res.ok) { const v = value.trim().toLowerCase(); setValue(v); setSaved(v); setState({ kind: 'ok', text: 'Disimpan' }); }
    else setState({ kind: 'err', text: data.error ?? 'Ralat.' });
  }
  const dirty = value.trim().toLowerCase() !== saved;
  return (
    <div>
      <div className="row" style={{ gap: 8 }}>
        <input className="input input-sm" type="email" value={value} placeholder="nama@moe-dl.edu.my" aria-label={`Akaun Google ID ${id}`}
          onChange={(e) => { setValue(e.target.value); setState(null); }} onKeyDown={(e) => e.key === 'Enter' && dirty && save()} />
        <button className="btn btn-soft btn-sm" onClick={save} disabled={!dirty || busy} aria-label="Simpan">
          {busy ? <Loader2 size={16} className="spin" /> : <Save size={16} />}<span className="only-desktop" style={{ display: 'inline' }}>Simpan</span>
        </button>
      </div>
      {state && <div className={`saved-note ${state.kind}`}>{state.text}</div>}
    </div>
  );
}
