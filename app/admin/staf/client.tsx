'use client';
import { useState } from 'react';

export function ImportForm() {
  const [msg, setMsg] = useState<{ kind: string; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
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

export function StaffActions({ id, registered, locked }: { id: string; registered: boolean; locked: boolean }) {
  async function act(action: string, confirmText: string) {
    if (!confirm(confirmText)) return;
    const res = await fetch('/api/admin/staff', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, action }) });
    if (res.ok) location.reload(); else alert('Ralat.');
  }
  return (
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      {registered && <button className="btn small secondary" onClick={() => act('reset-face', `Set semula wajah ID ${id}? Staf perlu daftar wajah semula.`)}>Set semula wajah</button>}
      {locked && <button className="btn small secondary" onClick={() => act('unlock', `Buka kunci log masuk ID ${id}?`)}>Buka kunci</button>}
    </div>
  );
}
