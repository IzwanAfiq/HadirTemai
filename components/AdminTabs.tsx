import { CalendarDays, CalendarRange, Users, Settings, UserRound } from 'lucide-react';
import type { Session } from '@/lib/session';

const tabs = [
  { key: 'harian', href: '/admin', label: 'Harian', Icon: CalendarDays, adminOnly: false },
  { key: 'bulanan', href: '/admin/bulanan', label: 'Bulanan', Icon: CalendarRange, adminOnly: false },
  { key: 'individu', href: '/admin/individu', label: 'Individu', Icon: UserRound, adminOnly: false },
  { key: 'staf', href: '/admin/staf', label: 'Staf', Icon: Users, adminOnly: true },
  { key: 'tetapan', href: '/admin/tetapan', label: 'Tetapan', Icon: Settings, adminOnly: true },
] as const;

export default function AdminTabs({ active, session }: { active: (typeof tabs)[number]['key']; session: Session }) {
  return (
    <nav className="tabs" aria-label="Bahagian admin">
      {tabs.filter((t) => session.admin || !t.adminOnly).map(({ key, href, label, Icon }) => (
        <a key={key} href={href} className={`tab${active === key ? ' active' : ''}`} aria-current={active === key ? 'page' : undefined}>
          <Icon size={16} /> {label}
        </a>
      ))}
    </nav>
  );
}
