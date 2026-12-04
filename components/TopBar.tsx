import type { Session } from '@/lib/session';

export default function TopBar({ session }: { session: Session }) {
  return (
    <div className="top">
      <b>HadirTemai</b>
      <nav>
        <a href="/hadir">Kehadiran</a>
        {session.admin && <a href="/admin">Admin</a>}
        <form action="/api/logout" method="post" style={{ margin: 0 }}>
          <button className="link" type="submit">Log keluar</button>
        </form>
      </nav>
    </div>
  );
}
