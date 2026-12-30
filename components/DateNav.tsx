import { ChevronLeft, ChevronRight } from 'lucide-react';

/** Previous / picker / next navigation for a date (type="date") or month (type="month"). */
export default function DateNav({ type, value, prev, next, param, today }: { type: 'date' | 'month'; value: string; prev: string; next: string; param: string; today: string }) {
  return (
    <form className="row" style={{ gap: 8 }}>
      <a className="btn btn-outline btn-icon" href={`?${param}=${prev}`} aria-label="Sebelum"><ChevronLeft size={18} /></a>
      <input className="input input-sm" type={type} name={param} defaultValue={value} max={today} aria-label={type === 'date' ? 'Tarikh' : 'Bulan'} style={{ width: type === 'date' ? 160 : 175 }} />
      <button className="btn btn-soft btn-sm" type="submit">Lihat</button>
      <a className={`btn btn-outline btn-icon`} href={`?${param}=${next}`} aria-label="Seterusnya" style={next > today ? { pointerEvents: 'none', opacity: .4 } : undefined}><ChevronRight size={18} /></a>
    </form>
  );
}
