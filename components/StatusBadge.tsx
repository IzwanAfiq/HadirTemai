import type { Status } from '@/lib/report';
import { LEAVE_EARLY } from '@/lib/report';

const LABEL: Record<Status, string> = { HADIR: 'Hadir', LEWAT: 'Lewat', 'TIDAK HADIR': 'Tidak hadir', 'TIADA REKOD': 'Tiada rekod' };

export default function StatusBadge({ status }: { status: Status }) {
  return <span className={`badge ${status.split(' ')[0]}`}>{LABEL[status]}</span>;
}

export function EarlyBadge() {
  return <span className="badge EARLY">{LEAVE_EARLY}</span>;
}
