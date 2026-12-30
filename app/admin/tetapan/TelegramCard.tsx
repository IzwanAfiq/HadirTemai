'use client';
import { useEffect, useState } from 'react';
import { Send, Search, Loader2, CircleCheck, CircleAlert, Unlink, Link } from 'lucide-react';

type State = { tokenSet: boolean; bot: string | null; config: { chatId: string; title: string } | null };
type Msg = { kind: 'ok' | 'err' | 'info'; text: string } | null;

const call = async (body: object) => {
  const res = await fetch('/api/admin/telegram', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? 'Ralat.');
  return data;
};

export default function TelegramCard() {
  const [st, setSt] = useState<State | null>(null);
  const [chats, setChats] = useState<{ chatId: string; title: string }[] | null>(null);
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState<Msg>(null);
  const load = () => fetch('/api/admin/telegram').then((r) => r.json()).then(setSt).catch(() => setSt(null));
  useEffect(() => { load(); }, []);

  async function run(name: string, body: object, ok?: string) {
    setBusy(name); setMsg(null);
    try {
      const data = await call(body);
      if (name === 'find') {
        setChats(data.chats);
        if (!data.chats.length) setMsg({ kind: 'info', text: 'Tiada kumpulan dijumpai. Tambah bot ke kumpulan, hantar satu mesej dalam kumpulan itu (cth: /start), kemudian cuba lagi.' });
      } else { setChats(null); await load(); }
      if (ok) setMsg({ kind: 'ok', text: ok });
    } catch (e) { setMsg({ kind: 'err', text: (e as Error).message }); }
    setBusy('');
  }

  return (
    <section className="card" style={{ marginTop: 16 }}>
      <div className="card-head">
        <span className="icon-box" style={{ background: '#E0F2FE', color: '#0284C7' }}><Send size={20} /></span>
        <div><h2>Notifikasi Telegram</h2><p className="muted small">Hantar laporan "Tidak hadir" guru ke kumpulan Telegram secara automatik.</p></div>
      </div>
      {!st ? <p className="muted small">Memuatkan…</p> : !st.tokenSet ? (
        <div className="alert alert-warn"><CircleAlert size={18} /><span>Token bot belum disediakan. Tambah <b>TELEGRAM_BOT_TOKEN</b> di Vercel (Settings → Environment Variables) dan redeploy.</span></div>
      ) : (
        <div className="stack" style={{ gap: 12 }}>
          <div className="muted small">Bot: {st.bot ? <b>@{st.bot}</b> : <span style={{ color: 'var(--absent)' }}>token tidak sah</span>}</div>
          {st.config ? (
            <>
              <div className="alert alert-ok"><CircleCheck size={18} /><span>Disambungkan ke <b>{st.config.title}</b></span></div>
              <div className="row wrap" style={{ gap: 8 }}>
                <button className="btn btn-soft btn-sm" disabled={!!busy} onClick={() => run('test', { action: 'test' }, 'Mesej ujian dihantar. Semak kumpulan Telegram.')}>
                  {busy === 'test' ? <Loader2 size={16} className="spin" /> : <Send size={16} />} Hantar mesej ujian
                </button>
                <button className="btn btn-outline btn-sm" disabled={!!busy} onClick={() => run('find', { action: 'find' })}>
                  {busy === 'find' ? <Loader2 size={16} className="spin" /> : <Search size={16} />} Tukar kumpulan
                </button>
                <button className="btn btn-danger-soft btn-sm" disabled={!!busy} onClick={() => confirm('Putuskan sambungan Telegram?') && run('remove', { action: 'remove' }, 'Sambungan diputuskan.')}>
                  <Unlink size={16} /> Putuskan
                </button>
              </div>
            </>
          ) : (
            <>
              <ol className="muted small" style={{ margin: 0, paddingLeft: 18 }}>
                <li>Tambah {st.bot ? <b>@{st.bot}</b> : 'bot'} ke kumpulan Telegram anda.</li>
                <li>Hantar satu mesej dalam kumpulan itu, cth: <code>/start</code></li>
                <li>Tekan <b>Cari kumpulan</b> dan pilih kumpulan anda.</li>
              </ol>
              <div><button className="btn btn-primary btn-sm" disabled={!!busy || !st.bot} onClick={() => run('find', { action: 'find' })}>
                {busy === 'find' ? <Loader2 size={16} className="spin" /> : <Search size={16} />} Cari kumpulan
              </button></div>
            </>
          )}
          {chats && chats.length > 0 && (
            <div className="list-cards" style={{ border: '1px solid var(--border)', borderRadius: 12 }}>
              {chats.map((c) => (
                <div className="list-card" key={c.chatId} style={{ alignItems: 'center' }}>
                  <div className="meta"><b>{c.title}</b><span className="muted tiny">{c.chatId}</span></div>
                  <button className="btn btn-primary btn-sm" disabled={!!busy} onClick={() => run('save', { action: 'save', ...c }, `Disambungkan ke ${c.title}. Mesej pengesahan dihantar ke kumpulan.`)}>
                    {busy === 'save' ? <Loader2 size={16} className="spin" /> : <Link size={16} />} Sambung
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      {msg && <div className={`alert alert-${msg.kind}`} style={{ marginTop: 12 }}>{msg.kind === 'ok' ? <CircleCheck size={18} /> : <CircleAlert size={18} />} <span>{msg.text}</span></div>}
    </section>
  );
}
