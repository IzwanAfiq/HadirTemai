'use client';
import { useState } from 'react';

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
    <form onSubmit={submit}>
      <input type="file" name="file" accept=".xlsx" required style={{ fontSize: 14 }} />
      <button className="btn small" style={{ marginTop: 10 }} disabled={busy}>{busy ? 'Memuat naik…' : 'Muat naik'}</button>
      {msg && <div className={`msg ${msg.kind}`}>{msg.text}</div>}
    </form>
  );
}

export function EmailCell({ id, email }: { id: string; email: string }) {
  const [value, setValue] = useState(email);
  const [saved, setSaved] = useState(email);
  const [state, setState] = useState<{ kind: string; text: string } | null>(null);
  async function save() {
    setState(null);
    const res = await post({ id, action: 'set-email', email: value });
    const data = await res.json().catch(() => ({}));
    if (res.ok) { const v = value.trim().toLowerCase(); setValue(v); setSaved(v); setState({ kind: 'ok', text: 'Disimpan' }); }
    else setState({ kind: 'err', text: data.error ?? 'Ralat.' });
  }
  return (
    <div>
      <div style={{ display: 'flex', gap: 6 }}>
        <input type="email" value={value} placeholder="nama@moe-dl.edu.my" onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && save()} style={{ fontSize: 14, padding: 8 }} />
        <button className="btn small" onClick={save} disabled={value.trim().toLowerCase() === saved}>Simpan</button>
      </div>
      {state && <div style={{ fontSize: 12, color: state.kind === 'ok' ? '#166534' : '#b91c1c', marginTop: 4 }}>{state.text}</div>}
    </div>
  );
}
