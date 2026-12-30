'use client';
import { useEffect, useRef, useState } from 'react';

type GoogleId = {
  accounts: { id: {
    initialize: (o: { client_id: string; callback: (r: { credential: string }) => void; ux_mode?: string }) => void;
    renderButton: (el: HTMLElement, o: Record<string, unknown>) => void;
  } };
};

export default function GoogleLogin({ clientId }: { clientId: string }) {
  const btn = useRef<HTMLDivElement>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!clientId) return;
    const onCredential = async ({ credential }: { credential: string }) => {
      setBusy(true); setError('');
      const res = await fetch('/api/auth/google', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ credential }) });
      const data = await res.json().catch(() => ({}));
      if (res.ok) window.location.href = '/';
      else { setError(data.error ?? 'Ralat. Cuba lagi.'); setBusy(false); }
    };
    const init = () => {
      const g = (window as unknown as { google?: GoogleId }).google;
      if (!g || !btn.current) return;
      g.accounts.id.initialize({ client_id: clientId, callback: onCredential });
      g.accounts.id.renderButton(btn.current, { theme: 'filled_blue', size: 'large', text: 'signin_with', shape: 'pill', width: 300, locale: 'ms' });
    };
    const existing = document.getElementById('gsi-script');
    if (existing) { init(); return; }
    const s = document.createElement('script');
    s.id = 'gsi-script'; s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = init;
    s.onerror = () => setError('Tidak dapat memuatkan log masuk Google. Semak sambungan internet.');
    document.head.appendChild(s);
  }, [clientId]);

  if (!clientId) return <div className="alert alert-err">Log masuk Google belum disediakan (GOOGLE_CLIENT_ID).</div>;
  return (
    <div className="stack" style={{ gap: 12 }}>
      <div ref={btn} style={{ display: 'flex', justifyContent: 'center', minHeight: 44 }} />
      {busy && <div className="alert alert-info">Sila tunggu…</div>}
      {error && <div className="alert alert-err">{error}</div>}
    </div>
  );
}
