import Link from 'next/link';
import type { ReactNode } from 'react';
import { getContext } from '@/lib/auth';
import { redirect } from 'next/navigation';

const SECTIONS = [
  { href: '/settings/profile', label: 'Profile and appearance', live: true },
  { href: '/settings/agents', label: 'Agents and groups', live: true, admin: true },
  { href: '/settings/automations', label: 'Automations', live: true, admin: true },
  { href: '/settings/sla', label: 'SLA and business hours', live: true, admin: true },
  { href: '/settings/channels', label: 'Email and channels', live: false, admin: true },
];

export default async function SettingsLayout({ children }: { children: ReactNode }) {
  const ctx = (await getContext())!;
  return (
    <div className="grid" style={{ gridTemplateColumns: '220px minmax(0,1fr)', alignItems: 'start' }}>
      <aside className="card sidebar-list" style={{ padding: 12 }}>
        {SECTIONS.filter((s) => !s.admin || ctx.isSupervisor).map((s) => (
          <Link key={s.href} href={s.href}><span>{s.label}</span>{!s.live && <span className="badge b-neutral">Soon</span>}</Link>
        ))}
      </aside>
      <section style={{ minWidth: 0 }}>{children}</section>
    </div>
  );
}
