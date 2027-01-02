import { Users, Upload, Mail } from 'lucide-react';
import { requireAdmin } from '@/lib/auth';
import { sql } from '@/lib/db';
import { initials } from '@/lib/names';
import AppShell from '@/components/AppShell';
import AdminTabs from '@/components/AdminTabs';
import { EmailCell, ImportForm } from './client';

export const dynamic = 'force-dynamic';

export default async function StaffPage() {
  const s = await requireAdmin();
  const staff = await sql<{ id: string; name: string; category: string; email: string | null }[]>`
    SELECT id, name, category, email FROM staff WHERE active ORDER BY id`;
  const missing = staff.filter((r) => !r.email).length;
  return (
    <AppShell session={s} active="admin">
      <div className="page-head"><div><h1>Staf</h1><p className="muted">{staff.length} staf · {missing ? `${missing} belum ada akaun Google` : 'semua ada akaun Google'}</p></div></div>
      <AdminTabs session={s} active="staf" />
      <div className="stack">
        <section className="card flush">
          <div className="card-head" style={{ padding: '16px 16px 0' }}>
            <span className="icon-box"><Mail size={20} /></span>
            <div><h2>Akaun Google staf</h2><p className="muted small">Staf log masuk dengan akaun ini (DELIMa atau Gmail). Tiada kata laluan.</p></div>
          </div>
          <div className="list-cards">
            {staff.map((r) => (
              <div className="list-card" key={r.id} style={{ flexWrap: 'wrap' }}>
                <span className="avatar" style={{ width: 36, height: 36, fontSize: 12 }}>{initials(r.name)}</span>
                <div className="meta" style={{ minWidth: 180 }}>
                  <b>{r.name}</b>
                  <div className="times"><span>ID {r.id}</span><span>{r.category}</span></div>
                </div>
                <div style={{ flex: '1 1 300px' }}><EmailCell id={r.id} email={r.email ?? ''} /></div>
              </div>
            ))}
            {staff.length === 0 && <div className="empty"><Users size={28} /><p>Tiada staf lagi.</p></div>}
          </div>
        </section>
        <section className="card">
          <div className="card-head">
            <span className="icon-box"><Upload size={20} /></span>
            <div><h2>Muat naik semula senarai staf</h2><p className="muted small">Fail Excel dengan lajur bertajuk NAMA. ID diberi mengikut susunan (01, 02, …). Lajur lain diabaikan. E-mel dan rekod kehadiran dikekalkan.</p></div>
          </div>
          <ImportForm />
        </section>
      </div>
    </AppShell>
  );
}
