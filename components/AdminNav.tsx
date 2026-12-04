export default function AdminNav() {
  return (
    <div className="card" style={{ display: 'flex', gap: 16, flexWrap: 'wrap', padding: 12 }}>
      <a href="/admin">Kehadiran harian</a>
      <a href="/admin/staf">Staf</a>
      <a href="/admin/tetapan">Tetapan lokasi &amp; masa</a>
    </div>
  );
}
