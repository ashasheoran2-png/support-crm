import { signOut } from '@/app/login/actions';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Icon } from './Icon';
import { initials } from '@/lib/tickets';

const RAIL = [
  { href: '/dashboard', icon: 'home', label: 'Home' },
  { href: '/inbox', icon: 'ticket', label: 'Tickets' },
  { href: '/notifications', icon: 'bell', label: 'Notifications' },
  { href: '/customers', icon: 'people', label: 'Customers' },
  { href: '/reports', icon: 'chart', label: 'Reports' },
  { href: '/settings', icon: 'sliders', label: 'Settings' },
];

export function Shell({ name, children }: { name: string | null | undefined; children: ReactNode }) {
  return (
    <div className="shell">
      <nav className="rail" aria-label="Main">
        <div className="logo" style={{ marginBottom: 12 }}>S</div>
        {RAIL.map((r) => (
          <Link key={r.href} href={r.href} title={r.label} aria-label={r.label}><Icon name={r.icon} /></Link>
        ))}
      </nav>
      <div style={{ minWidth: 0 }}>
        <header className="topbar">
          <form action="/inbox" method="get">
            <input name="q" placeholder="Search tickets, contacts, articles…" aria-label="Search tickets" />
          </form>
          <span className="online">Online</span>
          <Link href="/notifications" className="btn ghost" aria-label="Notifications"><Icon name="bell" size={20} /></Link>
          <Link href="/tickets/new" className="btn"><Icon name="plus" size={18} /> New ticket</Link>
          <span className="avatar" title={name ?? ''}>{initials(name)}</span>
          <form action={signOut}><button className="btn ghost sm" type="submit">Sign out</button></form>
        </header>
        <main className="main">{children}</main>
      </div>
    </div>
  );
}
