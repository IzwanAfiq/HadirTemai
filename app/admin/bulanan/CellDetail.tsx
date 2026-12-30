'use client';
import { Fragment, useEffect, useState } from 'react';
import { X } from 'lucide-react';

type Detail = { who: string; id: string; day: string; status: string; code: string; lines: string[] };

/** Shows the details of a tapped/clicked day box in the month table (works on phones). */
export default function CellDetail() {
  const [d, setD] = useState<Detail | null>(null);
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>('[data-detail]');
      if (!el) return;
      setD(JSON.parse(el.dataset.detail!));
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setD(null); };
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('click', onClick); document.removeEventListener('keydown', onKey); };
  }, []);
  if (!d) return null;
  const date = new Intl.DateTimeFormat('ms-MY', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${d.day}T00:00:00Z`));
  return (
    <div className="sheet-backdrop" onClick={() => setD(null)}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label="Butiran kehadiran" onClick={(e) => e.stopPropagation()}>
        <div className="row" style={{ alignItems: 'flex-start' }}>
          <span className={`cell ${d.code}`} style={{ width: 40, height: 40, fontSize: 13, borderRadius: 12 }}>{d.code === 'X' ? '–' : d.code}</span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <h3 style={{ lineHeight: 1.3 }}>{d.who}</h3>
            <div className="muted small">ID {d.id} · {date}</div>
          </div>
          <button className="btn btn-ghost btn-icon" onClick={() => setD(null)} aria-label="Tutup"><X size={18} /></button>
        </div>
        <dl className="kv" style={{ marginTop: 16 }}>
          <dt>Status</dt><dd>{d.status}</dd>
          {d.lines.map((l) => { const [k, ...v] = l.split('|'); return <Fragment key={k}><dt>{k}</dt><dd>{v.join('|')}</dd></Fragment>; })}
        </dl>
      </div>
    </div>
  );
}
