import { CalendarCheck, LayoutDashboard, UserRound, LogOut, ChevronDown } from 'lucide-react';
import type { Session } from '@/lib/session';
import { initials } from '@/lib/names';
import Logo from './Logo';

export type Section = 'hadir' | 'admin' | 'profil';

const links = (admin: boolean, mod: boolean) => [
  { key: 'hadir' as const, href: '/hadir', label: 'Kehadiran', Icon: CalendarCheck },
  ...(admin || mod ? [{ key: 'admin' as const, href: '/admin', label: admin ? 'Dashboard Admin' : 'Laporan', mobile: admin ? 'Admin' : 'Laporan', Icon: LayoutDashboard }] : []),
  { key: 'profil' as const, href: '/profil', label: 'Profil', Icon: UserRound },
];

export default function AppShell({ session, active, children, narrow }: { session: Session; active: Section; children: React.ReactNode; narrow?: boolean }) {
  const nav = links(session.admin, session.mod);
  return (
    <>
      <header className="app-header">
        <div className="inner">
          <Logo />
          <nav className="top-nav" aria-label="Navigasi utama">
            {nav.map(({ key, href, label, Icon }) => (
              <a key={key} href={href} className={`nav-link${active === key ? ' active' : ''}`} aria-current={active === key ? 'page' : undefined}>
                <Icon size={17} /> {label}
              </a>
            ))}
          </nav>
          <details className="profile">
            <summary aria-label="Menu profil">
              <span className="avatar">{initials(session.name)}</span>
              <ChevronDown size={16} className="chev" />
            </summary>
            <div className="menu" role="menu">
              <div className="who">
                <b>{session.name}</b>
                <span className="muted small">ID {session.id}{session.admin ? ' · Admin' : session.mod ? ' · Moderator' : ''}</span>
              </div>
              <a className="menu-item" href="/profil" role="menuitem"><UserRound size={17} /> Profil saya</a>
              <form action="/api/logout" method="post" style={{ margin: 0 }}>
                <button className="menu-item danger" type="submit" role="menuitem"><LogOut size={17} /> Log keluar</button>
              </form>
            </div>
          </details>
        </div>
      </header>
      <main className="page">
        <div className={`container${narrow ? ' narrow' : ''}`}>{children}</div>
      </main>
      <nav className="bottom-nav" aria-label="Navigasi">
        {nav.map(({ key, href, label, Icon, ...rest }) => (
          <a key={key} href={href} className={active === key ? 'active' : ''} aria-current={active === key ? 'page' : undefined}>
            <Icon size={22} strokeWidth={active === key ? 2.4 : 2} />
            {'mobile' in rest ? (rest as { mobile: string }).mobile : label}
          </a>
        ))}
      </nav>
    </>
  );
}
