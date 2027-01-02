import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';

export default async function Home() {
  const s = await getSession();
  redirect(s ? (s.admin || s.mod ? '/admin' : '/hadir') : '/login');
}
