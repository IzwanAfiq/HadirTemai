import { CalendarDays, CalendarRange, Users, Settings, UserRound } from 'lucide-react';

const tabs = [
  { key: 'harian', href: '/admin', label: 'Harian', Icon: CalendarDays },
  { key: 'bulanan', href: '/admin/bulanan', label: 'Bulanan', Icon: CalendarRange },
  { key: 'individu', href: '/admin/individu', label: 'Individu', Icon: UserRound },
  { key: 'staf', href: '/admin/staf', label: 'Staf', Icon: Users },
  { key: 'tetapan', href: '/admin/tetapan', label: 'Tetapan', Icon: Settings },
] as const;

export default function AdminTabs({ active }: { active: (typeof tabs)[number]['key'] }) {
  return (
    <nav className="tabs" aria-label="Bahagian admin">
      {tabs.map(({ key, href, label, Icon }) => (
        <a key={key} href={href} className={`tab${active === key ? ' active' : ''}`} aria-current={active === key ? 'page' : undefined}>
          <Icon size={16} /> {label}
        </a>
      ))}
    </nav>
  );
}
